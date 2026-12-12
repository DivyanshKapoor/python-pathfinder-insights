import { describe, it, expect } from 'vitest';
import { buildPracticeRecord, canSubmit, concepts, getConcept, getQuestion } from '@/lib/tutor';
describe('Practice rules', () => {
 it('requires a meaningful nonblank explanation before revealing a solution', () => { expect(canSubmit('          ')).toBe(false); expect(canSubmit('short')).toBe(false); expect(canSubmit('It prints each value in the range.')).toBe(true); });
 it('provides the six concepts from the tutor brief', () => { expect(concepts.map(c => c.id)).toEqual(['for','while','nested','range','break','else']); });
 it('keeps next-question selection within each concept', () => { expect(getQuestion('for', 0).output).toBe('1\n2\n3\nDone!'); expect(getQuestion('for', 1).output).toBe('12'); expect(getQuestion('for', 2)).toEqual(getQuestion('for', 0)); });
 it('safely defaults an invalid concept link to for loops', () => { expect(getConcept('unknown').id).toBe('for'); });
});

describe('Private practice records', () => {
 it('stores the verified student identity and explanation without profile details', () => {
  expect(buildPracticeRecord('verified-student', 'for', 2, '  The loop prints 1, 2, and 3.  ')).toEqual({ user_id: 'verified-student', concept: 'for', question_index: 0, explanation: 'The loop prints 1, 2, and 3.' });
 });
 it('does not create a record without student identity or a meaningful explanation', () => {
  expect(() => buildPracticeRecord('', 'for', 0, 'The loop prints each number.')).toThrow();
  expect(() => buildPracticeRecord('verified-student', 'for', 0, '  ')).toThrow();
 });
});
