import { useEffect, useState } from 'react';
import type { ConceptId } from '@/lib/tutor';

export const masteryConcepts = [
  { id: 'loops', name: 'Loops', practiceConcept: 'for', icon: 'repeat', tone: 'mint' },
  { id: 'control_flow', name: 'Control flow', practiceConcept: 'break', icon: 'branch', tone: 'peach' },
  { id: 'nested_loops', name: 'Nested loops', practiceConcept: 'nested', icon: 'layers', tone: 'lavender' },
] as const;

export type MasteryConceptId = typeof masteryConcepts[number]['id'];
export type Mastery = Record<MasteryConceptId, number>;

export type PracticeActivity = {
  concept: ConceptId;
  masteryConcept: MasteryConceptId;
  correct: boolean;
  gained: number;
  timestamp: string;
};

export const RECENT_ACTIVITY_KEY = 'python_path_recent_activity';
export const ANSWERED_QUESTIONS_KEY = 'python_path_answered_questions';
export const PROGRESS_EVENT = 'python-path-progress';
const MAX_ACTIVITIES = 20;

const conceptGroups: Record<ConceptId, MasteryConceptId> = {
  for: 'loops',
  while: 'loops',
  nested: 'nested_loops',
  range: 'loops',
  break: 'control_flow',
  else: 'loops',
};

const emptyMastery = (): Mastery => ({ loops: 0, control_flow: 0, nested_loops: 0 });

export function getMasteryConcept(concept: ConceptId): MasteryConceptId {
  return conceptGroups[concept];
}

export function readMastery(storage: Pick<Storage, 'getItem'>, concept: MasteryConceptId): number {
  const stored = storage.getItem(`mastery_${concept}`);
  if (stored === null || stored.trim() === '') return 0;
  const value = Number(stored);
  return Number.isFinite(value) ? Math.min(100, Math.max(0, value)) : 0;
}

export function normalizeOutput(value: string): string {
  return value.replace(/\r\n?/g, '\n').split('\n').map(line => line.trimEnd()).join('\n').trim();
}

export function isCorrectPrediction(prediction: string, expected: string): boolean {
  return normalizeOutput(prediction) === normalizeOutput(expected);
}

export function readRecentActivity(storage: Pick<Storage, 'getItem'>): PracticeActivity[] {
  try {
    const parsed: unknown = JSON.parse(storage.getItem(RECENT_ACTIVITY_KEY) ?? '[]');
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is PracticeActivity => {
      if (!item || typeof item !== 'object') return false;
      const activity = item as Partial<PracticeActivity>;
      return typeof activity.concept === 'string'
        && activity.concept in conceptGroups
        && typeof activity.timestamp === 'string'
        && Number.isFinite(Date.parse(activity.timestamp))
        && typeof activity.correct === 'boolean'
        && (activity.gained === 2 || activity.gained === 5)
        && masteryConcepts.some(concept => concept.id === activity.masteryConcept);
    }).slice(0, MAX_ACTIVITIES);
  } catch {
    return [];
  }
}

export function readAnsweredQuestions(storage: Pick<Storage, 'getItem'>): Record<ConceptId, number[]> {
  try {
    const parsed: unknown = JSON.parse(storage.getItem(ANSWERED_QUESTIONS_KEY) ?? '{}');
    if (!parsed || typeof parsed !== 'object') return {};
    const result: Record<ConceptId, number[]> = {};
    for (const [concept, indices] of Object.entries(parsed)) {
      if (concept in conceptGroups && Array.isArray(indices)) {
        result[concept as ConceptId] = indices.filter(i => Number.isInteger(i));
      }
    }
    return result;
  } catch {
    return {};
  }
}

export function writeAnsweredQuestions(storage: Pick<Storage, 'setItem'>, data: Record<ConceptId, number[]>): void {
  storage.setItem(ANSWERED_QUESTIONS_KEY, JSON.stringify(data));
}

export function hasAnsweredQuestion(storage: Pick<Storage, 'getItem'>, concept: ConceptId, index: number): boolean {
  const answered = readAnsweredQuestions(storage);
  return answered[concept]?.includes(index) ?? false;
}

export function markQuestionAnswered(storage: Pick<Storage, 'getItem' | 'setItem'>, concept: ConceptId, index: number): void {
  const answered = readAnsweredQuestions(storage);
  if (!answered[concept]) answered[concept] = [];
  if (!answered[concept].includes(index)) {
    answered[concept].push(index);
    writeAnsweredQuestions(storage, answered);
  }
}

export function recordPracticeProgress(
  storage: Pick<Storage, 'getItem' | 'setItem'>,
  concept: ConceptId,
  correct: boolean,
  questionIndex: number,
  now = new Date(),
): { masteryConcept: MasteryConceptId; mastery: number; gained: number; alreadyAnswered: boolean } {
  const masteryConcept = getMasteryConcept(concept);
  const alreadyAnswered = hasAnsweredQuestion(storage, concept, questionIndex);

  // If already answered correctly, don't give points again
  if (alreadyAnswered && correct) {
    const currentMastery = readMastery(storage, masteryConcept);
    const activity: PracticeActivity = {
      concept,
      masteryConcept,
      correct,
      gained: 0,
      timestamp: now.toISOString(),
    };
    storage.setItem(RECENT_ACTIVITY_KEY, JSON.stringify([activity, ...readRecentActivity(storage)].slice(0, MAX_ACTIVITIES)));
    return { masteryConcept, mastery: currentMastery, gained: 0, alreadyAnswered: true };
  }

  const gained = correct ? 5 : 2;
  const mastery = Math.min(100, readMastery(storage, masteryConcept) + gained);
  storage.setItem(`mastery_${masteryConcept}`, String(mastery));

  // Mark question as answered if correct
  if (correct) {
    markQuestionAnswered(storage, concept, questionIndex);
  }

  const activity: PracticeActivity = {
    concept,
    masteryConcept,
    correct,
    gained,
    timestamp: now.toISOString(),
  };
  storage.setItem(RECENT_ACTIVITY_KEY, JSON.stringify([activity, ...readRecentActivity(storage)].slice(0, MAX_ACTIVITIES)));
  return { masteryConcept, mastery, gained, alreadyAnswered: false };
}

export function useLearningProgress() {
  const [mastery, setMastery] = useState<Mastery>(emptyMastery);
  const [activity, setActivity] = useState<PracticeActivity[]>([]);

  useEffect(() => {
    const refresh = () => {
      setMastery({
        loops: readMastery(localStorage, 'loops'),
        control_flow: readMastery(localStorage, 'control_flow'),
        nested_loops: readMastery(localStorage, 'nested_loops'),
      });
      setActivity(readRecentActivity(localStorage));
    };
    refresh();
    window.addEventListener('storage', refresh);
    window.addEventListener(PROGRESS_EVENT, refresh);
    return () => {
      window.removeEventListener('storage', refresh);
      window.removeEventListener(PROGRESS_EVENT, refresh);
    };
  }, []);

  return { mastery, activity };
}
