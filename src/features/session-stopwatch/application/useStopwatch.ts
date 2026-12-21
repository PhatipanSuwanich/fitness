import { useCallback, useEffect, useRef, useState } from 'react';
import { ensureAudioCtx } from '@/shared';
import {
  autoStartStopwatchClock,
  createStopwatchClock,
  getStopwatchElapsedSec,
  resetStopwatchClock,
  toggleStopwatchClock,
  type StopwatchClockState,
} from '../domain/stopwatchClock';

export function useStopwatch() {
  const clockRef = useRef<StopwatchClockState>(createStopwatchClock());
  const [running, setRunning] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);

  useEffect(() => {
    if (!running) return;

    const syncFromWallClock = () => {
      const nextSec = getStopwatchElapsedSec(clockRef.current, Date.now());
      setElapsedSec((prev) => (prev === nextSec ? prev : nextSec));
    };

    syncFromWallClock();
    const id = setInterval(syncFromWallClock, 250);
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        syncFromWallClock();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [running]);

  const toggleStopwatch = useCallback(() => {
    const now = Date.now();
    const next = toggleStopwatchClock(clockRef.current, now);
    clockRef.current = next;
    if (next.running) {
      ensureAudioCtx();
    }
    setRunning(next.running);
    setElapsedSec(getStopwatchElapsedSec(next, now));
  }, []);

  const autoStartIfIdle = useCallback(() => {
    const now = Date.now();
    const next = autoStartStopwatchClock(clockRef.current, now);
    if (next === clockRef.current) return;
    clockRef.current = next;
    ensureAudioCtx();
    setRunning(next.running);
    setElapsedSec(getStopwatchElapsedSec(next, now));
  }, []);

  const resetStopwatch = useCallback(() => {
    const next = resetStopwatchClock();
    clockRef.current = next;
    setRunning(false);
    setElapsedSec(0);
  }, []);

  const isPaceAlertVisible = elapsedSec >= 45 * 60;

  return {
    running,
    elapsedSec,
    isPaceAlertVisible,
    toggleStopwatch,
    autoStartIfIdle,
    resetStopwatch,
  };
}
