import { describe, expect, it } from 'vitest';
import type { ActiveLogs } from '@/entities/workout';
import { toggleSetDoneInLogs } from './activeLogMutations';

function makeLogs(): ActiveLogs {
  return {
    push: {
      bench: [
        { weight: 60, reps: 10, done: false },
        { weight: 60, reps: 10, done: true },
      ],
    },
    pull: {},
    legs: {},
  };
}

describe('toggleSetDoneInLogs', () => {
  it('toggles false to true immutably and reports becameDone=true', () => {
    const input = makeLogs();
    const result = toggleSetDoneInLogs(input, 'push', 'bench', 0);

    expect(result).not.toBeNull();
    expect(result?.becameDone).toBe(true);
    expect(result?.nextActiveLogs.push.bench[0].done).toBe(true);
    expect(result?.nextActiveLogs.push.bench[1].done).toBe(true);
    // Original input must remain untouched
    expect(input.push.bench[0].done).toBe(false);
  });

  it('toggles true to false and reports becameDone=false', () => {
    const input = makeLogs();
    const result = toggleSetDoneInLogs(input, 'push', 'bench', 1);

    expect(result).not.toBeNull();
    expect(result?.becameDone).toBe(false);
    expect(result?.nextActiveLogs.push.bench[1].done).toBe(false);
    expect(input.push.bench[1].done).toBe(true);
  });

  it('returns null for missing exercise or out-of-bounds index', () => {
    const input = makeLogs();

    expect(toggleSetDoneInLogs(input, 'push', 'unknown', 0)).toBeNull();
    expect(toggleSetDoneInLogs(input, 'push', 'bench', 5)).toBeNull();
    expect(toggleSetDoneInLogs(input, 'pull', 'bench', 0)).toBeNull();
  });
});
