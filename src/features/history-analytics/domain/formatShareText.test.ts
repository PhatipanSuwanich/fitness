import { describe, expect, it } from 'vitest';
import {
  SEED_PERSONAL_RECORDS,
  SEED_WORKOUT_SESSIONS,
  type WorkoutSession,
} from '@/entities/workout';
import type { PersonalRecordMap } from '@/entities/personal-record';
import {
  formatHistorySummaryForShare,
  formatSingleSessionForShare,
} from './formatShareText';

describe('formatShareText & SEED_WORKOUT_SESSIONS', () => {
  it('contains all 7 exact historical seed sessions with valid timestamps and volumes', () => {
    expect(SEED_WORKOUT_SESSIONS).toHaveLength(7);
    const ids = new Set(SEED_WORKOUT_SESSIONS.map((s) => s.id));
    expect(ids.size).toBe(7);

    for (const item of SEED_WORKOUT_SESSIONS) {
      expect(item.session.timestamp).toBeGreaterThan(0);
      expect(item.session.totalVolume).toBeGreaterThan(0);
      expect(item.session.completedSets).toBeGreaterThan(0);
    }

    expect(SEED_PERSONAL_RECORDS).toHaveLength(20);
  });

  it('formats a single session cleanly for sharing', () => {
    const sample: WorkoutSession = {
      docId: SEED_WORKOUT_SESSIONS[0].id,
      ...SEED_WORKOUT_SESSIONS[0].session,
    };

    const text = formatSingleSessionForShare(sample);
    expect(text).toContain('PUSH DAY');
    expect(text).toContain('5,438 kg');
    expect(text).toContain('21 เซต');
    expect(text).toContain('Low-to-High Cable Fly (30kg)');
    expect(text).toContain('Incline Smith Machine Bench Press: 2.5kg×13, 7.5kg×10, 8.75kg×10');
  });

  it('formats filtered history summary with PRs for friends or AI', () => {
    const sessions: WorkoutSession[] = SEED_WORKOUT_SESSIONS.map((item) => ({
      docId: item.id,
      ...item.session,
    })).filter((s) => s.day === 'legs');

    const prMap: PersonalRecordMap = {};
    SEED_PERSONAL_RECORDS.forEach((pr) => {
      prMap[pr.exerciseId] = pr;
    });

    const text = formatHistorySummaryForShare(sessions, prMap, 'legs');
    expect(text).toContain('สรุปประวัติการซ้อม (LEGS)');
    expect(text).toContain('จำนวนเซสชัน: 1 เซสชัน');
    expect(text).toContain('Dumbbell Goblet Squat');
    expect(text).not.toContain('Wide-Grip Lat Pulldown');
  });
});
