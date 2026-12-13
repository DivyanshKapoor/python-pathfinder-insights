import { adaptionInput, adaptionPrediction } from './adaption';
import { z } from 'zod';

type Environment = {
  SUPABASE_URL?: string | undefined;
  SUPABASE_PUBLISHABLE_KEY?: string | undefined;
  ADAPTION_API_KEY?: string | undefined;
  ADAPTION_MODEL_ID?: string | undefined;
};

const responseSchema = z.object({
  status: z.string().optional(),
  output_text: z.string().optional(),
  output: z.union([
    z.string(),
    z.array(z.object({
      type: z.string(),
      content: z.array(z.object({ type: z.string(), text: z.string().optional() })).optional(),
    })),
  ]).optional(),
  response: z.string().optional(),
  text: z.string().optional(),
});

function reply(body: unknown, status = 200) {
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
}

// A provider failure is a handled outcome, not a failed preview request.
function unavailable(error: string) {
  return reply({ available: false, error });
}

function modelReply(text: string) {
  const cleaned = text.trim().replace(/^```(?:json)?\s*|\s*```$/g, '');
  try {
    const prediction = adaptionPrediction.parse(JSON.parse(cleaned));
    return reply({
      misconception: prediction.misconception,
      confidence: prediction.confidence,
      adaptationSignal: { source: 'adaption', studentId: null, message: prediction.reasoning },
      baseModelConfidence: null,
    });
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
    if (!cleaned) throw new Error('Empty model response');
    return reply({
      misconception: null,
      confidence: 0,
      adaptationSignal: { source: 'adaption', studentId: null, message: cleaned },
      baseModelConfidence: null,
    });
  }
}

async function readInput(request: Request) {
  if (!request.body) throw new Error('Missing body');
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let length = 0;
  try {
    for (;;) {
      const chunk = await reader.read();
      if (chunk.done) break;
      length += chunk.value.byteLength;
      if (length > 16_384) { await reader.cancel(); throw new Error('Too large'); }
      chunks.push(chunk.value);
    }
  } finally { reader.releaseLock(); }
  const bytes = new Uint8Array(length);
  let offset = 0;
  for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
  return adaptionInput.parse(JSON.parse(new TextDecoder().decode(bytes)));
}

/** Same-origin endpoint: authenticate before calling the paid provider. Never trust a demo student ID. */
export async function handleAdaption(request: Request, env: Environment, fetcher: typeof fetch = fetch) {
  const authorization = request.headers.get('Authorization');
  if (!authorization?.match(/^Bearer \S+$/)) return reply({ error: 'Sign in to use Adaption.' }, 401);
  if (!env.SUPABASE_URL || !env.SUPABASE_PUBLISHABLE_KEY) return reply({ error: 'Sign-in verification is unavailable.' }, 503);
  try {
    const auth = await fetcher(`${env.SUPABASE_URL}/auth/v1/user`, {
      headers: { Authorization: authorization, apikey: env.SUPABASE_PUBLISHABLE_KEY },
      signal: AbortSignal.timeout(10_000),
    });
    if (!auth.ok) return reply({ error: 'Sign in again to use Adaption.' }, 401);
    const user = z.object({ id: z.string().uuid(), is_anonymous: z.boolean().optional() }).safeParse(await auth.json());
    if (!user.success || user.data.is_anonymous) return reply({ error: 'Sign in again to use Adaption.' }, 401);
  } catch { return reply({ error: 'Sign-in verification is unavailable.' }, 503); }

  let input: z.infer<typeof adaptionInput>;
  try { input = await readInput(request); }
  catch { return reply({ error: 'Provide a valid concept and an explanation of 10–5000 characters.' }, 400); }
  if (!env.ADAPTION_API_KEY?.trim() || !env.ADAPTION_MODEL_ID?.trim()) return unavailable('Adaption is not configured yet.');

  try {
    const upstream = await fetcher('https://adaptionlabs.ai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${env.ADAPTION_API_KEY}` },
      body: JSON.stringify({ model: env.ADAPTION_MODEL_ID.trim(), input: input.explanation }),
      signal: AbortSignal.timeout(30_000),
    });
    if (!upstream.ok) {
      console.warn('[Adaption] Model request rejected with status', upstream.status);
      return unavailable('Adaption could not complete this request.');
    }
    const raw = await upstream.text();
    let text = raw;
    try {
      const response = responseSchema.parse(JSON.parse(raw));
      if (response.status && response.status !== 'completed') return unavailable('Adaption could not complete this request.');
      const outputText = typeof response.output === 'string' ? response.output : (response.output ?? [])
        .filter(item => item.type === 'message')
        .flatMap(item => item.content ?? [])
        .filter(part => part.type === 'output_text')
        .map(part => part.text ?? '').join('');
      text = response.output_text || outputText || response.response || response.text || '';
    } catch (error) {
      if (!(error instanceof SyntaxError)) throw error;
    }
    return modelReply(text);
  } catch (error) {
    console.warn('[Adaption] Responses request failed:', error instanceof z.ZodError ? 'invalid model response' : error instanceof SyntaxError ? 'invalid model JSON' : 'network or timeout');
    return unavailable('Adaption is unavailable or returned an invalid response. Please try again.');
  }
}