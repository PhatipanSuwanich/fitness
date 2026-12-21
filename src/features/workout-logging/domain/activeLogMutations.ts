import type { WorkoutDay } from '@/entities/exercise';
import type { ActiveLogs } from '@/entities/workout';

export interface ToggleSetDoneResult {
  nextActiveLogs: ActiveLogs;
  becameDone: boolean;
}

export function toggleSetDoneInLogs(
  activeLogs: ActiveLogs,
  day: WorkoutDay,
  exId: string,
  idx: number,
): ToggleSetDoneResult | null {
  const currentSets = activeLogs[day]?.[exId];
  if (!currentSets?.[idx]) return null;

  const becameDone = !currentSets[idx].done;
  const nextSets = currentSets.map((s, i) => (i === idx ? { ...s, done: becameDone } : s));
  const nextActiveLogs: ActiveLogs = {
    ...activeLogs,
    [day]: { ...activeLogs[day], [exId]: nextSets },
  };

  return { nextActiveLogs, becameDone };
}
