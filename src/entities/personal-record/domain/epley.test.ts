import { describe, expect, it } from 'vitest';
import { DEFAULT_PROGRAMS } from '@/entities/exercise';
import { calculateEpley1RM, evaluateExercisePR } from './epley';

describe('Epley 1RM & PR Evaluation', () => {
  const sampleEx = DEFAULT_PROGRAMS.push.exercises[0];

  it('computes Epley 1RM accurately and rounds to 1 decimal', () => {
    expect(calculateEpley1RM(100, 10)).toBeCloseTo(133.3, 1);
    expect(calculateEpley1RM(0, 10)).toBe(0);
    expect(calculateEpley1RM(-10, 5)).toBe(0);
  });

  it('creates a new PR when no existing PR exists', () => {
    const res = evaluateExercisePR(
      sampleEx,
      'push',
      [
        { weight: 60, reps: 8 },
        { weight: 65, reps: 6 },
      ],
      undefined,
      1700000000000,
    );

    expect(res.newPRSummary).toEqual({
      name: sampleEx.name,
      maxWeight: 65,
      prevMax: null,
    });
    expect(res.updatedRecord).toMatchObject({
      exerciseId: sampleEx.id,
      maxWeight: 65,
      repsAtMax: 6,
      est1RM: 78,
    });
  });

  it('updates est1RM without triggering a new maxWeight PR when reps increase at same weight', () => {
    const existing = {
      exerciseId: sampleEx.id,
      name: sampleEx.name,
      day: 'push' as const,
      maxWeight: 80,
      repsAtMax: 5,
      est1RM: 93.3,
      date: 1600000000000,
    };

    const res = evaluateExercisePR(
      sampleEx,
      'push',
      [{ weight: 80, reps: 10 }],
      existing,
      1700000000000,
    );

    expect(res.newPRSummary).toBeNull();
    expect(res.updatedRecord?.est1RM).toBeCloseTo(106.7, 1);
    expect(res.updatedRecord?.maxWeight).toBe(80);
  });

  it('ignores sets with zero weight', () => {
    const res = evaluateExercisePR(
      sampleEx,
      'push',
      [{ weight: 0, reps: 12 }],
      undefined,
      1700000000000,
    );

    expect(res.newPRSummary).toBeNull();
    expect(res.updatedRecord).toBeNull();
  });
});
