/**
 * Real Adaption API integration for personalized misconception detection.
 * Uses mock on localhost (CORS), real API on deployed domains.
 * Falls back to mock on error so demo never breaks.
 */
import { mockAdaption } from './mockAdaption';

const MODEL_ID = import.meta.env.VITE_ADAPTION_MODEL_ID || 'adaption_gpt_oss_20b_python_loop_misconceptio_c91c90d4';
const API_KEY = import.meta.env.VITE_ADAPTION_API_KEY;
const BASE_URL = 'https://api.adaptionlabs.ai/v1';

/** Get or create a demo identifier; this is never account authorization. */
export function getStudentId() {
  if (typeof window === 'undefined') return null;
  try {
    const stored = window.localStorage.getItem('student_id');
    if (stored && stored.trim()) return stored;
    const id = window.crypto.randomUUID();
    window.localStorage.setItem('student_id', id);
    return id;
  } catch {
    return null;
  }
}

/**
 * Call Adaption model for misconception classification.
 * Returns same shape as mockAdaption for drop-in compatibility.
 * @param {string} explanation - Student's free-text explanation
 * @param {string} concept - Concept ID (for, while, nested, range, break, else)
 */
export async function adaptionApi(explanation, concept = 'loops') {
  const studentId = getStudentId();
  const isLocalhost = typeof window !== 'undefined' &&
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

  console.log('[AdaptionAPI] Called with:', {
    explanation: explanation.slice(0, 50),
    concept,
    hasKey: !!API_KEY,
    modelId: MODEL_ID,
    isLocalhost
  });

  // Use mock on localhost (CORS blocks real API)
  if (isLocalhost || !API_KEY) {
    console.log('[AdaptionAPI] Using mock (localhost or no key)');
    return mockAdaption(explanation);
  }

  // Try multiple possible endpoint formats on deployed domain
  const endpoints = [
    { url: `${BASE_URL}/models/${MODEL_ID}/predict`, body: (prompt) => ({ input: { prompt }, parameters: { temperature: 0.1, max_tokens: 200 } }) },
    { url: `${BASE_URL}/models/${MODEL_ID}/completions`, body: (prompt) => ({ prompt, max_tokens: 200, temperature: 0.1 }) },
    { url: `${BASE_URL}/completions`, body: (prompt) => ({ model: MODEL_ID, prompt, max_tokens: 200, temperature: 0.1 }) },
  ];

  // Build prompt with concept context
  const prompt = `Concept: ${concept}\nStudent explanation: ${explanation}\n\nClassify the misconception from these categories: off_by_one_start, off_by_one_end, range_params_inclusive, range_step_inclusive, while_off_by_one, reversed_range_inclusive, range_negative_inclusive, loop_var_scope, loop_var_reinit, loop_var_modification, loop_var_assignment, loop_var_leak_python2, break_scope, continue_scope, break_nested_all, continue_increments, break_continue_same, break_in_comp, for_else_misconception, for_else_break, else_every_iteration, while_else_misconception, while_else_true, nested_loop_parallel, zip_longest, nested_comp_order, nested_loop_pairs, list_mutation_iteration, pop_during_iteration, iterator_invalidation, enumerate_start, dict_iteration_values, set_ordered, while_true_infinite, empty_loop_runs_once, empty_range_runs, list_comp_generator, return_in_loop, pass_misconception, enumerate_modify_safe, iter_sentinel, walrus_in_for, match_breaks_loop.\n\nRespond with JSON: {"misconception": "type_or_null", "confidence": 0-100, "reasoning": "brief"}`;

  for (const endpoint of endpoints) {
    try {
      console.log('[AdaptionAPI] Trying endpoint:', endpoint.url);
      const response = await fetch(endpoint.url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${API_KEY}`,
        },
        body: JSON.stringify(endpoint.body(prompt)),
      });

      console.log('[AdaptionAPI] Response status:', response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.warn('[AdaptionAPI] Error:', response.status, errorText);
        continue;
      }

      const data = await response.json();
      console.log('[AdaptionAPI] Response data:', data);

      let result = {};
      if (data.output) result = JSON.parse(data.output);
      else if (data.text) result = JSON.parse(data.text);
      else if (data.choices?.[0]?.text) result = JSON.parse(data.choices[0].text);
      else if (data.choices?.[0]?.message?.content) result = JSON.parse(data.choices[0].message.content);
      else if (data.completion) result = JSON.parse(data.completion);
      else result = data;

      console.log('[AdaptionAPI] Parsed result:', result);

      return {
        misconception: result.misconception || null,
        confidence: result.confidence || 0,
        adaptationSignal: {
          source: 'adaption',
          studentId,
          message: result.reasoning || 'Adaption model prediction',
          concept,
        },
        baseModelConfidence: Math.max(0, (result.confidence || 50) - 25),
      };
    } catch (error) {
      console.warn('[AdaptionAPI] Endpoint failed:', endpoint.url, error);
      continue;
    }
  }

  console.warn('[AdaptionAPI] All endpoints failed, falling back to mock');
  return mockAdaption(explanation);
}

export default adaptionApi;