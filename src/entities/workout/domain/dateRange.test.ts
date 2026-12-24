import { describe, expect, it } from 'vitest';
import {
  getCurrentMonthSelection,
  getMonthRange,
  isFutureMonthSelection,
  isSameMonthSelection,
  shiftMonthSelection,
} from './dateRange';

describe('dateRange', () => {
  it('computes half-open [start, end) range for a calendar month', () => {
    const range = getMonthRange({ year: 2026, monthIndex: 11 }); // Dec 2026
    expect(range.startTimestamp).toBe(new Date(2026, 11, 1, 0, 0, 0, 0).getTime());
    expect(range.endTimestamp).toBe(new Date(2027, 0, 1, 0, 0, 0, 0).getTime());
    expect(range.endTimestamp).toBeGreaterThan(range.startTimestamp);
  });

  it('shifts months cleanly across year boundaries', () => {
    expect(shiftMonthSelection({ year: 2026, monthIndex: 0 }, -1)).toEqual({
      year: 2025,
      monthIndex: 11,
    });
    expect(shiftMonthSelection({ year: 2026, monthIndex: 11 }, 1)).toEqual({
      year: 2027,
      monthIndex: 0,
    });
  });

  it('detects current and future months accurately', () => {
    const now = new Date(2026, 5, 15).getTime(); // June 2026
    const current = getCurrentMonthSelection(now);
    expect(isSameMonthSelection(current, { year: 2026, monthIndex: 5 })).toBe(true);
    expect(isFutureMonthSelection({ year: 2026, monthIndex: 5 }, now)).toBe(false);
    expect(isFutureMonthSelection({ year: 2026, monthIndex: 6 }, now)).toBe(true);
    expect(isFutureMonthSelection({ year: 2027, monthIndex: 0 }, now)).toBe(true);
    expect(isFutureMonthSelection({ year: 2025, monthIndex: 11 }, now)).toBe(false);
  });
});
