import { useCallback, useEffect, useRef, useState } from 'react';
import { ensureAudioCtx, playBeep, playRestCompleteChime } from '@/shared';
import { getCompletionAlert, getCountdownAlert } from '../domain/restAlerts';

function triggerVibrate(pattern: number | number[] | null): void {
  if (pattern === null || typeof navigator === 'undefined') return;
  try {
    navigator.vibrate?.(pattern);
  } catch {
    // ignore unsupported vibration APIs
  }
}

export interface RestTimerState {
  active: boolean;
  paused: boolean;
  minimized: boolean;
  totalSec: number;
  remainingSec: number;
  exerciseName: string;
  soundEnabled: boolean;
  notificationPermission: NotificationPermission | 'unsupported';
}

function getInitialNotificationPermission(): NotificationPermission | 'unsupported' {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

function notifyRestFinished(exerciseName: string): void {
  if (typeof document === 'undefined' || !document.hidden) return;
  if (typeof window === 'undefined' || !('Notification' in window)) return;
  if (Notification.permission !== 'granted') return;
  try {
    new Notification('หมดเวลาพักแล้ว!', {
      body: `ลุยเซตต่อไปได้เลย: ${exerciseName || 'พักระหว่างเซต'}`,
      tag: 'ppl-rest-timer',
    });
  } catch {
    // Ignore notification restrictions on unsupported mobile browsers
  }
}

export function useRestTimer() {
  const [state, setState] = useState<RestTimerState>({
    active: false,
    paused: false,
    minimized: false,
    totalSec: 90,
    remainingSec: 90,
    exerciseName: '',
    soundEnabled: true,
    notificationPermission: getInitialNotificationPermission(),
  });

  const endsAtMsRef = useRef<number | null>(null);
  const lastBeepSecRef = useRef<number | null>(null);
  const completedRef = useRef(false);
  const soundEnabledRef = useRef(true);
  const exerciseNameRef = useRef('');
  const stateRef = useRef(state);

  soundEnabledRef.current = state.soundEnabled;
  exerciseNameRef.current = state.exerciseName;
  stateRef.current = state;

  useEffect(() => {
    if (!state.active || state.paused) return;

    const syncFromWallClock = () => {
      const endsAt = endsAtMsRef.current;
      if (endsAt === null) return;

      const nextRemaining = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));

      if (nextRemaining > 0 && nextRemaining <= 5 && lastBeepSecRef.current !== nextRemaining) {
        lastBeepSecRef.current = nextRemaining;
        const alert = getCountdownAlert(nextRemaining, soundEnabledRef.current);
        if (alert.sound === 'countdown') {
          playBeep(660, 0.08, 0.18, 'sine', true);
        }
        triggerVibrate(alert.vibratePattern);
      }

      if (nextRemaining <= 0 && !completedRef.current) {
        completedRef.current = true;
        endsAtMsRef.current = null;
        const alert = getCompletionAlert(soundEnabledRef.current);
        if (alert.sound === 'complete') {
          playRestCompleteChime(true);
        }
        triggerVibrate(alert.vibratePattern);
        notifyRestFinished(exerciseNameRef.current);
        setState((prev) => ({
          ...prev,
          active: false,
          remainingSec: 0,
          minimized: false,
        }));
        return;
      }

      setState((prev) =>
        prev.remainingSec === nextRemaining ? prev : { ...prev, remainingSec: nextRemaining },
      );
    };

    const intervalId = setInterval(syncFromWallClock, 250);
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        syncFromWallClock();
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      clearInterval(intervalId);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [state.active, state.paused]);

  const startRestTimer = useCallback((seconds: number, exerciseName = 'พักระหว่างเซต') => {
    ensureAudioCtx();
    const total = Math.max(10, seconds);
    endsAtMsRef.current = Date.now() + total * 1000;
    lastBeepSecRef.current = null;
    completedRef.current = false;
    exerciseNameRef.current = exerciseName;

    setState((prev) => ({
      ...prev,
      active: true,
      paused: false,
      minimized: false,
      totalSec: total,
      remainingSec: total,
      exerciseName,
    }));
  }, []);

  const adjustRestTimer = useCallback((delta: number) => {
    const prev = stateRef.current;

    if (!prev.active && prev.remainingSec === 0) {
      if (delta <= 0) return;
      const nextRem = Math.max(5, delta);
      endsAtMsRef.current = Date.now() + nextRem * 1000;
      lastBeepSecRef.current = null;
      completedRef.current = false;
      setState((curr) => ({
        ...curr,
        active: true,
        paused: false,
        minimized: false,
        remainingSec: nextRem,
        totalSec: Math.max(curr.totalSec, nextRem),
      }));
      return;
    }

    const baseRem =
      prev.active && !prev.paused && endsAtMsRef.current !== null
        ? Math.max(0, Math.ceil((endsAtMsRef.current - Date.now()) / 1000))
        : prev.remainingSec;
    const nextRem = Math.max(5, baseRem + delta);

    if (prev.active && !prev.paused) {
      endsAtMsRef.current = Date.now() + nextRem * 1000;
      lastBeepSecRef.current = null;
      completedRef.current = false;
    }

    setState((curr) => ({
      ...curr,
      remainingSec: nextRem,
      totalSec: nextRem > curr.totalSec ? nextRem : curr.totalSec,
    }));
  }, []);

  const toggleRestPause = useCallback(() => {
    const prev = stateRef.current;
    if (!prev.active) return;
    const willPause = !prev.paused;

    if (willPause) {
      const frozenRem =
        endsAtMsRef.current !== null
          ? Math.max(1, Math.ceil((endsAtMsRef.current - Date.now()) / 1000))
          : prev.remainingSec;
      endsAtMsRef.current = null;
      setState((curr) => ({ ...curr, paused: true, remainingSec: frozenRem }));
      return;
    }

    endsAtMsRef.current = Date.now() + prev.remainingSec * 1000;
    lastBeepSecRef.current = null;
    completedRef.current = false;
    setState((curr) => ({ ...curr, paused: false }));
  }, []);

  const minimizeRestTimer = useCallback(() => {
    setState((prev) => ({ ...prev, minimized: true }));
  }, []);

  const openRestTimerQuick = useCallback(() => {
    ensureAudioCtx();
    const prev = stateRef.current;
    if (prev.active || prev.remainingSec === 0) {
      setState((curr) => ({ ...curr, minimized: false }));
      return;
    }
    const total = 60;
    endsAtMsRef.current = Date.now() + total * 1000;
    lastBeepSecRef.current = null;
    completedRef.current = false;
    exerciseNameRef.current = 'พักระหว่างเซตทั่วไป';
    setState((curr) => ({
      ...curr,
      active: true,
      paused: false,
      minimized: false,
      totalSec: total,
      remainingSec: total,
      exerciseName: 'พักระหว่างเซตทั่วไป',
    }));
  }, []);

  const skipRestTimer = useCallback(() => {
    endsAtMsRef.current = null;
    lastBeepSecRef.current = null;
    completedRef.current = false;
    setState((prev) => ({
      ...prev,
      active: false,
      paused: false,
      minimized: false,
      remainingSec: prev.totalSec,
    }));
  }, []);

  const toggleSound = useCallback(() => {
    const prev = stateRef.current;
    const next = !prev.soundEnabled;
    soundEnabledRef.current = next;
    if (next) {
      playBeep(880, 0.08, 0.15, 'sine', true);
    } else {
      triggerVibrate(40);
    }
    setState((curr) => ({ ...curr, soundEnabled: next }));
  }, []);

  const requestNotificationPermission = useCallback(async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    try {
      const result = await Notification.requestPermission();
      setState((prev) => ({ ...prev, notificationPermission: result }));
    } catch {
      // ignore
    }
  }, []);

  const isOverlayOpen = (state.active || state.remainingSec === 0) && !state.minimized;

  return {
    restTimer: state,
    isOverlayOpen,
    startRestTimer,
    adjustRestTimer,
    toggleRestPause,
    minimizeRestTimer,
    openRestTimerQuick,
    skipRestTimer,
    toggleSound,
    requestNotificationPermission,
  };
}
