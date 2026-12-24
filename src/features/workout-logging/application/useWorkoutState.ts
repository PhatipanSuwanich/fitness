import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  DEFAULT_PROGRAMS,
  type CustomExerciseRepository,
  type CustomExercisesByDay,
  type Exercise,
  type WorkoutDay,
} from '@/entities/exercise';
import type { PersonalRecordMap, PersonalRecordRepository } from '@/entities/personal-record';
import {
  SEED_PERSONAL_RECORDS,
  SEED_PREVIOUS_LOGS,
  SEED_WORKOUT_SESSIONS,
  getCurrentMonthSelection,
  getMonthRange,
  initDefaultActiveLogs,
  isFutureMonthSelection,
  mergeActiveLogs,
  shiftMonthSelection,
  type ActiveLogs,
  type MonthSelection,
  type PreviousLogs,
  type SyncStatus,
  type WorkoutProfileRepository,
  type WorkoutSession,
  type WorkoutSessionRepository,
} from '@/entities/workout';
import { isSeedOwner } from '@/shared';
import type { FinishWorkoutUseCase } from '../application/finishWorkoutUseCase';
import { toggleSetDoneInLogs } from '../domain/activeLogMutations';

export interface WorkoutRepositories {
  profileRepo: WorkoutProfileRepository;
  sessionRepo: WorkoutSessionRepository;
  prRepo: PersonalRecordRepository;
  customExerciseRepo: CustomExerciseRepository;
  finishWorkoutUseCase: FinishWorkoutUseCase;
}

function buildExercisesMap(
  customExercises: CustomExercisesByDay,
): Record<WorkoutDay, Exercise[]> {
  const buildForDay = (day: WorkoutDay): Exercise[] => {
    const visibleDefaults = DEFAULT_PROGRAMS[day].exercises.filter((ex) => !ex.hidden);
    const visibleIds = new Set(visibleDefaults.map((ex) => ex.id));
    const uniqueCustom = customExercises[day].filter((ex) => !visibleIds.has(ex.id));
    return [...visibleDefaults, ...uniqueCustom];
  };

  return {
    push: buildForDay('push'),
    pull: buildForDay('pull'),
    legs: buildForDay('legs'),
  };
}

export function useWorkoutState(
  uid: string | null,
  isCloudMode: boolean,
  repos: WorkoutRepositories,
  onSyncStatusChange: (status: SyncStatus, label?: string) => void,
) {
  const [customExercises, setCustomExercises] = useState<CustomExercisesByDay>({
    push: [],
    pull: [],
    legs: [],
  });
  const [activeLogs, setActiveLogs] = useState<ActiveLogs>(() =>
    initDefaultActiveLogs(buildExercisesMap({ push: [], pull: [], legs: [] })),
  );
  const [previousLogs, setPreviousLogs] = useState<PreviousLogs>({});
  const [prs, setPrs] = useState<PersonalRecordMap>({});
  const [history, setHistory] = useState<WorkoutSession[]>([]);
  const [historyLoaded, setHistoryLoaded] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [historyScope, setHistoryScope] = useState<'month' | 'all'>('month');
  const [selectedMonth, setSelectedMonth] = useState<MonthSelection>(() =>
    getCurrentMonthSelection(),
  );

  const isLocalTypingRef = useRef(false);
  const saveDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const didAutoSeedRef = useRef<string | null>(null);

  const exercisesByDay = useMemo(
    () => buildExercisesMap(customExercises),
    [customExercises],
  );

  // Keep refs to latest state for async saves without stale closures
  const latestRef = useRef({
    activeLogs,
    previousLogs,
    prs,
    history,
    exercisesByDay,
  });
  latestRef.current = { activeLogs, previousLogs, prs, history, exercisesByDay };

  const persistProfile = useCallback(
    (nextActive: ActiveLogs, nextPrev: PreviousLogs, immediate: boolean) => {
      if (!uid) return;

      const doSave = async () => {
        try {
          onSyncStatusChange('saving', 'กำลังบันทึก...');
          await repos.profileRepo.save(uid, {
            activeLogs: nextActive,
            previousLogs: nextPrev,
            updatedAt: Date.now(),
          });
          onSyncStatusChange(
            isCloudMode ? 'synced' : 'preview',
            isCloudMode ? 'บันทึกคลาวด์แล้ว' : 'พร้อมใช้งาน (โหมดพรีวิว)',
          );
        } catch {
          onSyncStatusChange('error', 'บันทึกไม่สำเร็จ');
        } finally {
          isLocalTypingRef.current = false;
        }
      };

      if (saveDebounceRef.current) {
        clearTimeout(saveDebounceRef.current);
      }

      if (immediate) {
        void doSave();
      } else {
        isLocalTypingRef.current = true;
        onSyncStatusChange('saving', 'รอซิงก์...');
        saveDebounceRef.current = setTimeout(() => {
          void doSave();
        }, 550);
      }
    },
    [uid, isCloudMode, repos.profileRepo, onSyncStatusChange],
  );

  useEffect(() => {
    if (!uid) return;

    const unsubCustom = repos.customExerciseRepo.subscribe(
      uid,
      (byDay) => {
        setCustomExercises(byDay);
        const nextMap = buildExercisesMap(byDay);
        latestRef.current.exercisesByDay = nextMap;
        const nextActive = mergeActiveLogs(
          latestRef.current.activeLogs,
          latestRef.current.previousLogs,
          nextMap,
        );
        latestRef.current.activeLogs = nextActive;
        setActiveLogs(nextActive);
      },
      () => {},
    );

    const unsubProfile = repos.profileRepo.subscribe(
      uid,
      (profile) => {
        if (!profile) {
          void repos.profileRepo.save(uid, {
            activeLogs: latestRef.current.activeLogs,
            previousLogs: latestRef.current.previousLogs,
            updatedAt: Date.now(),
          });
          return;
        }
        if (!isLocalTypingRef.current) {
          const nextPrev = profile.previousLogs ?? {};
          const nextActive = mergeActiveLogs(
            profile.activeLogs,
            nextPrev,
            latestRef.current.exercisesByDay,
          );
          latestRef.current.previousLogs = nextPrev;
          latestRef.current.activeLogs = nextActive;
          setPreviousLogs(nextPrev);
          setActiveLogs(nextActive);
        }
      },
      () => {
        onSyncStatusChange('error', 'ซิงก์โปรไฟล์ขัดข้อง');
      },
    );

    const unsubPrs = repos.prRepo.subscribe(
      uid,
      (nextPrs) => setPrs(nextPrs),
      () => {},
    );

    return () => {
      unsubCustom();
      unsubProfile();
      unsubPrs();
    };
  }, [uid, repos, onSyncStatusChange]);

  useEffect(() => {
    if (!uid) return;
    setHistoryLoading(true);

    const queryOptions = historyScope === 'month' ? getMonthRange(selectedMonth) : undefined;
    const unsubHistory = repos.sessionRepo.subscribe(
      uid,
      (sessions) => {
        setHistory(sessions);
        setHistoryLoaded(true);
        setHistoryLoading(false);
      },
      () => {
        setHistoryLoaded(true);
        setHistoryLoading(false);
      },
      queryOptions,
    );

    return () => {
      unsubHistory();
    };
  }, [uid, repos.sessionRepo, historyScope, selectedMonth]);

  const updateSetField = useCallback(
    (day: WorkoutDay, exId: string, idx: number, field: 'weight' | 'reps', value: string) => {
      const prev = latestRef.current.activeLogs;
      const currentSets = prev[day]?.[exId];
      if (!currentSets?.[idx]) return;
      const nextSets = currentSets.map((s, i) => (i === idx ? { ...s, [field]: value } : s));
      const nextActive: ActiveLogs = {
        ...prev,
        [day]: { ...prev[day], [exId]: nextSets },
      };
      latestRef.current.activeLogs = nextActive;
      setActiveLogs(nextActive);
      persistProfile(nextActive, latestRef.current.previousLogs, false);
    },
    [persistProfile],
  );

  const stepWeight = useCallback(
    (day: WorkoutDay, exId: string, idx: number, delta: number) => {
      const prev = latestRef.current.activeLogs;
      const currentSets = prev[day]?.[exId];
      if (!currentSets?.[idx]) return;
      const currentW =
        typeof currentSets[idx].weight === 'number'
          ? currentSets[idx].weight
          : parseFloat(currentSets[idx].weight) || 0;
      const nextW = Math.max(0, Math.round((currentW + delta) * 10) / 10);
      const nextSets = currentSets.map((s, i) => (i === idx ? { ...s, weight: nextW } : s));
      const nextActive: ActiveLogs = {
        ...prev,
        [day]: { ...prev[day], [exId]: nextSets },
      };
      latestRef.current.activeLogs = nextActive;
      setActiveLogs(nextActive);
      persistProfile(nextActive, latestRef.current.previousLogs, false);
    },
    [persistProfile],
  );

  const stepReps = useCallback(
    (day: WorkoutDay, exId: string, idx: number, delta: number) => {
      const prev = latestRef.current.activeLogs;
      const currentSets = prev[day]?.[exId];
      if (!currentSets?.[idx]) return;
      const currentR =
        typeof currentSets[idx].reps === 'number'
          ? currentSets[idx].reps
          : parseInt(currentSets[idx].reps, 10) || 0;
      const nextR = Math.max(0, currentR + delta);
      const nextSets = currentSets.map((s, i) => (i === idx ? { ...s, reps: nextR } : s));
      const nextActive: ActiveLogs = {
        ...prev,
        [day]: { ...prev[day], [exId]: nextSets },
      };
      latestRef.current.activeLogs = nextActive;
      setActiveLogs(nextActive);
      persistProfile(nextActive, latestRef.current.previousLogs, false);
    },
    [persistProfile],
  );

  const toggleSetDone = useCallback(
    (day: WorkoutDay, exId: string, idx: number): boolean => {
      const result = toggleSetDoneInLogs(latestRef.current.activeLogs, day, exId, idx);
      if (!result) return false;
      latestRef.current.activeLogs = result.nextActiveLogs;
      setActiveLogs(result.nextActiveLogs);
      persistProfile(result.nextActiveLogs, latestRef.current.previousLogs, true);
      return result.becameDone;
    },
    [persistProfile],
  );

  const addSet = useCallback(
    (day: WorkoutDay, ex: Exercise) => {
      const prev = latestRef.current.activeLogs;
      const currentSets = prev[day]?.[ex.id] ?? [];
      const last = currentSets[currentSets.length - 1] ?? {
        weight: '',
        reps: ex.defaultReps || 10,
      };
      const nextSets = [
        ...currentSets,
        { weight: last.weight, reps: last.reps, done: false },
      ];
      const nextActive: ActiveLogs = {
        ...prev,
        [day]: { ...prev[day], [ex.id]: nextSets },
      };
      latestRef.current.activeLogs = nextActive;
      setActiveLogs(nextActive);
      persistProfile(nextActive, latestRef.current.previousLogs, true);
    },
    [persistProfile],
  );

  const removeSet = useCallback(
    (day: WorkoutDay, exId: string, idx: number) => {
      const prev = latestRef.current.activeLogs;
      const currentSets = prev[day]?.[exId];
      if (!currentSets || currentSets.length <= 1) return;
      const nextSets = currentSets.filter((_, i) => i !== idx);
      const nextActive: ActiveLogs = {
        ...prev,
        [day]: { ...prev[day], [exId]: nextSets },
      };
      latestRef.current.activeLogs = nextActive;
      setActiveLogs(nextActive);
      persistProfile(nextActive, latestRef.current.previousLogs, true);
    },
    [persistProfile],
  );

  const clearDayChecks = useCallback(
    (day: WorkoutDay) => {
      const prev = latestRef.current.activeLogs;
      const dayMap = { ...prev[day] };
      Object.keys(dayMap).forEach((exId) => {
        dayMap[exId] = dayMap[exId].map((s) => ({ ...s, done: false }));
      });
      const nextActive: ActiveLogs = { ...prev, [day]: dayMap };
      latestRef.current.activeLogs = nextActive;
      setActiveLogs(nextActive);
      persistProfile(nextActive, latestRef.current.previousLogs, true);
    },
    [persistProfile],
  );

  const saveCustomExercise = useCallback(
    async (exercise: Exercise) => {
      if (!uid) return;
      await repos.customExerciseRepo.save(uid, exercise);
      const prev = latestRef.current.activeLogs;
      const day = exercise.day ?? 'push';
      const prevLogSets = latestRef.current.previousLogs[exercise.id] ?? [];
      const nextActive: ActiveLogs = {
        ...prev,
        [day]: {
          ...prev[day],
          [exercise.id]: Array.from({ length: exercise.defaultSets }, (_, i) => ({
            weight: prevLogSets[i]?.weight ?? '',
            reps: prevLogSets[i]?.reps ?? (exercise.defaultReps || 10),
            done: false,
          })),
        },
      };
      latestRef.current.activeLogs = nextActive;
      setActiveLogs(nextActive);
      persistProfile(nextActive, latestRef.current.previousLogs, true);
    },
    [uid, repos.customExerciseRepo, persistProfile],
  );

  const deleteCustomExercise = useCallback(
    async (day: WorkoutDay, exId: string) => {
      if (!uid) return;
      await repos.customExerciseRepo.delete(uid, exId);
      const prev = latestRef.current.activeLogs;
      const nextDay = { ...prev[day] };
      delete nextDay[exId];
      const nextActive: ActiveLogs = { ...prev, [day]: nextDay };
      latestRef.current.activeLogs = nextActive;
      setActiveLogs(nextActive);
      persistProfile(nextActive, latestRef.current.previousLogs, true);
    },
    [uid, repos.customExerciseRepo, persistProfile],
  );

  const deleteSession = useCallback(
    async (sessionId: string) => {
      if (!uid) return;
      await repos.sessionRepo.delete(uid, sessionId);
    },
    [uid, repos.sessionRepo],
  );

  const finishWorkout = useCallback(
    async (day: WorkoutDay, durationSec: number) => {
      if (!uid) return null;
      const result = await repos.finishWorkoutUseCase.execute({
        uid,
        day,
        exercises: latestRef.current.exercisesByDay[day],
        activeLogs: latestRef.current.activeLogs,
        previousLogs: latestRef.current.previousLogs,
        prs: latestRef.current.prs,
        durationSec,
      });

      if (result) {
        latestRef.current.activeLogs = result.nextActiveLogs;
        latestRef.current.previousLogs = result.nextPreviousLogs;
        latestRef.current.prs = result.nextPRs;
        setActiveLogs(result.nextActiveLogs);
        setPreviousLogs(result.nextPreviousLogs);
        setPrs(result.nextPRs);
      }

      return result;
    },
    [uid, repos.finishWorkoutUseCase],
  );

  const canUseSeed = isSeedOwner(uid);

  const importSeedHistory = useCallback(async (): Promise<number> => {
    if (!uid || !canUseSeed) return 0;

    const existingById = new Map(
      latestRef.current.history.filter((s) => s.docId).map((s) => [s.docId!, s]),
    );
    const sessionsToSync = SEED_WORKOUT_SESSIONS.filter((item) => {
      const existing = existingById.get(item.id);
      if (!existing) return true;
      // Backfill previously seeded sessions that had empty exercise details
      return (existing.exercises?.length ?? 0) === 0 && item.session.exercises.length > 0;
    });

    for (const item of sessionsToSync) {
      if (existingById.has(item.id)) {
        // firestore.rules disallows update on workoutSessions, so delete + create cleanly
        await repos.sessionRepo.delete(uid, item.id);
      }
      await repos.sessionRepo.setWithId(uid, item.id, item.session);
    }

    const currentPrs = latestRef.current.prs;
    const prUpdates = SEED_PERSONAL_RECORDS.filter((seedPr) => {
      const existing = currentPrs[seedPr.exerciseId];
      if (!existing) return true;
      return seedPr.maxWeight > existing.maxWeight || seedPr.est1RM > (existing.est1RM || 0);
    });

    if (prUpdates.length > 0) {
      await repos.prRepo.upsertMany(uid, prUpdates);
      setPrs((prev) => {
        const next = { ...prev };
        prUpdates.forEach((rec) => {
          next[rec.exerciseId] = rec;
        });
        return next;
      });
    }

    const nextPrev: PreviousLogs = { ...latestRef.current.previousLogs };
    let prevChanged = false;
    Object.entries(SEED_PREVIOUS_LOGS).forEach(([exId, sets]) => {
      if (!nextPrev[exId] || nextPrev[exId].length === 0) {
        nextPrev[exId] = sets;
        prevChanged = true;
      }
    });

    if (prevChanged) {
      const nextActive = mergeActiveLogs(
        latestRef.current.activeLogs,
        nextPrev,
        latestRef.current.exercisesByDay,
      );
      latestRef.current.previousLogs = nextPrev;
      latestRef.current.activeLogs = nextActive;
      setPreviousLogs(nextPrev);
      setActiveLogs(nextActive);
      await repos.profileRepo.save(uid, {
        activeLogs: nextActive,
        previousLogs: nextPrev,
        updatedAt: Date.now(),
      });
    }

    return sessionsToSync.length;
  }, [uid, canUseSeed, repos]);

  const showAllHistory = useCallback(() => {
    setHistoryScope('all');
  }, []);

  const showMonthlyHistory = useCallback(() => {
    setHistoryScope('month');
  }, []);

  const stepHistoryMonth = useCallback((deltaMonths: number) => {
    setHistoryScope('month');
    setSelectedMonth((prev) => {
      const next = shiftMonthSelection(prev, deltaMonths);
      if (deltaMonths > 0 && isFutureMonthSelection(next)) {
        return prev;
      }
      return next;
    });
  }, []);

  useEffect(() => {
    if (!uid || !historyLoaded || !canUseSeed || historyScope !== 'all') return;
    if (didAutoSeedRef.current === uid) return;
    didAutoSeedRef.current = uid;
    const hasEmptySeedSession = history.some((s) => {
      const seed = SEED_WORKOUT_SESSIONS.find((item) => item.id === s.docId);
      return seed && (s.exercises?.length ?? 0) === 0 && seed.session.exercises.length > 0;
    });
    if (history.length === 0 || hasEmptySeedSession) {
      void importSeedHistory();
    }
  }, [uid, historyLoaded, canUseSeed, historyScope, history, importSeedHistory]);

  const hasMissingSeedSessions = useMemo(() => {
    if (!canUseSeed || historyScope !== 'all') return false;
    const existingById = new Map(
      history.filter((s) => s.docId).map((s) => [s.docId!, s]),
    );
    return SEED_WORKOUT_SESSIONS.some((item) => {
      const existing = existingById.get(item.id);
      if (!existing) return true;
      return (existing.exercises?.length ?? 0) === 0 && item.session.exercises.length > 0;
    });
  }, [canUseSeed, historyScope, history]);

  return {
    exercisesByDay,
    activeLogs,
    previousLogs,
    prs,
    history,
    historyScope,
    selectedMonth,
    historyLoading,
    hasMissingSeedSessions,
    showAllHistory,
    showMonthlyHistory,
    stepHistoryMonth,
    updateSetField,
    stepWeight,
    stepReps,
    toggleSetDone,
    addSet,
    removeSet,
    clearDayChecks,
    saveCustomExercise,
    deleteCustomExercise,
    deleteSession,
    finishWorkout,
    importSeedHistory,
  };
}
