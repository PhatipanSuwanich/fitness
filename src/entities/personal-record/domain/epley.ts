import type { Exercise, WorkoutDay } from '@/entities/exercise';
import type { CompletedSet } from '@/entities/workout';
import type { NewPRSummary, PersonalRecord } from './types';

export function calculateEpley1RM(weight: number, reps: number): number {
  if (weight <= 0) return 0;
  const safeReps = Math.max(0, reps);
  return Math.round(weight * (1 + safeReps / 30) * 10) / 10;
}

export interface EvaluatedPRResult {
  updatedRecord: PersonalRecord | null;
  newPRSummary: NewPRSummary | null;
}

export function evaluateExercisePR(
  exercise: Exercise,
  day: WorkoutDay,
  cleanSets: CompletedSet[],
  existing: PersonalRecord | undefined,
  nowTs: number,
): EvaluatedPRResult {
  let bestW = 0;
  let repsAtBest = 0;
  let best1RM = 0;

  cleanSets.forEach((s) => {
    const est = calculateEpley1RM(s.weight, s.reps);
    if (s.weight > bestW || (s.weight === bestW && s.reps > repsAtBest)) {
      bestW = s.weight;
      repsAtBest = s.reps;
    }
    if (est > best1RM) {
      best1RM = est;
    }
  });

  if (bestW <= 0) {
    return { updatedRecord: null, newPRSummary: null };
  }

  if (!existing || bestW > existing.maxWeight) {
    return {
      updatedRecord: {
        exerciseId: exercise.id,
        name: exercise.name,
        day,
        maxWeight: bestW,
        repsAtMax: repsAtBest,
        est1RM: best1RM,
        date: nowTs,
      },
      newPRSummary: {
        name: exercise.name,
        maxWeight: bestW,
        prevMax: existing ? existing.maxWeight : null,
      },
    };
  }

  if (best1RM > (existing.est1RM || 0)) {
    return {
      updatedRecord: {
        ...existing,
        est1RM: best1RM,
      },
      newPRSummary: null,
    };
  }

  return { updatedRecord: null, newPRSummary: null };
}
