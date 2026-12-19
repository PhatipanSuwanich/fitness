import type { Exercise, WorkoutDay } from '@/entities/exercise';
import type { ActiveLogs, PreviousLogs, WorkoutSet } from './types';

export function createDefaultSets(ex: Exercise): WorkoutSet[] {
  return Array.from({ length: ex.defaultSets }, () => ({
    weight: '',
    reps: ex.defaultReps || 10,
    done: false,
  }));
}

export function initDefaultActiveLogs(
  exercisesByDay: Record<WorkoutDay, Exercise[]>,
): ActiveLogs {
  const result: ActiveLogs = { push: {}, pull: {}, legs: {} };
  (['push', 'pull', 'legs'] as WorkoutDay[]).forEach((day) => {
    exercisesByDay[day].forEach((ex) => {
      result[day][ex.id] = createDefaultSets(ex);
    });
  });
  return result;
}

export function mergeActiveLogs(
  cloudLogs: Partial<ActiveLogs> | undefined,
  previousLogs: PreviousLogs,
  exercisesByDay: Record<WorkoutDay, Exercise[]>,
): ActiveLogs {
  const merged: ActiveLogs = { push: {}, pull: {}, legs: {} };
  (['push', 'pull', 'legs'] as WorkoutDay[]).forEach((day) => {
    const cDay = cloudLogs?.[day] ?? {};
    exercisesByDay[day].forEach((ex) => {
      const existing = cDay[ex.id];
      const prev = previousLogs[ex.id] ?? [];
      if (Array.isArray(existing) && existing.length > 0) {
        const hasAnyInput = existing.some(
          (s) => s.done || (s.weight !== '' && s.weight !== undefined && s.weight !== null),
        );
        if (!hasAnyInput && prev.length > 0) {
          merged[day][ex.id] = existing.map((s, i) => ({
            weight: prev[i]?.weight ?? '',
            reps: prev[i]?.reps ?? s.reps ?? (ex.defaultReps || 10),
            done: false,
          }));
        } else {
          merged[day][ex.id] = existing;
        }
      } else {
        merged[day][ex.id] = Array.from({ length: ex.defaultSets }, (_, i) => ({
          weight: prev[i]?.weight ?? '',
          reps: prev[i]?.reps ?? (ex.defaultReps || 10),
          done: false,
        }));
      }
    });
  });
  return merged;
}

export interface DailyStats {
  totalSets: number;
  doneSets: number;
  totalVolume: number;
  progressPercent: number;
}

export function computeDailyStats(
  dayExercises: Exercise[],
  dayLogs: Record<string, WorkoutSet[]> | undefined,
): DailyStats {
  let totalSets = 0;
  let doneSets = 0;
  let totalVolume = 0;

  dayExercises.forEach((ex) => {
    const sets = dayLogs?.[ex.id] ?? [];
    totalSets += sets.length;
    sets.forEach((s) => {
      if (s.done) {
        doneSets++;
        const w = typeof s.weight === 'number' ? s.weight : parseFloat(s.weight) || 0;
        const r = typeof s.reps === 'number' ? s.reps : parseInt(s.reps, 10) || 0;
        totalVolume += w * r;
      }
    });
  });

  const progressPercent = totalSets > 0 ? Math.round((doneSets / totalSets) * 100) : 0;
  return {
    totalSets,
    doneSets,
    totalVolume: Math.round(totalVolume),
    progressPercent,
  };
}
