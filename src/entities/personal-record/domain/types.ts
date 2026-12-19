import type { WorkoutDay } from '@/entities/exercise';

export interface PersonalRecord {
  exerciseId: string;
  name: string;
  day: WorkoutDay;
  maxWeight: number;
  repsAtMax: number;
  est1RM: number;
  date: number;
}

export type PersonalRecordMap = Record<string, PersonalRecord>;

export interface NewPRSummary {
  name: string;
  maxWeight: number;
  prevMax: number | null;
}
