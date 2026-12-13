import { describe, expect, it, vi } from 'vitest';
import { handleAdaption } from '@/lib/adaption.server';

const env = { SUPABASE_URL: 'https://auth.example.test', SUPABASE_PUBLISHABLE_KEY: 'test-publishable', ADAPTION_API_KEY: 'test-provider-key', ADAPTION_MODEL_ID: 'test-model' };
const user = { id: '67c5d361-19e9-4c0d-944e-63530a9bf2f1' };
const prediction = { misconception: 'off_by_one_end', confidence: 81, reasoning: 'The stop value is excluded.' };
function request(body: unknown = { explanation: 'The stop value is included.', concept: 'range' }, auth = true) {
  return new Request('https://app.example.test/api/adaption', {
    method: 'POST', headers: auth ? { Authorization: 'Bearer test-session', 'Content-Type': 'application/json' } : {}, body: JSON.stringify(body),
  });
}
function mockFetch(output: unknown = { status: 'completed', output_text: JSON.stringify(prediction) }) {
  return vi.fn<typeof fetch>().mockResolvedValueOnce(Response.json(user)).mockResolvedValueOnce(Response.json(output));
}

describe('Secure Adaption Responses endpoint', () => {
  it('rejects unsigned requests without contacting either service', async () => {
    const fetcher = mockFetch();
    expect((await handleAdaption(request(undefined, false), env, fetcher)).status).toBe(401);
    expect(fetcher).not.toHaveBeenCalled();
  });
  it('rejects an invalid session before contacting Adaption', async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(Response.json({}, { status: 401 }));
    expect((await handleAdaption(request(), env, fetcher)).status).toBe(401);
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
  it('rejects anonymous accounts and does not use a URL student ID for authorization', async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValue(Response.json({ ...user, is_anonymous: true }));
    expect((await handleAdaption(request(), env, fetcher)).status).toBe(401);
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
  it('validates the explanation before sending it to Adaption', async () => {
    const fetcher = mockFetch();
    expect((await handleAdaption(request({ explanation: 'tiny', concept: 'range' }), env, fetcher)).status).toBe(400);
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
  it('limits request bytes even without a Content-Length header', async () => {
    const fetcher = mockFetch();
    expect((await handleAdaption(request({ explanation: 'a'.repeat(17000), concept: 'range' }), env, fetcher)).status).toBe(400);
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
  it('reports missing configuration without calling the provider', async () => {
    const fetcher = mockFetch();
    const response = await handleAdaption(request(), { ...env, ADAPTION_API_KEY: undefined }, fetcher);
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ available: false });
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
  it('posts the user prompt to the configured Adaption URL with the server model and key', async () => {
    const fetcher = mockFetch();
    const response = await handleAdaption(request(), env, fetcher);
    expect(response.status).toBe(200);
    expect(fetcher.mock.calls[1]?.[0]).toBe('https://adaptionlabs.ai');
    const options = fetcher.mock.calls[1]?.[1];
    expect(options?.headers).toMatchObject({ Authorization: 'Bearer test-provider-key' });
    expect(JSON.parse(String(options?.body))).toEqual({ model: 'test-model', input: 'The stop value is included.' });
    expect(await response.json()).toMatchObject({ misconception: 'off_by_one_end', confidence: 81, baseModelConfidence: null, adaptationSignal: { source: 'adaption', studentId: null } });
    expect(response.headers.get('Cache-Control')).toBe('no-store');
  });
  it('extracts message output_text parts, not reasoning or tool output', async () => {
    const fetcher = mockFetch({ status: 'completed', output: [
      { type: 'reasoning', content: [{ type: 'output_text', text: 'not prediction JSON' }] },
      { type: 'message', content: [{ type: 'output_text', text: JSON.stringify(prediction) }] },
    ] });
    expect((await handleAdaption(request(), env, fetcher)).status).toBe(200);
  });
  it('returns a plain-text model response without inventing a misconception or confidence', async () => {
    const fetcher = mockFetch({ response: 'A for loop iterates once for each item in the sequence.' });
    const response = await handleAdaption(request(), env, fetcher);
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      misconception: null,
      confidence: 0,
      adaptationSignal: { source: 'adaption', studentId: null, message: 'A for loop iterates once for each item in the sequence.' },
      baseModelConfidence: null,
    });
  });
  it.each([
    { status: 'incomplete', output_text: JSON.stringify(prediction) },
    { status: 'completed', output_text: JSON.stringify({ ...prediction, confidence: 200 }) },
  ])('rejects incomplete or invalid structured model output', async output => {
    const response = await handleAdaption(request(), env, mockFetch(output));
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ available: false });
  });
  it('hides provider error bodies and secrets', async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValueOnce(Response.json(user)).mockResolvedValueOnce(new Response('private provider details', { status: 403 }));
    const response = await handleAdaption(request(), env, fetcher);
    expect(response.status).toBe(200);
    expect(await response.text()).not.toContain('private provider details');
  });
  it('handles provider timeouts without leaking internals', async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValueOnce(Response.json(user)).mockRejectedValueOnce(new Error('internal timeout'));
    const response = await handleAdaption(request(), env, fetcher);
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ available: false });
  });
  it('handles an upstream 404 as unavailable, not a dev-server 502', async () => {
    const fetcher = vi.fn<typeof fetch>().mockResolvedValueOnce(Response.json(user)).mockResolvedValueOnce(new Response('Not found', { status: 404 }));
    const response = await handleAdaption(request(), env, fetcher);
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body).toEqual({ available: false, error: 'Adaption could not complete this request.' });
    expect(body).not.toHaveProperty('confidence');
  });
});
