import { beforeEach, describe, expect, it } from 'vitest';
import {
  getMasteryConcept,
  isCorrectPrediction,
  readMastery,
  readRecentActivity,
  recordPracticeProgress,
} from '@/lib/progress';

describe('Browser learning progress', () => {
  beforeEach(() => localStorage.clear());

  it('reads each dashboard bar from its requested localStorage key and defaults to zero', () => {
    localStorage.setItem('mastery_loops', '72');
    localStorage.setItem('mastery_control_flow', '45');
    localStorage.setItem('mastery_nested_loops', '28');
    expect(readMastery(localStorage, 'loops')).toBe(72);
    expect(readMastery(localStorage, 'control_flow')).toBe(45);
    expect(readMastery(localStorage, 'nested_loops')).toBe(28);
    localStorage.clear();
    expect(readMastery(localStorage, 'loops')).toBe(0);
  });

  it('adds exactly 5 mastery for a correct submission', () => {
    const result = recordPracticeProgress(localStorage, 'for', true, 0);
    expect(result).toEqual({ masteryConcept: 'loops', mastery: 5, gained: 5, alreadyAnswered: false });
    expect(localStorage.getItem('mastery_loops')).toBe('5');
  });

  it('adds exactly 2 mastery for an attempted submission', () => {
    const result = recordPracticeProgress(localStorage, 'break', false, 0);
    expect(result).toEqual({ masteryConcept: 'control_flow', mastery: 2, gained: 2, alreadyAnswered: false });
    expect(localStorage.getItem('mastery_control_flow')).toBe('2');
  });

  it('never increases mastery beyond 100', () => {
    localStorage.setItem('mastery_nested_loops', '99');
    expect(recordPracticeProgress(localStorage, 'nested', true, 0).mastery).toBe(100);
    expect(recordPracticeProgress(localStorage, 'nested', false, 0).mastery).toBe(100);
  });

  it('maps all six practice topics into the three dashboard mastery groups', () => {
    const loopTopics = ['for', 'while', 'range', 'else'] as const;
    expect(loopTopics.map(id => getMasteryConcept(id))).toEqual(['loops', 'loops', 'loops', 'loops']);
    expect(getMasteryConcept('break')).toBe('control_flow');
    expect(getMasteryConcept('nested')).toBe('nested_loops');
  });

  it('checks exact output while tolerating line-ending and trailing-space differences', () => {
    expect(isCorrectPrediction('1\r\n2  \r\n3', '1\n2\n3')).toBe(true);
    expect(isCorrectPrediction('1 2 3', '1\n2\n3')).toBe(false);
    expect(isCorrectPrediction('1\n2\n4', '1\n2\n3')).toBe(false);
  });

  it('stores newest activity first with an ISO timestamp and the mastery gained', () => {
    recordPracticeProgress(localStorage, 'for', true, 0, new Date('2026-12-12T17:00:00.000Z'));
    recordPracticeProgress(localStorage, 'nested', false, 0, new Date('2026-12-12T17:13:00.000Z'));
    const activity = readRecentActivity(localStorage);
    expect(activity).toHaveLength(2);
    expect(activity[0]).toEqual({ concept: 'nested', masteryConcept: 'nested_loops', correct: false, gained: 2, timestamp: '2026-12-12T17:13:00.000Z' });
    expect(activity[1]?.timestamp).toBe('2026-12-12T17:00:00.000Z');
  });

  it('does not give mastery for a question already answered correctly', () => {
    // First correct answer
    const first = recordPracticeProgress(localStorage, 'for', true, 0);
    expect(first.gained).toBe(5);
    expect(first.mastery).toBe(5);

    // Second correct answer on same question
    const second = recordPracticeProgress(localStorage, 'for', true, 0);
    expect(second.gained).toBe(0);
    expect(second.mastery).toBe(5); // No increase
    expect(second.alreadyAnswered).toBe(true);
  });
});
