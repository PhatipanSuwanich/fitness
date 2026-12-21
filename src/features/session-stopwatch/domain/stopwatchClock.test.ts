import { describe, expect, it } from 'vitest';
import {
  autoStartStopwatchClock,
  createStopwatchClock,
  getStopwatchElapsedSec,
  pauseStopwatchClock,
  resetStopwatchClock,
  startStopwatchClock,
  toggleStopwatchClock,
} from './stopwatchClock';

describe('stopwatchClock', () => {
  it('starts idle at 0 seconds', () => {
    const clock = createStopwatchClock();
    expect(clock.running).toBe(false);
    expect(getStopwatchElapsedSec(clock, 1000)).toBe(0);
  });

  it('auto-starts immediately when idle at 0', () => {
    const idle = createStopwatchClock();
    const started = autoStartStopwatchClock(idle, 10_000);

    expect(started.running).toBe(true);
    expect(started.startedAtMs).toBe(10_000);
    expect(getStopwatchElapsedSec(started, 15_400)).toBe(5);
  });

  it('is a no-op when already running or manually paused mid-session', () => {
    const running = startStopwatchClock(createStopwatchClock(), 1_000);
    expect(autoStartStopwatchClock(running, 5_000)).toBe(running);

    const pausedMidSession = pauseStopwatchClock(running, 11_000);
    expect(pausedMidSession.running).toBe(false);
    expect(pausedMidSession.accumulatedMs).toBe(10_000);
    expect(autoStartStopwatchClock(pausedMidSession, 20_000)).toBe(pausedMidSession);
  });

  it('reflects true wall-clock elapsed time after background jump', () => {
    const started = startStopwatchClock(createStopwatchClock(), 1_000);
    // Simulate mobile browser backgrounding for 90 seconds
    expect(getStopwatchElapsedSec(started, 91_000)).toBe(90);
  });

  it('accumulates accurately across pause/resume and resets to 0', () => {
    let clock = createStopwatchClock();
    clock = toggleStopwatchClock(clock, 1_000);
    clock = toggleStopwatchClock(clock, 13_500); // 12.5s elapsed
    expect(getStopwatchElapsedSec(clock, 50_000)).toBe(12);

    clock = toggleStopwatchClock(clock, 50_000);
    expect(getStopwatchElapsedSec(clock, 57_600)).toBe(20);

    const reset = resetStopwatchClock();
    expect(reset.running).toBe(false);
    expect(getStopwatchElapsedSec(reset, 60_000)).toBe(0);
  });
});
