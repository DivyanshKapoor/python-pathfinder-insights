import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import mockAdaption, { getMockStudentId } from '@/services/mockAdaption.js';

describe('Keyword-only Adaption mock', () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });

  it('maps the supplied range phrase to off_by_one_start at 85%', () => {
    const result = mockAdaption('I think range(5) gives 5 numbers in this example.');
    expect(result.misconception).toBe('off_by_one_start');
    expect(result.confidence).toBe(85);
    expect(result.baseModelConfidence).toBe(60);
    expect(result.adaptationSignal.source).toBe('mock');
  });

  it('maps the supplied scope phrase to loop_var_scope at 78%', () => {
    const result = mockAdaption('after loop i is accessible');
    expect(result.misconception).toBe('loop_var_scope');
    expect(result.confidence).toBe(78);
    expect(result.baseModelConfidence).toBe(55);
  });

  it('matches substrings regardless of casing and repeated whitespace', () => {
    expect(mockAdaption('Because RANGE(5)  GIVES\n5 NUMBERS.').confidence).toBe(85);
  });

  it('returns a neutral mock result for an unmatched explanation', () => {
    expect(mockAdaption('The loop prints each value.')).toMatchObject({ misconception: null, confidence: 0, baseModelConfidence: 0 });
    expect(mockAdaption('').adaptationSignal.message).toContain('does not establish correctness');
  });

  it('uses the existing localStorage student_id without replacing it', () => {
    localStorage.setItem('student_id', 'demo-student-42');
    expect(mockAdaption('after loop i is accessible').adaptationSignal.studentId).toBe('demo-student-42');
    expect(localStorage.getItem('student_id')).toBe('demo-student-42');
  });

  it('creates and reuses a browser demo ID when missing', () => {
    const id = getMockStudentId();
    expect(id).toMatch(/^[0-9a-f-]{36}$/);
    expect(localStorage.getItem('student_id')).toBe(id);
    expect(getMockStudentId()).toBe(id);
  });

  it('works with blocked storage without pretending the ID was saved', () => {
    vi.spyOn(window.localStorage, 'getItem').mockImplementation(() => { throw new Error('blocked'); });
    vi.spyOn(window.localStorage, 'setItem').mockImplementation(() => { throw new Error('blocked'); });
    expect(mockAdaption('after loop i is accessible')).toMatchObject({ confidence: 78, adaptationSignal: { studentId: null, source: 'mock' } });
  });

  it('is safe to import and call without a browser', () => {
    vi.stubGlobal('window', undefined);
    expect(mockAdaption('range(5) gives 5 numbers')).toMatchObject({ confidence: 85, adaptationSignal: { studentId: null } });
  });
});
