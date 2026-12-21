import type { WorkoutDay } from '@/entities/exercise';
import type { PreviousLogs, WorkoutSession } from './types';

export interface SeedPersonalRecord {
  exerciseId: string;
  name: string;
  day: WorkoutDay;
  maxWeight: number;
  repsAtMax: number;
  est1RM: number;
  date: number;
}

const bkkMs = (isoLocal: string): number => new Date(`${isoLocal}+07:00`).getTime();

const T_2026_12_18_PUSH = bkkMs('2026-12-18T21:25:00');
const T_2026_12_17_LEGS = bkkMs('2026-12-17T19:19:00');
const T_2026_12_15_PULL_LATE = bkkMs('2026-12-15T19:36:00');
const T_2026_12_15_PULL_EARLY = bkkMs('2026-12-15T17:55:00');
const T_2026_12_08_PUSH = bkkMs('2026-12-08T20:52:00');
const T_2026_12_02_PUSH = bkkMs('2026-12-02T19:29:00');
const T_2026_11_30_PULL = bkkMs('2026-11-30T18:52:00');

export const SEED_WORKOUT_SESSIONS: Array<{
  id: string;
  session: Omit<WorkoutSession, 'docId'>;
}> = [
  {
    id: 'seed_20261218_push',
    session: {
      day: 'push',
      timestamp: T_2026_12_18_PUSH,
      durationSec: 0,
      totalVolume: 5438,
      completedSets: 21,
      newPRs: [
        { name: 'Low-to-High Cable Fly', maxWeight: 30, prevMax: 20 },
        { name: 'High-to-Low Cable Fly', maxWeight: 40, prevMax: 30 },
        { name: 'Mid-Height Cable Crossover', maxWeight: 30, prevMax: 20 },
        { name: 'Cable Lateral Raise', maxWeight: 20, prevMax: 10 },
      ],
      exercises: [
        {
          id: 'push_1',
          name: 'Incline Smith Machine Bench Press',
          sets: [
            { weight: 2.5, reps: 13 },
            { weight: 7.5, reps: 10 },
            { weight: 8.75, reps: 10 },
          ],
        },
        {
          id: 'push_2',
          name: 'Flat Smith Machine Bench Press',
          sets: [
            { weight: 2.5, reps: 10 },
            { weight: 7.5, reps: 10 },
            { weight: 8.25, reps: 10 },
          ],
        },
        {
          id: 'push_3',
          name: 'Low-to-High Cable Fly',
          sets: [
            { weight: 20, reps: 14 },
            { weight: 30, reps: 12 },
            { weight: 30, reps: 12 },
          ],
        },
        {
          id: 'push_4',
          name: 'High-to-Low Cable Fly',
          sets: [
            { weight: 30, reps: 12 },
            { weight: 30, reps: 13 },
            { weight: 40, reps: 8 },
            { weight: 30, reps: 10 },
          ],
        },
        {
          id: 'push_5',
          name: 'Mid-Height Cable Crossover',
          sets: [
            { weight: 20, reps: 15 },
            { weight: 30, reps: 12 },
          ],
        },
        {
          id: 'push_7',
          name: 'Cable Lateral Raise',
          sets: [
            { weight: 10, reps: 15 },
            { weight: 20, reps: 10 },
            { weight: 20, reps: 9 },
          ],
        },
        {
          id: 'push_8',
          name: 'Cable Triceps Pushdown',
          sets: [
            { weight: 30, reps: 10 },
            { weight: 40, reps: 10 },
            { weight: 50, reps: 16 },
          ],
        },
      ],
    },
  },
  {
    id: 'seed_20261217_legs',
    session: {
      day: 'legs',
      timestamp: T_2026_12_17_LEGS,
      durationSec: 14 * 60 + 32,
      totalVolume: 5633,
      completedSets: 17,
      newPRs: [
        { name: 'Dumbbell Goblet Squat (หนุนส้นเท้า)', maxWeight: 35, prevMax: null },
        { name: 'Dumbbell Romanian Deadlift (RDL)', maxWeight: 35, prevMax: null },
        { name: 'Bulgarian Split Squat', maxWeight: 15, prevMax: null },
        { name: 'Leg Extension', maxWeight: 41, prevMax: null },
        { name: 'Standing Cable Leg Curl', maxWeight: 45, prevMax: null },
      ],
      exercises: [
        {
          id: 'legs_1',
          name: 'Dumbbell Goblet Squat (หนุนส้นเท้า)',
          sets: [
            { weight: 15, reps: 15 },
            { weight: 25, reps: 14 },
            { weight: 30, reps: 13 },
            { weight: 35, reps: 13 },
          ],
        },
        {
          id: 'legs_2',
          name: 'Dumbbell Romanian Deadlift (RDL)',
          sets: [
            { weight: 20, reps: 10 },
            { weight: 25, reps: 10 },
            { weight: 35, reps: 8 },
            { weight: 35, reps: 10 },
          ],
        },
        {
          id: 'legs_3',
          name: 'Bulgarian Split Squat',
          sets: [
            { weight: 10, reps: 10 },
            { weight: 15, reps: 10 },
            { weight: 15, reps: 10 },
          ],
        },
        {
          id: 'legs_4',
          name: 'Leg Extension',
          sets: [
            { weight: 23, reps: 15 },
            { weight: 32, reps: 12 },
            { weight: 41, reps: 12 },
          ],
        },
        {
          id: 'legs_5',
          name: 'Standing Cable Leg Curl',
          sets: [
            { weight: 27, reps: 16 },
            { weight: 36, reps: 15 },
            { weight: 45, reps: 12 },
          ],
        },
      ],
    },
  },
  {
    id: 'seed_20261215_1936_pull',
    session: {
      day: 'pull',
      timestamp: T_2026_12_15_PULL_LATE,
      durationSec: 15 * 60 + 47,
      totalVolume: 13484,
      completedSets: 20,
      newPRs: [
        { name: 'Wide-Grip Lat Pulldown', maxWeight: 95, prevMax: 90 },
        { name: 'Seated Cable Row', maxWeight: 90, prevMax: 70 },
        { name: 'Cable Face Pull', maxWeight: 70, prevMax: 40 },
      ],
      exercises: [
        {
          id: 'pull_1',
          name: 'Wide-Grip Lat Pulldown',
          sets: [
            { weight: 60, reps: 15 },
            { weight: 70, reps: 12 },
            { weight: 80, reps: 11 },
            { weight: 95, reps: 10 },
          ],
        },
        {
          id: 'pull_2',
          name: 'Chest-Supported Dumbbell Row',
          sets: [
            { weight: 10, reps: 10 },
            { weight: 12, reps: 12 },
            { weight: 10, reps: 10 },
          ],
        },
        {
          id: 'pull_3',
          name: 'Seated Cable Row',
          sets: [
            { weight: 50, reps: 11 },
            { weight: 65, reps: 13 },
            { weight: 75, reps: 13 },
            { weight: 90, reps: 12 },
          ],
        },
        {
          id: 'pull_5',
          name: 'Straight-Arm Cable Pulldown',
          sets: [
            { weight: 60, reps: 12 },
            { weight: 70, reps: 12 },
            { weight: 80, reps: 10 },
          ],
        },
        {
          id: 'pull_6',
          name: 'Cable Face Pull',
          sets: [
            { weight: 50, reps: 15 },
            { weight: 60, reps: 13 },
            { weight: 70, reps: 10 },
          ],
        },
        {
          id: 'pull_7',
          name: 'Cable Bicep Curl',
          sets: [
            { weight: 40, reps: 12 },
            { weight: 50, reps: 10 },
            { weight: 50, reps: 11 },
          ],
        },
      ],
    },
  },
  {
    id: 'seed_20261215_1755_pull',
    session: {
      day: 'pull',
      timestamp: T_2026_12_15_PULL_EARLY,
      durationSec: 1,
      totalVolume: 11305,
      completedSets: 19,
      newPRs: [
        { name: 'Wide-Grip Lat Pulldown', maxWeight: 90, prevMax: 80 },
        { name: 'Seated Cable Row', maxWeight: 70, prevMax: 60 },
        { name: 'Straight-Arm Cable Pulldown', maxWeight: 80, prevMax: 60 },
        { name: 'Cable Face Pull', maxWeight: 40, prevMax: 30 },
        { name: 'Cable Bicep Curl', maxWeight: 50, prevMax: 40 },
      ],
      exercises: [
        {
          id: 'pull_1',
          name: 'Wide-Grip Lat Pulldown',
          sets: [
            { weight: 50, reps: 13 },
            { weight: 70, reps: 10 },
            { weight: 80, reps: 10 },
            { weight: 90, reps: 9 },
          ],
        },
        {
          id: 'pull_2',
          name: 'Chest-Supported Dumbbell Row',
          sets: [
            { weight: 12.5, reps: 10 },
            { weight: 12.5, reps: 10 },
            { weight: 12.5, reps: 10 },
          ],
        },
        {
          id: 'pull_3',
          name: 'Seated Cable Row',
          sets: [
            { weight: 40, reps: 13 },
            { weight: 60, reps: 13 },
            { weight: 70, reps: 13 },
          ],
        },
        {
          id: 'pull_5',
          name: 'Straight-Arm Cable Pulldown',
          sets: [
            { weight: 60, reps: 12 },
            { weight: 70, reps: 12 },
            { weight: 80, reps: 10 },
          ],
        },
        {
          id: 'pull_6',
          name: 'Cable Face Pull',
          sets: [
            { weight: 30, reps: 15 },
            { weight: 40, reps: 12 },
            { weight: 40, reps: 13 },
          ],
        },
        {
          id: 'pull_7',
          name: 'Cable Bicep Curl',
          sets: [
            { weight: 40, reps: 15 },
            { weight: 50, reps: 12 },
            { weight: 50, reps: 15 },
          ],
        },
      ],
    },
  },
  {
    id: 'seed_20261208_push',
    session: {
      day: 'push',
      timestamp: T_2026_12_08_PUSH,
      durationSec: 10,
      totalVolume: 4766,
      completedSets: 22,
      newPRs: [
        { name: 'Incline Smith Machine Bench Press', maxWeight: 11.25, prevMax: 10 },
        { name: 'Mid-Height Cable Crossover', maxWeight: 20, prevMax: null },
      ],
      exercises: [
        {
          id: 'push_1',
          name: 'Incline Smith Machine Bench Press',
          sets: [
            { weight: 0, reps: 14 },
            { weight: 10, reps: 10 },
            { weight: 11.25, reps: 10 },
            { weight: 11.25, reps: 11 },
          ],
        },
        {
          id: 'push_2',
          name: 'Flat Smith Machine Bench Press',
          sets: [
            { weight: 7.5, reps: 10 },
            { weight: 10, reps: 11 },
            { weight: 12.5, reps: 10 },
          ],
        },
        {
          id: 'push_3',
          name: 'Low-to-High Cable Fly',
          sets: [
            { weight: 20, reps: 12 },
            { weight: 20, reps: 13 },
            { weight: 20, reps: 12 },
          ],
        },
        {
          id: 'push_4',
          name: 'High-to-Low Cable Fly',
          sets: [
            { weight: 20, reps: 15 },
            { weight: 30, reps: 14 },
            { weight: 30, reps: 13 },
          ],
        },
        {
          id: 'push_5',
          name: 'Mid-Height Cable Crossover',
          sets: [
            { weight: 20, reps: 12 },
            { weight: 20, reps: 15 },
            { weight: 20, reps: 16 },
          ],
        },
        {
          id: 'push_7',
          name: 'Cable Lateral Raise',
          sets: [
            { weight: 10, reps: 15 },
            { weight: 10, reps: 15 },
            { weight: 10, reps: 15 },
          ],
        },
        {
          id: 'push_8',
          name: 'Cable Triceps Pushdown',
          sets: [
            { weight: 30, reps: 10 },
            { weight: 30, reps: 12 },
            { weight: 30, reps: 10 },
          ],
        },
      ],
    },
  },
  {
    id: 'seed_20261202_push',
    session: {
      day: 'push',
      timestamp: T_2026_12_02_PUSH,
      durationSec: 30 * 60 + 21,
      totalVolume: 5970,
      completedSets: 22,
      newPRs: [
        { name: 'Incline Smith Machine Bench Press', maxWeight: 10, prevMax: null },
        { name: 'Flat Smith Machine Bench Press', maxWeight: 12.5, prevMax: null },
        { name: 'Low-to-High Cable Fly', maxWeight: 20, prevMax: null },
        { name: 'High-to-Low Cable Fly', maxWeight: 30, prevMax: null },
        { name: 'Pec Deck Machine Fly', maxWeight: 40, prevMax: null },
        { name: 'Cable Lateral Raise', maxWeight: 10, prevMax: null },
        { name: 'Cable Triceps Pushdown', maxWeight: 50, prevMax: null },
      ],
      exercises: [
        {
          id: 'push_1',
          name: 'Incline Smith Machine Bench Press',
          sets: [
            { weight: 0, reps: 12 },
            { weight: 5, reps: 12 },
            { weight: 10, reps: 10 },
            { weight: 10, reps: 12 },
          ],
        },
        {
          id: 'push_2',
          name: 'Flat Smith Machine Bench Press',
          sets: [
            { weight: 7.5, reps: 12 },
            { weight: 10, reps: 12 },
            { weight: 12.5, reps: 10 },
          ],
        },
        {
          id: 'push_3',
          name: 'Low-to-High Cable Fly',
          sets: [
            { weight: 20, reps: 12 },
            { weight: 20, reps: 12 },
            { weight: 20, reps: 12 },
          ],
        },
        {
          id: 'push_4',
          name: 'High-to-Low Cable Fly',
          sets: [
            { weight: 20, reps: 12 },
            { weight: 30, reps: 12 },
            { weight: 30, reps: 14 },
          ],
        },
        {
          id: 'push_6',
          name: 'Pec Deck Machine Fly',
          sets: [
            { weight: 30, reps: 16 },
            { weight: 35, reps: 15 },
            { weight: 40, reps: 15 },
          ],
        },
        {
          id: 'push_7',
          name: 'Cable Lateral Raise',
          sets: [
            { weight: 10, reps: 12 },
            { weight: 10, reps: 15 },
            { weight: 10, reps: 15 },
          ],
        },
        {
          id: 'push_8',
          name: 'Cable Triceps Pushdown',
          sets: [
            { weight: 30, reps: 13 },
            { weight: 40, reps: 15 },
            { weight: 50, reps: 12 },
          ],
        },
      ],
    },
  },
  {
    id: 'seed_20261130_pull',
    session: {
      day: 'pull',
      timestamp: T_2026_11_30_PULL,
      durationSec: 9 * 60 + 13,
      totalVolume: 10556,
      completedSets: 22,
      newPRs: [
        { name: 'Wide-Grip Lat Pulldown', maxWeight: 80, prevMax: null },
        { name: 'Chest-Supported Dumbbell Row', maxWeight: 12.5, prevMax: null },
        { name: 'Seated Cable Row', maxWeight: 60, prevMax: null },
        { name: 'Reverse-Grip Smith Machine Row', maxWeight: 3.75, prevMax: null },
        { name: 'Straight-Arm Cable Pulldown', maxWeight: 60, prevMax: null },
        { name: 'Cable Face Pull', maxWeight: 30, prevMax: null },
        { name: 'Cable Bicep Curl', maxWeight: 40, prevMax: null },
      ],
      exercises: [
        {
          id: 'pull_1',
          name: 'Wide-Grip Lat Pulldown',
          sets: [
            { weight: 50, reps: 12 },
            { weight: 60, reps: 10 },
            { weight: 70, reps: 10 },
            { weight: 80, reps: 10 },
          ],
        },
        {
          id: 'pull_2',
          name: 'Chest-Supported Dumbbell Row',
          sets: [
            { weight: 10, reps: 12 },
            { weight: 10, reps: 12 },
            { weight: 12.5, reps: 10 },
          ],
        },
        {
          id: 'pull_3',
          name: 'Seated Cable Row',
          sets: [
            { weight: 40, reps: 12 },
            { weight: 50, reps: 15 },
            { weight: 60, reps: 15 },
          ],
        },
        {
          id: 'pull_4',
          name: 'Reverse-Grip Smith Machine Row',
          sets: [
            { weight: 2.5, reps: 12 },
            { weight: 2.5, reps: 13 },
            { weight: 3.75, reps: 13 },
          ],
        },
        {
          id: 'pull_5',
          name: 'Straight-Arm Cable Pulldown',
          sets: [
            { weight: 50, reps: 12 },
            { weight: 60, reps: 15 },
            { weight: 50, reps: 15 },
          ],
        },
        {
          id: 'pull_6',
          name: 'Cable Face Pull',
          sets: [
            { weight: 30, reps: 15 },
            { weight: 30, reps: 15 },
            { weight: 30, reps: 15 },
          ],
        },
        {
          id: 'pull_7',
          name: 'Cable Bicep Curl',
          sets: [
            { weight: 30, reps: 15 },
            { weight: 40, reps: 15 },
            { weight: 40, reps: 15 },
          ],
        },
      ],
    },
  },
];

export const SEED_PREVIOUS_LOGS: PreviousLogs = {
  // Latest Push (18 ธ.ค. 69)
  push_1: [
    { weight: 2.5, reps: 13 },
    { weight: 7.5, reps: 10 },
    { weight: 8.75, reps: 10 },
  ],
  push_2: [
    { weight: 2.5, reps: 10 },
    { weight: 7.5, reps: 10 },
    { weight: 8.25, reps: 10 },
  ],
  push_3: [
    { weight: 20, reps: 14 },
    { weight: 30, reps: 12 },
    { weight: 30, reps: 12 },
  ],
  push_4: [
    { weight: 30, reps: 12 },
    { weight: 30, reps: 13 },
    { weight: 40, reps: 8 },
    { weight: 30, reps: 10 },
  ],
  push_5: [
    { weight: 20, reps: 15 },
    { weight: 30, reps: 12 },
  ],
  push_7: [
    { weight: 10, reps: 15 },
    { weight: 20, reps: 10 },
    { weight: 20, reps: 9 },
  ],
  push_8: [
    { weight: 30, reps: 10 },
    { weight: 40, reps: 10 },
    { weight: 50, reps: 16 },
  ],
  // Latest Legs (17 ธ.ค. 69)
  legs_1: [
    { weight: 15, reps: 15 },
    { weight: 25, reps: 14 },
    { weight: 30, reps: 13 },
    { weight: 35, reps: 13 },
  ],
  legs_2: [
    { weight: 20, reps: 10 },
    { weight: 25, reps: 10 },
    { weight: 35, reps: 8 },
    { weight: 35, reps: 10 },
  ],
  legs_3: [
    { weight: 10, reps: 10 },
    { weight: 15, reps: 10 },
    { weight: 15, reps: 10 },
  ],
  legs_4: [
    { weight: 23, reps: 15 },
    { weight: 32, reps: 12 },
    { weight: 41, reps: 12 },
  ],
  legs_5: [
    { weight: 27, reps: 16 },
    { weight: 36, reps: 15 },
    { weight: 45, reps: 12 },
  ],
  // Latest Pull with full sets (15 ธ.ค. 69 19:36 + pull_4 from 30 พ.ย. 69)
  pull_1: [
    { weight: 60, reps: 15 },
    { weight: 70, reps: 12 },
    { weight: 80, reps: 11 },
    { weight: 95, reps: 10 },
  ],
  pull_2: [
    { weight: 10, reps: 10 },
    { weight: 12, reps: 12 },
    { weight: 10, reps: 10 },
  ],
  pull_3: [
    { weight: 50, reps: 11 },
    { weight: 65, reps: 13 },
    { weight: 75, reps: 13 },
    { weight: 90, reps: 12 },
  ],
  pull_4: [
    { weight: 2.5, reps: 12 },
    { weight: 2.5, reps: 13 },
    { weight: 3.75, reps: 13 },
  ],
  pull_5: [
    { weight: 60, reps: 12 },
    { weight: 70, reps: 12 },
    { weight: 80, reps: 10 },
  ],
  pull_6: [
    { weight: 50, reps: 15 },
    { weight: 60, reps: 13 },
    { weight: 70, reps: 10 },
  ],
  pull_7: [
    { weight: 40, reps: 12 },
    { weight: 50, reps: 10 },
    { weight: 50, reps: 11 },
  ],
  // Pec Deck from 2 ธ.ค. 69
  push_6: [
    { weight: 30, reps: 16 },
    { weight: 35, reps: 15 },
    { weight: 40, reps: 15 },
  ],
};

const epley = (w: number, r: number): number => Math.round(w * (1 + r / 30) * 10) / 10;

export const SEED_PERSONAL_RECORDS: SeedPersonalRecord[] = [
  // PUSH (8 exercises)
  {
    exerciseId: 'push_1',
    name: 'Incline Smith Machine Bench Press',
    day: 'push',
    maxWeight: 11.25,
    repsAtMax: 11,
    est1RM: epley(11.25, 11),
    date: T_2026_12_08_PUSH,
  },
  {
    exerciseId: 'push_2',
    name: 'Flat Smith Machine Bench Press',
    day: 'push',
    maxWeight: 12.5,
    repsAtMax: 10,
    est1RM: epley(12.5, 10),
    date: T_2026_12_08_PUSH,
  },
  {
    exerciseId: 'push_3',
    name: 'Low-to-High Cable Fly',
    day: 'push',
    maxWeight: 30,
    repsAtMax: 12,
    est1RM: epley(30, 12),
    date: T_2026_12_18_PUSH,
  },
  {
    exerciseId: 'push_4',
    name: 'High-to-Low Cable Fly',
    day: 'push',
    maxWeight: 40,
    repsAtMax: 8,
    est1RM: epley(40, 8),
    date: T_2026_12_18_PUSH,
  },
  {
    exerciseId: 'push_5',
    name: 'Mid-Height Cable Crossover',
    day: 'push',
    maxWeight: 30,
    repsAtMax: 12,
    est1RM: epley(30, 12),
    date: T_2026_12_18_PUSH,
  },
  {
    exerciseId: 'push_6',
    name: 'Pec Deck Machine Fly',
    day: 'push',
    maxWeight: 40,
    repsAtMax: 15,
    est1RM: epley(40, 15),
    date: T_2026_12_02_PUSH,
  },
  {
    exerciseId: 'push_7',
    name: 'Cable Lateral Raise',
    day: 'push',
    maxWeight: 20,
    repsAtMax: 10,
    est1RM: epley(20, 10),
    date: T_2026_12_18_PUSH,
  },
  {
    exerciseId: 'push_8',
    name: 'Cable Triceps Pushdown',
    day: 'push',
    maxWeight: 50,
    repsAtMax: 16,
    est1RM: epley(50, 16),
    date: T_2026_12_18_PUSH,
  },
  // PULL (7 exercises)
  {
    exerciseId: 'pull_1',
    name: 'Wide-Grip Lat Pulldown',
    day: 'pull',
    maxWeight: 95,
    repsAtMax: 10,
    est1RM: epley(95, 10),
    date: T_2026_12_15_PULL_LATE,
  },
  {
    exerciseId: 'pull_2',
    name: 'Chest-Supported Dumbbell Row',
    day: 'pull',
    maxWeight: 12.5,
    repsAtMax: 10,
    est1RM: epley(12.5, 10),
    date: T_2026_12_15_PULL_EARLY,
  },
  {
    exerciseId: 'pull_3',
    name: 'Seated Cable Row',
    day: 'pull',
    maxWeight: 90,
    repsAtMax: 12,
    est1RM: epley(90, 12),
    date: T_2026_12_15_PULL_LATE,
  },
  {
    exerciseId: 'pull_4',
    name: 'Reverse-Grip Smith Machine Row',
    day: 'pull',
    maxWeight: 3.75,
    repsAtMax: 13,
    est1RM: epley(3.75, 13),
    date: T_2026_11_30_PULL,
  },
  {
    exerciseId: 'pull_5',
    name: 'Straight-Arm Cable Pulldown',
    day: 'pull',
    maxWeight: 80,
    repsAtMax: 10,
    est1RM: epley(80, 10),
    date: T_2026_12_15_PULL_EARLY,
  },
  {
    exerciseId: 'pull_6',
    name: 'Cable Face Pull',
    day: 'pull',
    maxWeight: 70,
    repsAtMax: 10,
    est1RM: epley(70, 10),
    date: T_2026_12_15_PULL_LATE,
  },
  {
    exerciseId: 'pull_7',
    name: 'Cable Bicep Curl',
    day: 'pull',
    maxWeight: 50,
    repsAtMax: 15,
    est1RM: epley(50, 15),
    date: T_2026_12_15_PULL_EARLY,
  },
  // LEGS (5 exercises)
  {
    exerciseId: 'legs_1',
    name: 'Dumbbell Goblet Squat (หนุนส้นเท้า)',
    day: 'legs',
    maxWeight: 35,
    repsAtMax: 13,
    est1RM: epley(35, 13),
    date: T_2026_12_17_LEGS,
  },
  {
    exerciseId: 'legs_2',
    name: 'Dumbbell Romanian Deadlift (RDL)',
    day: 'legs',
    maxWeight: 35,
    repsAtMax: 10,
    est1RM: epley(35, 10),
    date: T_2026_12_17_LEGS,
  },
  {
    exerciseId: 'legs_3',
    name: 'Bulgarian Split Squat',
    day: 'legs',
    maxWeight: 15,
    repsAtMax: 10,
    est1RM: epley(15, 10),
    date: T_2026_12_17_LEGS,
  },
  {
    exerciseId: 'legs_4',
    name: 'Leg Extension',
    day: 'legs',
    maxWeight: 41,
    repsAtMax: 12,
    est1RM: epley(41, 12),
    date: T_2026_12_17_LEGS,
  },
  {
    exerciseId: 'legs_5',
    name: 'Standing Cable Leg Curl',
    day: 'legs',
    maxWeight: 45,
    repsAtMax: 12,
    est1RM: epley(45, 12),
    date: T_2026_12_17_LEGS,
  },
];
