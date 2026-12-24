import { useCallback, useEffect, useRef, useState } from 'react';
import {
  cancelBackgroundRestNotification,
  ensureAudioCtx,
  formatDuration,
  playBeep,
  playRestCompleteChime,
  scheduleBackgroundRestNotification,
  showRestNotification,
  showToast,
  subscribeRestNotificationConfirm,
} from '@/shared';
import { getCompletionAlert, getCountdownAlert } from '../domain/restAlerts';
import { computeRestClockSnapshot } from '../domain/restClock';

function triggerVibrate(pattern: number | number[] | null): void {
  if (pattern === null || typeof navigator === 'undefined') return;
  try {
    navigator.vibrate?.(pattern);
  } catch {
    // ignore unsupported vibration APIs
  }
}

function isAppBackgrounded(): boolean {
  if (typeof document === 'undefined') return false;
  if (document.hidden) return true;
  return typeof document.hasFocus === 'function' ? !document.hasFocus() : false;
}

export interface RestTimerState {
  active: boolean;
  isCompleted: boolean;
  paused: boolean;
  minimized: boolean;
  totalSec: number;
  remainingSec: number;
  overtimeSec: number;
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

export function useRestTimer() {
  const [state, setState] = useState<RestTimerState>({
    active: false,
    isCompleted: false,
    paused: false,
    minimized: false,
    totalSec: 90,
    remainingSec: 90,
    overtimeSec: 0,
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

  const confirmRestComplete = useCallback(() => {
    const prev = stateRef.current;
    const overtime = prev.overtimeSec;
    endsAtMsRef.current = null;
    lastBeepSecRef.current = null;
    completedRef.current = false;
    void cancelBackgroundRestNotification();

    setState((curr) => ({
      ...curr,
      active: false,
      isCompleted: false,
      paused: false,
      minimized: false,
      remainingSec: curr.totalSec,
      overtimeSec: 0,
    }));

    if (prev.isCompleted) {
      if (overtime > 0) {
        showToast(`ยืนยันแล้ว! พักเกินเวลาไป +${formatDuration(overtime)}`);
      } else {
        showToast('ยืนยันแล้ว! ลุยเซตต่อไปได้เลย');
      }
    }
  }, []);

  useEffect(() => {
    return subscribeRestNotificationConfirm(() => {
      confirmRestComplete();
    });
  }, [confirmRestComplete]);

  const isRunningClock = (state.active && !state.paused) || state.isCompleted;

  useEffect(() => {
    if (!isRunningClock) return;

    const syncFromWallClock = () => {
      const endsAt = endsAtMsRef.current;
      if (endsAt === null) return;

      const snapshot = computeRestClockSnapshot(endsAt, Date.now());
      const backgrounded = isAppBackgrounded();

      if (!snapshot.isCompleted) {
        if (
          !backgrounded &&
          snapshot.remainingSec > 0 &&
          snapshot.remainingSec <= 5 &&
          lastBeepSecRef.current !== snapshot.remainingSec
        ) {
          lastBeepSecRef.current = snapshot.remainingSec;
          const alert = getCountdownAlert(snapshot.remainingSec, soundEnabledRef.current);
          if (alert.sound === 'countdown') {
            playBeep(660, 0.08, 0.16, 'sine', true);
          }
          triggerVibrate(alert.vibratePattern);
        }

        setState((prev) =>
          prev.remainingSec === snapshot.remainingSec && prev.overtimeSec === 0
            ? prev
            : { ...prev, remainingSec: snapshot.remainingSec, overtimeSec: 0 },
        );
        return;
      }

      if (!completedRef.current) {
        completedRef.current = true;
        const alert = getCompletionAlert(soundEnabledRef.current);

        if (backgrounded) {
          // Use OS / Service Worker notification while backgrounded or unfocused
          // (e.g. watching video in another app/window/PiP) so we don't interrupt media audio.
          void showRestNotification({
            title: 'หมดเวลาพักแล้ว!',
            body: `กดยืนยันเพื่อเริ่มเซตต่อไป: ${exerciseNameRef.current || 'พักระหว่างเซต'}`,
            silent: !soundEnabledRef.current,
            renotify: false,
            endsAtMs: endsAt,
            onlyWhenHidden: true,
          });
        } else {
          if (alert.sound === 'complete') {
            playRestCompleteChime(true);
          }
          triggerVibrate(alert.vibratePattern);
          showToast('หมดเวลาพักแล้ว! กดยืนยันเพื่อเริ่มเซตต่อไป');
        }

        setState((prev) => ({
          ...prev,
          active: false,
          isCompleted: true,
          paused: false,
          remainingSec: 0,
          overtimeSec: snapshot.overtimeSec,
          minimized: false,
        }));
        return;
      }

      setState((prev) =>
        prev.overtimeSec === snapshot.overtimeSec && prev.isCompleted
          ? prev
          : { ...prev, isCompleted: true, remainingSec: 0, overtimeSec: snapshot.overtimeSec },
      );
    };

    const intervalId = setInterval(syncFromWallClock, 250);

    let deadlineTimeoutId: ReturnType<typeof setTimeout> | null = null;
    if (state.active && !state.paused && endsAtMsRef.current !== null) {
      const msUntilDeadline = Math.max(0, endsAtMsRef.current - Date.now());
      deadlineTimeoutId = setTimeout(syncFromWallClock, msUntilDeadline + 50);
    }

    const resyncSwSchedule = () => {
      const endsAt = endsAtMsRef.current;
      if (endsAt !== null && !completedRef.current && stateRef.current.active && !stateRef.current.paused) {
        void scheduleBackgroundRestNotification(
          endsAt,
          exerciseNameRef.current || 'พักระหว่างเซต',
          !soundEnabledRef.current,
        );
      }
    };

    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        syncFromWallClock();
      } else {
        resyncSwSchedule();
      }
    };
    const onPageHide = () => {
      resyncSwSchedule();
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('pagehide', onPageHide);

    return () => {
      clearInterval(intervalId);
      if (deadlineTimeoutId !== null) {
        clearTimeout(deadlineTimeoutId);
      }
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('pagehide', onPageHide);
    };
  }, [isRunningClock, state.active, state.paused]);

  const startRestTimer = useCallback((seconds: number, exerciseName = 'พักระหว่างเซต') => {
    ensureAudioCtx();
    const total = Math.max(10, seconds);
    const endsAt = Date.now() + total * 1000;
    endsAtMsRef.current = endsAt;
    lastBeepSecRef.current = null;
    completedRef.current = false;
    exerciseNameRef.current = exerciseName;

    void scheduleBackgroundRestNotification(endsAt, exerciseName, !soundEnabledRef.current);

    setState((prev) => ({
      ...prev,
      active: true,
      isCompleted: false,
      paused: false,
      minimized: false,
      totalSec: total,
      remainingSec: total,
      overtimeSec: 0,
      exerciseName,
    }));
  }, []);

  const adjustRestTimer = useCallback((delta: number) => {
    const prev = stateRef.current;

    if (prev.isCompleted || (!prev.active && prev.remainingSec === 0)) {
      if (delta <= 0) return;
      const nextRem = Math.max(5, delta);
      const endsAt = Date.now() + nextRem * 1000;
      endsAtMsRef.current = endsAt;
      lastBeepSecRef.current = null;
      completedRef.current = false;

      void scheduleBackgroundRestNotification(
        endsAt,
        prev.exerciseName || 'พักระหว่างเซต',
        !soundEnabledRef.current,
      );

      setState((curr) => ({
        ...curr,
        active: true,
        isCompleted: false,
        paused: false,
        minimized: false,
        remainingSec: nextRem,
        overtimeSec: 0,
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
      const endsAt = Date.now() + nextRem * 1000;
      endsAtMsRef.current = endsAt;
      lastBeepSecRef.current = null;
      completedRef.current = false;
      void scheduleBackgroundRestNotification(
        endsAt,
        prev.exerciseName || 'พักระหว่างเซต',
        !soundEnabledRef.current,
      );
    }

    setState((curr) => ({
      ...curr,
      remainingSec: nextRem,
      overtimeSec: 0,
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
      void cancelBackgroundRestNotification();
      setState((curr) => ({ ...curr, paused: true, remainingSec: frozenRem }));
      return;
    }

    const endsAt = Date.now() + prev.remainingSec * 1000;
    endsAtMsRef.current = endsAt;
    lastBeepSecRef.current = null;
    completedRef.current = false;
    void scheduleBackgroundRestNotification(
      endsAt,
      prev.exerciseName || 'พักระหว่างเซต',
      !soundEnabledRef.current,
    );
    setState((curr) => ({ ...curr, paused: false }));
  }, []);

  const minimizeRestTimer = useCallback(() => {
    setState((prev) => ({ ...prev, minimized: true }));
  }, []);

  const openRestTimerQuick = useCallback(() => {
    ensureAudioCtx();
    const prev = stateRef.current;
    if (prev.active || prev.isCompleted) {
      setState((curr) => ({ ...curr, minimized: false }));
      return;
    }
    const total = 60;
    const endsAt = Date.now() + total * 1000;
    endsAtMsRef.current = endsAt;
    lastBeepSecRef.current = null;
    completedRef.current = false;
    exerciseNameRef.current = 'พักระหว่างเซตทั่วไป';

    void scheduleBackgroundRestNotification(
      endsAt,
      'พักระหว่างเซตทั่วไป',
      !soundEnabledRef.current,
    );

    setState((curr) => ({
      ...curr,
      active: true,
      isCompleted: false,
      paused: false,
      minimized: false,
      totalSec: total,
      remainingSec: total,
      overtimeSec: 0,
      exerciseName: 'พักระหว่างเซตทั่วไป',
    }));
  }, []);

  const skipRestTimer = useCallback(() => {
    endsAtMsRef.current = null;
    lastBeepSecRef.current = null;
    completedRef.current = false;
    void cancelBackgroundRestNotification();
    setState((prev) => ({
      ...prev,
      active: false,
      isCompleted: false,
      paused: false,
      minimized: false,
      remainingSec: prev.totalSec,
      overtimeSec: 0,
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
    if (prev.active && !prev.paused && endsAtMsRef.current !== null) {
      void scheduleBackgroundRestNotification(
        endsAtMsRef.current,
        prev.exerciseName || 'พักระหว่างเซต',
        !next,
      );
    }
    setState((curr) => ({ ...curr, soundEnabled: next }));
  }, []);

  const requestNotificationPermission = useCallback(async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    try {
      const result = await Notification.requestPermission();
      setState((prev) => ({ ...prev, notificationPermission: result }));
      if (result === 'granted') {
        showToast('เปิดการแจ้งเตือนตอนพับแอปแล้ว');
        const curr = stateRef.current;
        if (curr.active && !curr.paused && endsAtMsRef.current !== null) {
          void scheduleBackgroundRestNotification(
            endsAtMsRef.current,
            curr.exerciseName || 'พักระหว่างเซต',
            !soundEnabledRef.current,
          );
        }
      } else if (result === 'denied') {
        showToast('การแจ้งเตือนถูกปิดไว้ในตั้งค่าเบราว์เซอร์');
      }
    } catch {
      // ignore
    }
  }, []);

  const isOverlayOpen = (state.active || state.isCompleted) && !state.minimized;

  return {
    restTimer: state,
    isOverlayOpen,
    startRestTimer,
    adjustRestTimer,
    toggleRestPause,
    minimizeRestTimer,
    openRestTimerQuick,
    skipRestTimer,
    confirmRestComplete,
    toggleSound,
    requestNotificationPermission,
  };
}
