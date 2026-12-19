import { useState, type MouseEvent } from 'react';
import type { WorkoutSet } from '@/entities/workout';
import { spawnMicroSparks } from '@/shared';

interface SetRowProps {
  index: number;
  set: WorkoutSet;
  prevSet?: { weight: string | number; reps: number | string };
  defaultReps: number;
  accentColor: string;
  canRemove: boolean;
  onUpdateField: (field: 'weight' | 'reps', value: string) => void;
  onStepWeight: (delta: number) => void;
  onStepReps: (delta: number) => void;
  onToggleDone: () => void;
  onRemove: () => void;
}

export function SetRow({
  index,
  set,
  prevSet,
  defaultReps,
  accentColor,
  canRemove,
  onUpdateField,
  onStepWeight,
  onStepReps,
  onToggleDone,
  onRemove,
}: SetRowProps) {
  const [justChecked, setJustChecked] = useState(false);

  const prevText =
    prevSet && prevSet.weight !== '' && prevSet.weight !== undefined
      ? `${prevSet.weight}×${prevSet.reps}`
      : '—';

  const handleCheckClick = (e: MouseEvent<HTMLButtonElement>) => {
    const willBeDone = !set.done;
    if (willBeDone) {
      setJustChecked(true);
      const rect = e.currentTarget.getBoundingClientRect();
      spawnMicroSparks(rect.left + rect.width / 2, rect.top + rect.height / 2, accentColor);
      setTimeout(() => setJustChecked(false), 680);
    }
    onToggleDone();
  };

  return (
    <div
      className={`set-row grid grid-cols-12 items-center gap-1 py-1.5 px-1.5 rounded-xl transition-all duration-300 ${
        justChecked ? 'set-row-shimmer' : ''
      } ${
        set.done
          ? 'accent-soft-bg border accent-border'
          : 'bg-slate-950/60 border border-slate-800/80'
      }`}
    >
      <div className="col-span-1 text-center">
        <span
          className={`text-xs font-extrabold tabular-nums ${
            set.done ? 'accent-text' : 'text-slate-400'
          }`}
        >
          {index + 1}
        </span>
      </div>

      <div className="col-span-2 text-center">
        <span className="text-[10px] sm:text-[11px] font-semibold tabular-nums text-slate-400">
          {prevText}
        </span>
      </div>

      <div className="col-span-4 flex items-center justify-center gap-0.5">
        <button
          type="button"
          onClick={() => onStepWeight(-2.5)}
          className="w-6 sm:w-7 h-9 rounded-lg bg-slate-800/90 hover:bg-slate-700 border border-slate-700 text-slate-300 font-bold text-xs flex items-center justify-center active:scale-90 transition shrink-0"
        >
          −
        </button>
        <input
          type="number"
          step="0.5"
          min="0"
          inputMode="decimal"
          placeholder={
            prevSet && prevSet.weight !== '' && prevSet.weight !== undefined
              ? String(prevSet.weight)
              : '0'
          }
          value={set.weight}
          onChange={(e) => onUpdateField('weight', e.target.value)}
          className="w-full min-w-[36px] h-9 bg-slate-950/90 border border-slate-700/80 focus:border-slate-400 rounded-lg text-center text-xs sm:text-sm font-bold tabular-nums text-white focus:outline-none"
        />
        <button
          type="button"
          onClick={() => onStepWeight(2.5)}
          className="w-6 sm:w-7 h-9 rounded-lg bg-slate-800/90 hover:bg-slate-700 border border-slate-700 text-slate-300 font-bold text-xs flex items-center justify-center active:scale-90 transition shrink-0"
        >
          +
        </button>
      </div>

      <div className="col-span-3 flex items-center justify-center gap-0.5">
        <button
          type="button"
          onClick={() => onStepReps(-1)}
          className="w-5 sm:w-6 h-9 rounded-lg bg-slate-800/80 hover:bg-slate-700 border border-slate-700/80 text-slate-300 font-bold text-xs flex items-center justify-center active:scale-90 transition shrink-0"
        >
          −
        </button>
        <input
          type="number"
          min="0"
          inputMode="numeric"
          placeholder={String(defaultReps || 10)}
          value={set.reps}
          onChange={(e) => onUpdateField('reps', e.target.value)}
          className="w-full min-w-[28px] h-9 bg-slate-950/90 border border-slate-700/80 focus:border-slate-400 rounded-lg text-center text-xs sm:text-sm font-bold tabular-nums text-white focus:outline-none"
        />
        <button
          type="button"
          onClick={() => onStepReps(1)}
          className="w-5 sm:w-6 h-9 rounded-lg bg-slate-800/80 hover:bg-slate-700 border border-slate-700/80 text-slate-300 font-bold text-xs flex items-center justify-center active:scale-90 transition shrink-0"
        >
          +
        </button>
      </div>

      <div className="col-span-2 flex items-center justify-end gap-0.5">
        <button
          type="button"
          onClick={handleCheckClick}
          aria-label={`จบเซตที่ ${index + 1}`}
          className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all active:scale-90 ${
            set.done
              ? `accent-bg text-white shadow-md ${justChecked ? 'check-pop' : ''}`
              : 'bg-slate-800 border border-slate-600 text-slate-500 hover:text-slate-300'
          }`}
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
            <path
              className={set.done ? 'check-path-draw' : ''}
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M5 13l4 4L19 7"
            />
          </svg>
        </button>
        {canRemove && (
          <button
            type="button"
            onClick={onRemove}
            title="ลบเซต"
            className="w-5 h-9 rounded-md text-slate-500 hover:text-rose-400 flex items-center justify-center text-[11px] transition"
          >
            ✕
          </button>
        )}
      </div>
    </div>
  );
}
