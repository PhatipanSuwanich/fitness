import { describe, expect, it } from 'vitest';
import { DEFAULT_PROGRAMS } from '@/entities/exercise';
import type { PersonalRecord, PersonalRecordRepository } from '@/entities/personal-record';
import type {
  WorkoutProfile,
  WorkoutProfileRepository,
  WorkoutSession,
  WorkoutSessionRepository,
} from '@/entities/workout';
import { FinishWorkoutUseCase } from './finishWorkoutUseCase';

describe('FinishWorkoutUseCase', () => {
  it('saves session, upserts new PRs, clears done flags, and preserves weights', async () => {
    let savedProfile: WorkoutProfile | null = null;
    const addedSessions: Array<Omit<WorkoutSession, 'docId'>> = [];
    const upsertedPRs: PersonalRecord[] = [];

    const profileRepo: WorkoutProfileRepository = {
      subscribe: () => () => {},
      save: async (_uid, profile) => {
        savedProfile = profile;
      },
    };
    const sessionRepo: WorkoutSessionRepository = {
      subscribe: () => () => {},
      add: async (_uid, session) => {
        addedSessions.push(session);
        return 'session_1';
      },
      setWithId: async () => {},
      delete: async () => {},
    };
    const prRepo: PersonalRecordRepository = {
      subscribe: () => () => {},
      upsertMany: async (_uid, records) => {
        upsertedPRs.push(...records);
      },
    };

    const useCase = new FinishWorkoutUseCase(profileRepo, sessionRepo, prRepo);
    const ex = DEFAULT_PROGRAMS.push.exercises[0];

    const result = await useCase.execute({
      uid: 'user_1',
      day: 'push',
      exercises: [ex],
      activeLogs: {
        push: {
          [ex.id]: [
            { weight: 80, reps: 8, done: true },
            { weight: 80, reps: 8, done: false },
          ],
        },
        pull: {},
        legs: {},
      },
      previousLogs: {},
      prs: {},
      durationSec: 1800,
      nowTs: 1700000000000,
    });

    expect(result).not.toBeNull();
    expect(result?.completedSetsCount).toBe(1);
    expect(result?.totalVolume).toBe(640);
    expect(result?.newPRs).toHaveLength(1);
    expect(addedSessions).toHaveLength(1);
    expect(upsertedPRs).toHaveLength(1);
    expect(savedProfile).not.toBeNull();
    expect(result?.nextActiveLogs.push[ex.id][0]).toEqual({
      weight: 80,
      reps: 8,
      done: false,
    });
  });

  it('returns null without writing when zero sets are completed', async () => {
    let called = false;
    const profileRepo: WorkoutProfileRepository = {
      subscribe: () => () => {},
      save: async () => {
        called = true;
      },
    };
    const sessionRepo: WorkoutSessionRepository = {
      subscribe: () => () => {},
      add: async () => {
        called = true;
        return 'x';
      },
      setWithId: async () => {
        called = true;
      },
      delete: async () => {},
    };
    const prRepo: PersonalRecordRepository = {
      subscribe: () => () => {},
      upsertMany: async () => {
        called = true;
      },
    };

    const useCase = new FinishWorkoutUseCase(profileRepo, sessionRepo, prRepo);
    const ex = DEFAULT_PROGRAMS.push.exercises[0];

    const result = await useCase.execute({
      uid: 'user_1',
      day: 'push',
      exercises: [ex],
      activeLogs: {
        push: { [ex.id]: [{ weight: 80, reps: 8, done: false }] },
        pull: {},
        legs: {},
      },
      previousLogs: {},
      prs: {},
      durationSec: 100,
    });

    expect(result).toBeNull();
    expect(called).toBe(false);
  });
});
