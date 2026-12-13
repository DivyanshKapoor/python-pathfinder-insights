import { z } from 'zod';

export const adaptionInput = z.object({
  explanation: z.string().trim().min(10).max(5000),
  concept: z.enum(['for', 'while', 'nested', 'range', 'break', 'else', 'loops']).default('loops'),
});

export const adaptionPrediction = z.object({
  misconception: z.string().min(1).max(100).nullable(),
  confidence: z.number().min(0).max(100),
  reasoning: z.string().min(1).max(2000),
});

export type AdaptionResult = {
  misconception: string | null;
  confidence: number;
  adaptationSignal: { source: 'adaption' | 'mock'; studentId: string | null; message: string };
  baseModelConfidence: number | null;
};