export interface RestClockSnapshot {
  remainingSec: number;
  overtimeSec: number;
  isCompleted: boolean;
}

export function computeRestClockSnapshot(endsAtMs: number, nowMs: number): RestClockSnapshot {
  const diffMs = endsAtMs - nowMs;

  if (diffMs > 0) {
    return {
      remainingSec: Math.ceil(diffMs / 1000),
      overtimeSec: 0,
      isCompleted: false,
    };
  }

  return {
    remainingSec: 0,
    overtimeSec: Math.floor((nowMs - endsAtMs) / 1000),
    isCompleted: true,
  };
}
