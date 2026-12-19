import type { Exercise, WorkoutDay } from '@/entities/exercise';
import {
  evaluateExercisePR,
  type NewPRSummary,
  type PersonalRecord,
  type PersonalRecordMap,
  type PersonalRecordRepository,
} from '@/entities/personal-record';
import type {
  ActiveLogs,
  CompletedExercise,
  PreviousLogs,
  WorkoutProfileRepository,
  WorkoutSession,
  WorkoutSessionRepository,
} from '@/entities/workout';

export interface FinishWorkoutInput {
  uid: string;
  day: WorkoutDay;
  exercises: Exercise[];
  activeLogs: ActiveLogs;
  previousLogs: PreviousLogs;
  prs: PersonalRecordMap;
  durationSec: number;
  nowTs?: number;
}

export interface FinishWorkoutResult {
  completedSetsCount: number;
  totalVolume: number;
  newPRs: NewPRSummary[];
  nextActiveLogs: ActiveLogs;
  nextPreviousLogs: PreviousLogs;
  nextPRs: PersonalRecordMap;
}

export class FinishWorkoutUseCase {
  constructor(
    private readonly profileRepo: WorkoutProfileRepository,
    private readonly sessionRepo: WorkoutSessionRepository,
    private readonly prRepo: PersonalRecordRepository,
  ) {}

  async execute(input: FinishWorkoutInput): Promise<FinishWorkoutResult | null> {
    const nowTs = input.nowTs ?? Date.now();
    const completedExercises: CompletedExercise[] = [];
    let completedSetsCount = 0;
    let totalVolume = 0;
    const newPRs: NewPRSummary[] = [];
    const prUpdates: PersonalRecord[] = [];

    const nextPreviousLogs: PreviousLogs = { ...input.previousLogs };
    const nextPRs: PersonalRecordMap = { ...input.prs };
    const nextActiveLogs: ActiveLogs = {
      push: { ...input.activeLogs.push },
      pull: { ...input.activeLogs.pull },
      legs: { ...input.activeLogs.legs },
    };

    input.exercises.forEach((ex) => {
      const sets = input.activeLogs[input.day]?.[ex.id] ?? [];
      const doneSets = sets.filter((s) => s.done);

      if (doneSets.length > 0) {
        const cleanSets = doneSets.map((s) => ({
          weight: typeof s.weight === 'number' ? s.weight : parseFloat(s.weight) || 0,
          reps: typeof s.reps === 'number' ? s.reps : parseInt(s.reps, 10) || 0,
        }));

        completedExercises.push({
          id: ex.id,
          name: ex.name,
          sets: cleanSets,
        });

        nextPreviousLogs[ex.id] = sets.map((s) => ({
          weight: s.weight,
          reps: s.reps,
        }));

        cleanSets.forEach((s) => {
          completedSetsCount++;
          totalVolume += s.weight * s.reps;
        });

        const evaluated = evaluateExercisePR(ex, input.day, cleanSets, input.prs[ex.id], nowTs);
        if (evaluated.updatedRecord) {
          prUpdates.push(evaluated.updatedRecord);
          nextPRs[ex.id] = evaluated.updatedRecord;
        }
        if (evaluated.newPRSummary) {
          newPRs.push(evaluated.newPRSummary);
        }
      }

      nextActiveLogs[input.day][ex.id] = sets.map((s) => ({
        ...s,
        done: false,
      }));
    });

    if (completedSetsCount === 0) {
      return null;
    }

    const sessionRecord: Omit<WorkoutSession, 'docId'> = {
      day: input.day,
      timestamp: nowTs,
      durationSec: input.durationSec,
      totalVolume: Math.round(totalVolume),
      completedSets: completedSetsCount,
      newPRs,
      exercises: completedExercises,
    };

    await this.sessionRepo.add(input.uid, sessionRecord);
    if (prUpdates.length > 0) {
      await this.prRepo.upsertMany(input.uid, prUpdates);
    }
    await this.profileRepo.save(input.uid, {
      activeLogs: nextActiveLogs,
      previousLogs: nextPreviousLogs,
      updatedAt: nowTs,
    });

    return {
      completedSetsCount,
      totalVolume: Math.round(totalVolume),
      newPRs,
      nextActiveLogs,
      nextPreviousLogs,
      nextPRs,
    };
  }
}
