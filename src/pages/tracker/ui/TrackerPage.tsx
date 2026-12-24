import { useEffect, useMemo, useState } from 'react';
import { Eraser, PlusCircle } from 'lucide-react';
import {
  DEFAULT_PROGRAMS,
  type Exercise,
  type TabKey,
  type WorkoutDay,
} from '@/entities/exercise';
import type { NewPRSummary } from '@/entities/personal-record';
import { computeDailyStats } from '@/entities/workout';
import { LoginScreen, useAuthSync, type AuthRepository } from '@/features/auth-sync';
import { HistoryDashboard } from '@/features/history-analytics';
import { CinemaModal, type AnimSpeed } from '@/features/kinematic-animation';
import { IosInstallModal, usePwaInstall } from '@/features/pwa-install';
import { RestTimerModal, useRestTimer } from '@/features/rest-timer';
import { useStopwatch } from '@/features/session-stopwatch';
import {
  AddExerciseModal,
  CelebrationModal,
  ExerciseCard,
  RoutineSection,
  useWorkoutState,
  type WorkoutRepositories,
} from '@/features/workout-logging';
import {
  ConfirmModal,
  FxOverlayCanvas,
  ToastContainer,
  launchMultiWaveConfetti,
  showToast,
} from '@/shared';
import { AppHeader } from '@/widgets/app-header';
import { BottomActionBar } from '@/widgets/bottom-action-bar';
import { WorkoutHeroCard } from '@/widgets/workout-summary';

export interface TrackerPageProps {
  isCloudMode: boolean;
  authRepo: AuthRepository;
  workoutRepos: WorkoutRepositories;
}

interface ConfirmDialogState {
  open: boolean;
  title: string;
  message: string;
  onConfirm: () => void;
}

interface CinemaDialogState {
  open: boolean;
  exercise: Exercise | null;
  phaseTime: number;
  speed: AnimSpeed;
  showVectors: boolean;
}

interface CelebrationDialogState {
  open: boolean;
  day: WorkoutDay;
  totalVolume: number;
  completedSets: number;
  durationSec: number;
  newPRs: NewPRSummary[];
}

export function TrackerPage({ isCloudMode, authRepo, workoutRepos }: TrackerPageProps) {
  const [currentTab, setCurrentTab] = useState<TabKey>('push');
  const [showAnimations, setShowAnimations] = useState(true);
  const [collapsedAnims, setCollapsedAnims] = useState<Record<string, boolean>>({});
  const [completedRoutines, setCompletedRoutines] = useState<Record<string, boolean>>({});
  const [addExerciseOpen, setAddExerciseOpen] = useState(false);

  const [confirmState, setConfirmState] = useState<ConfirmDialogState>({
    open: false,
    title: '',
    message: '',
    onConfirm: () => {},
  });

  const [cinemaState, setCinemaState] = useState<CinemaDialogState>({
    open: false,
    exercise: null,
    phaseTime: 0,
    speed: 1,
    showVectors: true,
  });

  const [celebrationState, setCelebrationState] = useState<CelebrationDialogState>({
    open: false,
    day: 'push',
    totalVolume: 0,
    completedSets: 0,
    durationSec: 0,
    newPRs: [],
  });

  const { authReady, uid, syncStatus, syncLabel, updateSync, signIn, signOut } = useAuthSync(
    authRepo,
    isCloudMode,
  );
  const workout = useWorkoutState(uid, isCloudMode, workoutRepos, updateSync);
  const stopwatch = useStopwatch();
  const rest = useRestTimer();
  const pwa = usePwaInstall();

  useEffect(() => {
    document.body.setAttribute('data-theme', currentTab);
  }, [currentTab]);

  const activeDay: WorkoutDay = currentTab === 'history' ? 'push' : currentTab;
  const currentProgram = DEFAULT_PROGRAMS[activeDay];
  const dayExercises = workout.exercisesByDay[activeDay];
  const suggestedExercises = useMemo(
    () => currentProgram.exercises.filter((ex) => ex.hidden),
    [currentProgram],
  );
  const existingExerciseIds = useMemo(
    () => dayExercises.map((ex) => ex.id),
    [dayExercises],
  );

  const dailyStats = useMemo(
    () => computeDailyStats(dayExercises, workout.activeLogs[activeDay]),
    [dayExercises, workout.activeLogs, activeDay],
  );

  const handleSelectTab = (tab: TabKey) => {
    setCurrentTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleAllAnimations = () => {
    setShowAnimations((prev) => !prev);
    setCollapsedAnims({});
  };

  const handleToggleExerciseAnim = (exId: string) => {
    setCollapsedAnims((prev) => {
      const currentOpen = prev[exId] !== undefined ? !prev[exId] : showAnimations;
      return { ...prev, [exId]: currentOpen };
    });
  };

  const handleStartRestTimer = (sec: number, label: string) => {
    stopwatch.autoStartIfIdle();
    rest.startRestTimer(sec, label);
  };

  const handleOpenRestQuick = () => {
    stopwatch.autoStartIfIdle();
    rest.openRestTimerQuick();
  };

  const handleToggleSetDone = (ex: Exercise, idx: number) => {
    const becameDone = workout.toggleSetDone(activeDay, ex.id, idx);
    if (becameDone) {
      stopwatch.autoStartIfIdle();
      rest.startRestTimer(ex.restSec, ex.name);
    }
  };

  const handleRequestResetStopwatch = () => {
    if (stopwatch.elapsedSec === 0) return;
    setConfirmState({
      open: true,
      title: 'รีเซ็ตเวลาซ้อมรวม?',
      message: 'ต้องการตั้งเวลาซ้อมกลับไปที่ 00:00 ใช่หรือไม่?',
      onConfirm: () => {
        stopwatch.resetStopwatch();
        setConfirmState((prev) => ({ ...prev, open: false }));
      },
    });
  };

  const handleToggleRoutineStep = (stepId: string) => {
    const willBeDone = !completedRoutines[stepId];
    if (willBeDone) {
      stopwatch.autoStartIfIdle();
    }
    setCompletedRoutines((prev) => ({
      ...prev,
      [stepId]: willBeDone,
    }));
  };

  const clearDayRoutines = (day: WorkoutDay) => {
    const program = DEFAULT_PROGRAMS[day];
    const stepIds = new Set([
      ...program.warmup.map((s) => s.id),
      ...program.cooldown.map((s) => s.id),
    ]);
    setCompletedRoutines((prev) => {
      const next = { ...prev };
      stepIds.forEach((id) => delete next[id]);
      return next;
    });
  };

  const handleRequestClearDayChecks = () => {
    setConfirmState({
      open: true,
      title: 'รีเซ็ตเครื่องหมายเช็กถูก?',
      message: 'ล้างเครื่องหมายจบเซตของวันนี้ทั้งหมด (ตัวเลขน้ำหนักที่กรอกไว้จะยังอยู่เหมือนเดิม)',
      onConfirm: () => {
        workout.clearDayChecks(activeDay);
        clearDayRoutines(activeDay);
        showToast('รีเซ็ตเครื่องหมายเช็กเรียบร้อย');
        setConfirmState((prev) => ({ ...prev, open: false }));
      },
    });
  };

  const handleRequestDeleteCustom = (ex: Exercise) => {
    setConfirmState({
      open: true,
      title: 'ลบท่าฝึกที่เพิ่มเอง?',
      message: `ต้องการลบ "${ex.name}" ออกจากตารางวันนี้ใช่หรือไม่?`,
      onConfirm: () => {
        void workout.deleteCustomExercise(activeDay, ex.id);
        showToast('ลบท่าฝึกแล้ว');
        setConfirmState((prev) => ({ ...prev, open: false }));
      },
    });
  };

  const handleRequestDeleteSession = (sessionId: string) => {
    setConfirmState({
      open: true,
      title: 'ลบประวัติเซสชันนี้?',
      message: 'ต้องการลบประวัติการซ้อมรายการนี้ถาวรใช่หรือไม่?',
      onConfirm: () => {
        void workout.deleteSession(sessionId);
        showToast('ลบประวัติแล้ว');
        setConfirmState((prev) => ({ ...prev, open: false }));
      },
    });
  };

  const handleFinishWorkout = async () => {
    if (currentTab === 'history') return;
    const durationSec = stopwatch.elapsedSec;
    const result = await workout.finishWorkout(activeDay, durationSec);
    if (!result) {
      showToast('กรุณาติ๊กจบอย่างน้อย 1 เซตก่อนบันทึกเซสชันครับ');
      return;
    }

    stopwatch.resetStopwatch();
    rest.skipRestTimer();
    clearDayRoutines(activeDay);
    launchMultiWaveConfetti();

    setCelebrationState({
      open: true,
      day: activeDay,
      totalVolume: result.totalVolume,
      completedSets: result.completedSetsCount,
      durationSec,
      newPRs: result.newPRs,
    });
  };

  const handleRequestSignOut = () => {
    setConfirmState({
      open: true,
      title: 'ออกจากระบบ?',
      message: 'ข้อมูลที่บันทึกไว้จะยังอยู่บนคลาวด์ และกลับมาดูได้เมื่อเข้าสู่ระบบอีกครั้ง',
      onConfirm: () => {
        void signOut();
        setConfirmState((prev) => ({ ...prev, open: false }));
      },
    });
  };

  if (isCloudMode && !authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 relative">
        <div className="ambient-bg-glow" />
        <div className="glass-card border border-slate-700/80 rounded-3xl px-6 py-5 text-center space-y-2 relative z-10">
          <div className="w-6 h-6 mx-auto rounded-full border-2 border-orange-500 border-t-transparent animate-spin" />
          <p className="text-xs font-semibold text-slate-300">
            กำลังตรวจสอบสถานะการเข้าสู่ระบบ...
          </p>
        </div>
      </div>
    );
  }

  if (isCloudMode && !uid) {
    return (
      <>
        <LoginScreen onSignIn={signIn} />
        <ToastContainer />
      </>
    );
  }

  return (
    <>
      <div className="ambient-bg-glow" />
      <FxOverlayCanvas />

      <AppHeader
        currentTab={currentTab}
        syncStatus={syncStatus}
        syncLabel={syncLabel}
        stopwatchRunning={stopwatch.running}
        stopwatchSec={stopwatch.elapsedSec}
        isPaceAlertVisible={stopwatch.isPaceAlertVisible}
        onSelectTab={handleSelectTab}
        onToggleStopwatch={stopwatch.toggleStopwatch}
        onRequestResetStopwatch={handleRequestResetStopwatch}
        onRequestInstall={pwa.canInstall ? () => void pwa.openInstall() : undefined}
        onRequestSignOut={isCloudMode ? handleRequestSignOut : undefined}
      />

      <main className="max-w-xl mx-auto px-3.5 pt-3.5 space-y-4 relative z-10">
        {currentTab !== 'history' ? (
          <section className="space-y-4">
            <WorkoutHeroCard
              title={currentProgram.title}
              subtitle={currentProgram.subtitle}
              exerciseCount={dayExercises.length}
              stats={dailyStats}
              showAnimations={showAnimations}
              onToggleAllAnimations={handleToggleAllAnimations}
            />

            <RoutineSection
              key={`warmup-${activeDay}`}
              variant="warmup"
              steps={currentProgram.warmup}
              completedIds={completedRoutines}
              defaultOpen={false}
              accentColor={currentProgram.color}
              showAnimations={showAnimations}
              suspendAnimLoop={cinemaState.open}
              onOpenCinema={(exercise, phaseTime, speed, showVectors) =>
                setCinemaState({
                  open: true,
                  exercise,
                  phaseTime,
                  speed,
                  showVectors,
                })
              }
              onToggleStep={handleToggleRoutineStep}
              onStartTimer={handleStartRestTimer}
            />

            <div className="space-y-4">
              {dayExercises.map((ex, idx) => {
                const sets = workout.activeLogs[activeDay]?.[ex.id] ?? [];
                const isAnimOpen =
                  collapsedAnims[ex.id] !== undefined ? !collapsedAnims[ex.id] : showAnimations;

                return (
                  <ExerciseCard
                    key={ex.id}
                    exercise={ex}
                    index={idx}
                    accentColor={currentProgram.color}
                    sets={sets}
                    prevSets={workout.previousLogs[ex.id]}
                    pr={workout.prs[ex.id]}
                    isAnimOpen={isAnimOpen}
                    suspendAnimLoop={cinemaState.open}
                    onToggleAnim={() => handleToggleExerciseAnim(ex.id)}
                    onOpenCinema={(phaseTime, speed, showVectors) =>
                      setCinemaState({
                        open: true,
                        exercise: ex,
                        phaseTime,
                        speed,
                        showVectors,
                      })
                    }
                    onStartRest={handleStartRestTimer}
                    onRequestDeleteCustom={
                      ex.isCustom ? () => handleRequestDeleteCustom(ex) : undefined
                    }
                    onUpdateSetField={(setIdx, field, val) =>
                      workout.updateSetField(activeDay, ex.id, setIdx, field, val)
                    }
                    onStepWeight={(setIdx, delta) =>
                      workout.stepWeight(activeDay, ex.id, setIdx, delta)
                    }
                    onStepReps={(setIdx, delta) =>
                      workout.stepReps(activeDay, ex.id, setIdx, delta)
                    }
                    onToggleSetDone={(setIdx) => handleToggleSetDone(ex, setIdx)}
                    onAddSet={() => {
                      workout.addSet(activeDay, ex);
                      showToast('เพิ่มเซตใหม่แล้ว');
                    }}
                    onRemoveSet={(setIdx) => workout.removeSet(activeDay, ex.id, setIdx)}
                  />
                );
              })}
            </div>

            <RoutineSection
              key={`cooldown-${activeDay}`}
              variant="cooldown"
              steps={currentProgram.cooldown}
              completedIds={completedRoutines}
              defaultOpen={false}
              accentColor="#06b6d4"
              showAnimations={showAnimations}
              suspendAnimLoop={cinemaState.open}
              onOpenCinema={(exercise, phaseTime, speed, showVectors) =>
                setCinemaState({
                  open: true,
                  exercise,
                  phaseTime,
                  speed,
                  showVectors,
                })
              }
              onToggleStep={handleToggleRoutineStep}
              onStartTimer={handleStartRestTimer}
            />

            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setAddExerciseOpen(true)}
                className="flex-1 py-3.5 px-4 rounded-2xl bg-slate-900/85 hover:bg-slate-800/90 border border-dashed border-slate-600/80 text-slate-200 text-sm font-bold flex items-center justify-center gap-2 active:scale-[0.98] transition"
              >
                <PlusCircle className="w-4 h-4 accent-text" />
                <span>เพิ่มท่าฝึกเองในวันนี้</span>
              </button>

              <button
                type="button"
                onClick={handleRequestClearDayChecks}
                title="ล้างติ๊กถูกวันนี้"
                className="py-3.5 px-4 rounded-2xl bg-slate-900/80 hover:bg-slate-800 border border-slate-700/80 text-slate-400 hover:text-slate-200 text-xs font-bold flex items-center gap-1.5 active:scale-95 transition"
              >
                <Eraser className="w-3.5 h-3.5" />
                <span>รีเซ็ตเช็ก</span>
              </button>
            </div>
          </section>
        ) : (
          <HistoryDashboard
            history={workout.history}
            historyScope={workout.historyScope}
            selectedMonth={workout.selectedMonth}
            historyLoading={workout.historyLoading}
            prs={workout.prs}
            hasMissingSeedSessions={workout.hasMissingSeedSessions}
            onStepMonth={workout.stepHistoryMonth}
            onShowAllHistory={workout.showAllHistory}
            onShowMonthlyHistory={workout.showMonthlyHistory}
            onImportSeedHistory={async () => {
              const count = await workout.importSeedHistory();
              showToast(
                count > 0
                  ? `นำเข้าประวัติเดิม ${count} เซสชันเรียบร้อยแล้ว!`
                  : 'ประวัติเดิมครบทุกเซสชันแล้ว',
              );
            }}
            onRequestDeleteSession={handleRequestDeleteSession}
          />
        )}
      </main>

      <BottomActionBar
        visible={currentTab !== 'history'}
        restTimer={rest.restTimer}
        onOpenRestQuick={handleOpenRestQuick}
        onFinishWorkout={() => void handleFinishWorkout()}
      />

      <RestTimerModal
        open={rest.isOverlayOpen}
        restTimer={rest.restTimer}
        onToggleSound={rest.toggleSound}
        onRequestNotification={() => void rest.requestNotificationPermission()}
        onMinimize={rest.minimizeRestTimer}
        onAdjust={rest.adjustRestTimer}
        onTogglePause={rest.toggleRestPause}
        onSkip={rest.skipRestTimer}
        onConfirm={rest.confirmRestComplete}
      />

      <CinemaModal
        open={cinemaState.open}
        exercise={cinemaState.exercise}
        accentColor={currentProgram.color}
        initialPhaseTime={cinemaState.phaseTime}
        initialSpeed={cinemaState.speed}
        initialShowVectors={cinemaState.showVectors}
        onClose={() => setCinemaState((prev) => ({ ...prev, open: false }))}
      />

      <AddExerciseModal
        open={addExerciseOpen}
        day={activeDay}
        suggestedExercises={suggestedExercises}
        existingExerciseIds={existingExerciseIds}
        onClose={() => setAddExerciseOpen(false)}
        onSave={workout.saveCustomExercise}
      />

      <CelebrationModal
        open={celebrationState.open}
        day={celebrationState.day}
        totalVolume={celebrationState.totalVolume}
        completedSets={celebrationState.completedSets}
        durationSec={celebrationState.durationSec}
        newPRs={celebrationState.newPRs}
        onClose={() => setCelebrationState((prev) => ({ ...prev, open: false }))}
        onViewHistory={() => {
          setCelebrationState((prev) => ({ ...prev, open: false }));
          handleSelectTab('history');
        }}
      />

      <ConfirmModal
        open={confirmState.open}
        title={confirmState.title}
        message={confirmState.message}
        onConfirm={confirmState.onConfirm}
        onCancel={() => setConfirmState((prev) => ({ ...prev, open: false }))}
      />

      <IosInstallModal open={pwa.showIosGuide} onClose={pwa.closeIosGuide} />

      <ToastContainer />
    </>
  );
}
