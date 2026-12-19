import type { WorkoutDay } from '@/entities/exercise';

export interface WorkoutSet {
  weight: string | number;
  reps: number | string;
  done: boolean;
}

export type ActiveLogs = Record<WorkoutDay, Record<string, WorkoutSet[]>>;

export type PreviousLogs = Record<string, Array<{ weight: string | number; reps: number | string }>>;

export interface CompletedSet {
  weight: number;
  reps: number;
}

export interface CompletedExercise {
  id: string;
  name: string;
  sets: CompletedSet[];
}

export interface SessionNewPR {
  name: string;
  maxWeight: number;
  prevMax: number | null;
}

export interface WorkoutSession {
  docId?: string;
  day: WorkoutDay;
  timestamp: number;
  durationSec: number;
  totalVolume: number;
  completedSets: number;
  newPRs: SessionNewPR[];
  exercises: CompletedExercise[];
}

export interface WorkoutProfile {
  activeLogs: ActiveLogs;
  previousLogs: PreviousLogs;
  updatedAt: number;
}

export type SyncStatus = 'connecting' | 'synced' | 'saving' | 'error' | 'preview';
