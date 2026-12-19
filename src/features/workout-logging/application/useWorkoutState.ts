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
  initDefaultActiveLogs,
  mergeActiveLogs,
  type ActiveLogs,
  type PreviousLogs,
  type SyncStatus,
  type WorkoutProfileRepository,
  type WorkoutSession,
  type WorkoutSessionRepository,
} from '@/entities/workout';
import type { FinishWorkoutUseCase } from '../application/finishWorkoutUseCase';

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
  return {
    push: [...DEFAULT_PROGRAMS.push.exercises.filter((ex) => !ex.hidden), ...customExercises.push],
    pull: [...DEFAULT_PROGRAMS.pull.exercises.filter((ex) => !ex.hidden), ...customExercises.pull],
    legs: [...DEFAULT_PROGRAMS.legs.exercises.filter((ex) => !ex.hidden), ...customExercises.legs],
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
        setActiveLogs((prevActive) =>
          mergeActiveLogs(prevActive, latestRef.current.previousLogs, nextMap),
        );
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
          setPreviousLogs(nextPrev);
          setActiveLogs(
            mergeActiveLogs(profile.activeLogs, nextPrev, latestRef.current.exercisesByDay),
          );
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

    const unsubHistory = repos.sessionRepo.subscribe(
      uid,
      (sessions) => {
        setHistory(sessions);
        setHistoryLoaded(true);
      },
      () => {
        setHistoryLoaded(true);
      },
    );

    return () => {
      unsubCustom();
      unsubProfile();
      unsubPrs();
      unsubHistory();
    };
  }, [uid, repos, onSyncStatusChange]);

  const updateSetField = useCallback(
    (day: WorkoutDay, exId: string, idx: number, field: 'weight' | 'reps', value: string) => {
      setActiveLogs((prev) => {
        const currentSets = prev[day]?.[exId];
        if (!currentSets?.[idx]) return prev;
        const nextSets = currentSets.map((s, i) => (i === idx ? { ...s, [field]: value } : s));
        const nextActive: ActiveLogs = {
          ...prev,
          [day]: { ...prev[day], [exId]: nextSets },
        };
        persistProfile(nextActive, latestRef.current.previousLogs, false);
        return nextActive;
      });
    },
    [persistProfile],
  );

  const stepWeight = useCallback(
    (day: WorkoutDay, exId: string, idx: number, delta: number) => {
      setActiveLogs((prev) => {
        const currentSets = prev[day]?.[exId];
        if (!currentSets?.[idx]) return prev;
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
        persistProfile(nextActive, latestRef.current.previousLogs, false);
        return nextActive;
      });
    },
    [persistProfile],
  );

  const stepReps = useCallback(
    (day: WorkoutDay, exId: string, idx: number, delta: number) => {
      setActiveLogs((prev) => {
        const currentSets = prev[day]?.[exId];
        if (!currentSets?.[idx]) return prev;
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
        persistProfile(nextActive, latestRef.current.previousLogs, false);
        return nextActive;
      });
    },
    [persistProfile],
  );

  const toggleSetDone = useCallback(
    (day: WorkoutDay, exId: string, idx: number): boolean => {
      let becameDone = false;
      setActiveLogs((prev) => {
        const currentSets = prev[day]?.[exId];
        if (!currentSets?.[idx]) return prev;
        becameDone = !currentSets[idx].done;
        const nextSets = currentSets.map((s, i) =>
          i === idx ? { ...s, done: becameDone } : s,
        );
        const nextActive: ActiveLogs = {
          ...prev,
          [day]: { ...prev[day], [exId]: nextSets },
        };
        persistProfile(nextActive, latestRef.current.previousLogs, true);
        return nextActive;
      });
      return becameDone;
    },
    [persistProfile],
  );

  const addSet = useCallback(
    (day: WorkoutDay, ex: Exercise) => {
      setActiveLogs((prev) => {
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
        persistProfile(nextActive, latestRef.current.previousLogs, true);
        return nextActive;
      });
    },
    [persistProfile],
  );

  const removeSet = useCallback(
    (day: WorkoutDay, exId: string, idx: number) => {
      setActiveLogs((prev) => {
        const currentSets = prev[day]?.[exId];
        if (!currentSets || currentSets.length <= 1) return prev;
        const nextSets = currentSets.filter((_, i) => i !== idx);
        const nextActive: ActiveLogs = {
          ...prev,
          [day]: { ...prev[day], [exId]: nextSets },
        };
        persistProfile(nextActive, latestRef.current.previousLogs, true);
        return nextActive;
      });
    },
    [persistProfile],
  );

  const clearDayChecks = useCallback(
    (day: WorkoutDay) => {
      setActiveLogs((prev) => {
        const dayMap = { ...prev[day] };
        Object.keys(dayMap).forEach((exId) => {
          dayMap[exId] = dayMap[exId].map((s) => ({ ...s, done: false }));
        });
        const nextActive: ActiveLogs = { ...prev, [day]: dayMap };
        persistProfile(nextActive, latestRef.current.previousLogs, true);
        return nextActive;
      });
    },
    [persistProfile],
  );

  const saveCustomExercise = useCallback(
    async (exercise: Exercise) => {
      if (!uid) return;
      await repos.customExerciseRepo.save(uid, exercise);
      setActiveLogs((prev) => {
        const day = exercise.day ?? 'push';
        const nextActive: ActiveLogs = {
          ...prev,
          [day]: {
            ...prev[day],
            [exercise.id]: Array.from({ length: exercise.defaultSets }, () => ({
              weight: '',
              reps: exercise.defaultReps || 10,
              done: false,
            })),
          },
        };
        persistProfile(nextActive, latestRef.current.previousLogs, true);
        return nextActive;
      });
    },
    [uid, repos.customExerciseRepo, persistProfile],
  );

  const deleteCustomExercise = useCallback(
    async (day: WorkoutDay, exId: string) => {
      if (!uid) return;
      await repos.customExerciseRepo.delete(uid, exId);
      setActiveLogs((prev) => {
        const nextDay = { ...prev[day] };
        delete nextDay[exId];
        const nextActive: ActiveLogs = { ...prev, [day]: nextDay };
        persistProfile(nextActive, latestRef.current.previousLogs, true);
        return nextActive;
      });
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
        setActiveLogs(result.nextActiveLogs);
        setPreviousLogs(result.nextPreviousLogs);
        setPrs(result.nextPRs);
      }

      return result;
    },
    [uid, repos.finishWorkoutUseCase],
  );

  const importSeedHistory = useCallback(async (): Promise<number> => {
    if (!uid) return 0;

    const existingIds = new Set(latestRef.current.history.map((s) => s.docId).filter(Boolean));
    const missingSessions = SEED_WORKOUT_SESSIONS.filter((item) => !existingIds.has(item.id));

    for (const item of missingSessions) {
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
      setPreviousLogs(nextPrev);
      setActiveLogs(nextActive);
      await repos.profileRepo.save(uid, {
        activeLogs: nextActive,
        previousLogs: nextPrev,
        updatedAt: Date.now(),
      });
    }

    return missingSessions.length;
  }, [uid, repos]);

  useEffect(() => {
    if (!uid || !historyLoaded) return;
    if (didAutoSeedRef.current === uid) return;
    didAutoSeedRef.current = uid;
    if (history.length === 0) {
      void importSeedHistory();
    }
  }, [uid, historyLoaded, history.length, importSeedHistory]);

  const hasMissingSeedSessions = useMemo(() => {
    const existingIds = new Set(history.map((s) => s.docId).filter(Boolean));
    return SEED_WORKOUT_SESSIONS.some((item) => !existingIds.has(item.id));
  }, [history]);

  return {
    exercisesByDay,
    activeLogs,
    previousLogs,
    prs,
    history,
    hasMissingSeedSessions,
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
