import { describe, expect, it } from 'vitest';
import { DEFAULT_PROGRAMS } from '@/entities/exercise';
import { computeDailyStats, mergeActiveLogs } from './calculations';

describe('Workout Domain Calculations', () => {
  it('computes doneSets, totalSets, totalVolume, and progressPercent', () => {
    const exercises = DEFAULT_PROGRAMS.push.exercises.slice(0, 2);
    const logs = {
      [exercises[0].id]: [
        { weight: 60, reps: 8, done: true },
        { weight: 60, reps: 8, done: false },
      ],
      [exercises[1].id]: [
        { weight: 50, reps: 10, done: true },
      ],
    };

    const stats = computeDailyStats(exercises, logs);
    expect(stats.totalSets).toBe(3);
    expect(stats.doneSets).toBe(2);
    expect(stats.totalVolume).toBe(60 * 8 + 50 * 10);
    expect(stats.progressPercent).toBe(67);
  });

  it('merges cloud activeLogs and pre-fills missing exercises from previousLogs', () => {
    const exercisesByDay = {
      push: DEFAULT_PROGRAMS.push.exercises.slice(0, 2),
      pull: [],
      legs: [],
    };

    const ex0 = exercisesByDay.push[0];
    const ex1 = exercisesByDay.push[1];

    const merged = mergeActiveLogs(
      {
        push: {
          [ex0.id]: [{ weight: 70, reps: 6, done: true }],
        },
      },
      {
        [ex1.id]: [{ weight: 55, reps: 9 }],
      },
      exercisesByDay,
    );

    expect(merged.push[ex0.id]).toEqual([{ weight: 70, reps: 6, done: true }]);
    expect(merged.push[ex1.id][0]).toEqual({ weight: 55, reps: 9, done: false });
    expect(merged.push[ex1.id]).toHaveLength(ex1.defaultSets);
  });

  it('pre-fills untouched blank activeLogs sets from previousLogs without overwriting edited sets', () => {
    const exercisesByDay = {
      push: DEFAULT_PROGRAMS.push.exercises.slice(0, 2),
      pull: [],
      legs: [],
    };
    const [ex0, ex1] = exercisesByDay.push;

    const merged = mergeActiveLogs(
      {
        push: {
          [ex0.id]: [
            { weight: '', reps: ex0.defaultReps, done: false },
            { weight: '', reps: ex0.defaultReps, done: false },
          ],
          [ex1.id]: [
            { weight: 0, reps: 10, done: false },
            { weight: '', reps: 10, done: false },
          ],
        },
      },
      {
        [ex0.id]: [
          { weight: 20, reps: 15 },
          { weight: 30, reps: 12 },
        ],
        [ex1.id]: [
          { weight: 40, reps: 12 },
          { weight: 40, reps: 10 },
        ],
      },
      exercisesByDay,
    );

    expect(merged.push[ex0.id]).toEqual([
      { weight: 20, reps: 15, done: false },
      { weight: 30, reps: 12, done: false },
    ]);
    // ex1 has an explicit numeric 0 set, so it must NOT be overwritten
    expect(merged.push[ex1.id]).toEqual([
      { weight: 0, reps: 10, done: false },
      { weight: '', reps: 10, done: false },
    ]);
  });

  it('keeps hidden animated exercises in DEFAULT_PROGRAMS as suggestions while excluding them from active defaults', () => {
    const pushHiddenIds = DEFAULT_PROGRAMS.push.exercises
      .filter((e) => e.hidden)
      .map((e) => e.id);
    const pullHiddenIds = DEFAULT_PROGRAMS.pull.exercises
      .filter((e) => e.hidden)
      .map((e) => e.id);

    expect(pushHiddenIds).toEqual(expect.arrayContaining(['push_5', 'push_6']));
    expect(pullHiddenIds).toEqual(expect.arrayContaining(['pull_2', 'pull_4']));

    // New active exercises & moved Hyperextension Bench
    expect(DEFAULT_PROGRAMS.push.exercises.some((e) => e.id === 'push_9' && !e.hidden)).toBe(true);
    expect(DEFAULT_PROGRAMS.push.exercises.some((e) => e.id === 'push_10' && !e.hidden)).toBe(true);
    expect(DEFAULT_PROGRAMS.pull.exercises.some((e) => e.id === 'pull_9' && !e.hidden)).toBe(true);
    expect(DEFAULT_PROGRAMS.pull.exercises.some((e) => e.id === 'pull_10' && !e.hidden)).toBe(true);
    expect(DEFAULT_PROGRAMS.pull.exercises.some((e) => e.id === 'pull_8')).toBe(false);
    expect(DEFAULT_PROGRAMS.legs.exercises.some((e) => e.id === 'pull_8' && !e.hidden)).toBe(true);
  });

  it('assigns kinematic animations to every warm-up and cool-down step across Push, Pull, and Legs', () => {
    for (const day of ['push', 'pull', 'legs'] as const) {
      const { warmup, cooldown } = DEFAULT_PROGRAMS[day];
      expect(warmup.length).toBeGreaterThan(0);
      expect(cooldown.length).toBeGreaterThan(0);
      for (const step of [...warmup, ...cooldown]) {
        expect(step.anim).toBeDefined();
        expect(step.anim).not.toBe('custom');
      }
    }
  });
});
