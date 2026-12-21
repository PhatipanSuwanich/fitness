export interface StopwatchClockState {
  running: boolean;
  accumulatedMs: number;
  startedAtMs: number | null;
}

export function createStopwatchClock(): StopwatchClockState {
  return {
    running: false,
    accumulatedMs: 0,
    startedAtMs: null,
  };
}

export function startStopwatchClock(
  clock: StopwatchClockState,
  nowMs: number,
): StopwatchClockState {
  if (clock.running) return clock;
  return {
    running: true,
    accumulatedMs: clock.accumulatedMs,
    startedAtMs: nowMs,
  };
}

export function pauseStopwatchClock(
  clock: StopwatchClockState,
  nowMs: number,
): StopwatchClockState {
  if (!clock.running) return clock;
  const deltaMs = clock.startedAtMs !== null ? Math.max(0, nowMs - clock.startedAtMs) : 0;
  return {
    running: false,
    accumulatedMs: clock.accumulatedMs + deltaMs,
    startedAtMs: null,
  };
}

export function toggleStopwatchClock(
  clock: StopwatchClockState,
  nowMs: number,
): StopwatchClockState {
  return clock.running ? pauseStopwatchClock(clock, nowMs) : startStopwatchClock(clock, nowMs);
}

export function autoStartStopwatchClock(
  clock: StopwatchClockState,
  nowMs: number,
): StopwatchClockState {
  if (clock.running || clock.accumulatedMs > 0) return clock;
  return startStopwatchClock(clock, nowMs);
}

export function resetStopwatchClock(): StopwatchClockState {
  return createStopwatchClock();
}

export function getStopwatchElapsedSec(clock: StopwatchClockState, nowMs: number): number {
  const runningMs =
    clock.running && clock.startedAtMs !== null ? Math.max(0, nowMs - clock.startedAtMs) : 0;
  return Math.floor((clock.accumulatedMs + runningMs) / 1000);
}
