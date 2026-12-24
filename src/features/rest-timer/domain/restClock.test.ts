import { describe, expect, it } from 'vitest';
import { computeRestClockSnapshot } from './restClock';

describe('computeRestClockSnapshot', () => {
  it('computes remaining seconds using ceil while still before deadline', () => {
    const endsAt = 10_000;
    expect(computeRestClockSnapshot(endsAt, 5_000)).toEqual({
      remainingSec: 5,
      overtimeSec: 0,
      isCompleted: false,
    });
    expect(computeRestClockSnapshot(endsAt, 9_001)).toEqual({
      remainingSec: 1,
      overtimeSec: 0,
      isCompleted: false,
    });
  });

  it('marks completed with 0 overtime at exact deadline', () => {
    expect(computeRestClockSnapshot(10_000, 10_000)).toEqual({
      remainingSec: 0,
      overtimeSec: 0,
      isCompleted: true,
    });
  });

  it('computes overtime seconds using floor after deadline passes', () => {
    const endsAt = 10_000;
    expect(computeRestClockSnapshot(endsAt, 10_999)).toEqual({
      remainingSec: 0,
      overtimeSec: 0,
      isCompleted: true,
    });
    expect(computeRestClockSnapshot(endsAt, 11_000)).toEqual({
      remainingSec: 0,
      overtimeSec: 1,
      isCompleted: true,
    });
    expect(computeRestClockSnapshot(endsAt, 75_400)).toEqual({
      remainingSec: 0,
      overtimeSec: 65,
      isCompleted: true,
    });
  });
});
