import { BellRing, CheckCircle2, Timer } from 'lucide-react';
import type { RestTimerState } from '@/features/rest-timer';
import { clamp, formatDuration } from '@/shared';

interface BottomActionBarProps {
  visible: boolean;
  restTimer: RestTimerState;
  onOpenRestQuick: () => void;
  onFinishWorkout: () => void;
}

export function BottomActionBar({
  visible,
  restTimer,
  onOpenRestQuick,
  onFinishWorkout,
}: BottomActionBarProps) {
  if (!visible) return null;

  const isCompleted = restTimer.isCompleted;
  const isOvertime = isCompleted && restTimer.overtimeSec > 0;

  const ratio = isCompleted
    ? 100
    : restTimer.active && restTimer.totalSec > 0
      ? clamp(restTimer.remainingSec / restTimer.totalSec, 0, 1) * 100
      : 0;

  const restLabel = isOvertime
    ? `เกิน +${formatDuration(restTimer.overtimeSec)}`
    : isCompleted
      ? 'ครบเวลา! ยืนยัน'
      : restTimer.active
        ? `พัก ${formatDuration(restTimer.remainingSec)}`
        : 'พักเซต';

  return (
    <div className="fixed bottom-0 inset-x-0 z-30 safe-bottom bg-gradient-to-t from-[#070d19] via-[#070d19]/95 to-transparent pt-5 px-3.5 pointer-events-none">
      <div className="max-w-xl mx-auto flex items-center gap-2.5 pointer-events-auto">
        <button
          type="button"
          onClick={onOpenRestQuick}
          className={`relative h-12 px-3.5 rounded-2xl font-bold text-xs flex items-center gap-2 shadow-2xl active:scale-95 transition shrink-0 overflow-hidden border ${
            isCompleted
              ? 'bg-amber-950/90 border-amber-500/80 text-amber-200 rest-overtime'
              : 'bg-slate-900/95 border-slate-600/80 text-white'
          }`}
        >
          <div
            className={`absolute bottom-0 left-0 h-1 transition-all duration-300 ${
              isCompleted ? 'bg-amber-400' : 'accent-bg'
            }`}
            style={{ width: `${ratio}%` }}
          />
          {isCompleted ? (
            <BellRing className="w-4 h-4 text-amber-400" />
          ) : (
            <Timer className="w-4 h-4 accent-text" />
          )}
          <span className="tabular-nums font-bold">{restLabel}</span>
        </button>

        <button
          type="button"
          onClick={onFinishWorkout}
          className="flex-1 h-12 rounded-2xl accent-bg accent-glow text-white font-display font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 shadow-2xl active:scale-[0.98] transition"
        >
          <CheckCircle2 className="w-5 h-5" />
          <span>จบการฝึก &amp; บันทึกเซสชัน</span>
        </button>
      </div>
    </div>
  );
}
