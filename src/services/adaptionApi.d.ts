import type { AdaptionResult } from '@/lib/adaption';
export function getStudentId(): string | null;
export function adaptionApi(explanation: string, concept?: string): Promise<AdaptionResult>;
export default adaptionApi;