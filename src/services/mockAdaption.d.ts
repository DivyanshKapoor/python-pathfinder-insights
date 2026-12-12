export type MockAdaptionResult = {
  misconception: 'off_by_one_start' | 'loop_var_scope' | null;
  /** Mock percentage, 0–100. */
  confidence: number;
  adaptationSignal: { source: 'mock'; studentId: string | null; message: string };
  /** Illustrative mock percentage, 0–100. */
  baseModelConfidence: number;
};
export function getMockStudentId(): string | null;
export function mockAdaption(explanation: string): MockAdaptionResult;
export default mockAdaption;
