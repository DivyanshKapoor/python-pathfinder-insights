/**
 * Keyword-only DEMO. No AI calls, real assessment, or private student data.
 * Confidence values are percentages (0–100), not probabilities.
 * Call from a browser event handler/effect, never during server rendering.
 */
const rules = [
  { phrase: 'range(5) gives 5 numbers', misconception: 'off_by_one_start', confidence: 85, baseModelConfidence: 60 },
  { phrase: 'after loop i is accessible', misconception: 'loop_var_scope', confidence: 78, baseModelConfidence: 55 },
];

/** Get or create a demo identifier; this is never account authorization. */
export function getMockStudentId() {
  if (typeof window === 'undefined') return null;
  try {
    const stored = window.localStorage.getItem('student_id');
    if (stored && stored.trim()) return stored;
    const id = window.crypto.randomUUID();
    window.localStorage.setItem('student_id', id);
    return id;
  } catch {
    // Storage may be blocked. Keep the mock usable without persisting identity.
    return null;
  }
}

/**
 * First matching rule wins. Matching ignores case and repeated whitespace.
 * Unmatched explanations return no detected misconception and zero confidence.
 * Base-model confidence is illustrative, not measured or trained.
 * @param {string} explanation
 */
export function mockAdaption(explanation) {
  const studentId = getMockStudentId();
  const normalized = typeof explanation === 'string' ? explanation.toLowerCase().replace(/\s+/g, ' ').trim() : '';
  const rule = rules.find(candidate => normalized.includes(candidate.phrase));
  return {
    misconception: rule?.misconception ?? null,
    confidence: rule?.confidence ?? 0,
    adaptationSignal: {
      source: 'mock',
      studentId,
      message: rule
        ? 'Demo keyword match only; not a correctness assessment or live Adaption prediction.'
        : 'No mock keyword matched; this does not establish correctness.',
    },
    baseModelConfidence: rule?.baseModelConfidence ?? 0,
  };
}

export default mockAdaption;
