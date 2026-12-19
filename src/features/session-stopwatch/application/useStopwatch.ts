import { useCallback, useEffect, useState } from 'react';
import { ensureAudioCtx } from '@/shared';

export function useStopwatch() {
  const [running, setRunning] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  const toggleStopwatch = useCallback(() => {
    ensureAudioCtx();
    setRunning((prev) => !prev);
  }, []);

  const autoStartIfIdle = useCallback(() => {
    setRunning((prevRunning) => {
      if (prevRunning) return prevRunning;
      if (elapsedSec === 0) {
        ensureAudioCtx();
        return true;
      }
      return prevRunning;
    });
  }, [elapsedSec]);

  const resetStopwatch = useCallback(() => {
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
