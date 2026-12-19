import { Eye, EyeOff, Plus, Sparkles, Timer, Trash2 } from 'lucide-react';
import type { Exercise } from '@/entities/exercise';
import type { PersonalRecord } from '@/entities/personal-record';
import type { WorkoutSet } from '@/entities/workout';
import { ExerciseCanvasPanel, type AnimSpeed } from '@/features/kinematic-animation';
import { SetRow } from './SetRow';

interface ExerciseCardProps {
  exercise: Exercise;
  index: number;
  accentColor: string;
  sets: WorkoutSet[];
  prevSets?: Array<{ weight: string | number; reps: number | string }>;
  pr?: PersonalRecord;
  isAnimOpen: boolean;
  suspendAnimLoop?: boolean;
  onToggleAnim: () => void;
  onOpenCinema: (phaseTime: number, speed: AnimSpeed, showVectors: boolean) => void;
  onStartRest: (restSec: number, exName: string) => void;
  onRequestDeleteCustom?: () => void;
  onUpdateSetField: (idx: number, field: 'weight' | 'reps', value: string) => void;
  onStepWeight: (idx: number, delta: number) => void;
  onStepReps: (idx: number, delta: number) => void;
  onToggleSetDone: (idx: number) => void;
  onAddSet: () => void;
  onRemoveSet: (idx: number) => void;
}

export function ExerciseCard({
  exercise,
  index,
  accentColor,
  sets,
  prevSets,
  pr,
  isAnimOpen,
  suspendAnimLoop = false,
  onToggleAnim,
  onOpenCinema,
  onStartRest,
  onRequestDeleteCustom,
  onUpdateSetField,
  onStepWeight,
  onStepReps,
  onToggleSetDone,
  onAddSet,
  onRemoveSet,
}: ExerciseCardProps) {
  const doneInEx = sets.filter((s) => s.done).length;
  const allDone = doneInEx === sets.length && sets.length > 0;

  return (
    <div
      style={{ animationDelay: `${Math.min(index * 45, 320)}ms` }}
      className={`stagger-card glass-card rounded-3xl overflow-hidden shadow-xl transition-colors duration-300 ${
        allDone ? 'accent-border' : ''
      }`}
    >
      <div className="p-3.5 pb-2.5">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-start gap-2.5 min-w-0">
            <div
              className={`w-7 h-7 rounded-xl font-num font-extrabold text-xs flex items-center justify-center shrink-0 mt-0.5 tabular-nums transition-colors ${
                allDone
                  ? 'accent-bg text-white shadow'
                  : 'bg-slate-800/90 text-slate-300 border border-slate-700'
              }`}
            >
              {index + 1}
            </div>
            <div className="min-w-0">
              <h3 className="font-display text-sm sm:text-[15px] font-bold text-white leading-snug">
                {exercise.name}
              </h3>
              <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                    exercise.badgeStyle || 'bg-slate-700/60 text-slate-200 border-slate-600'
                  }`}
                >
                  {exercise.badge}
                </span>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-800/90 text-slate-300 border border-slate-700 tabular-nums">
                  {exercise.repsTarget}
                </span>
                <button
                  type="button"
                  onClick={() => onStartRest(exercise.restSec, exercise.name)}
                  className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-800/90 hover:bg-slate-700 text-slate-200 border border-slate-700 flex items-center gap-1 tabular-nums active:scale-95 transition"
                >
                  <Timer className="w-3 h-3 accent-text" /> พัก {exercise.restSec} วิ
                </button>
                {pr && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/35 tabular-nums">
                    🏆 PR {pr.maxWeight}kg
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={onToggleAnim}
              title="เปิด/ปิดอนิเมชั่นท่านี้"
              className="w-8 h-8 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-slate-700 flex items-center justify-center active:scale-90 transition"
            >
              {isAnimOpen ? (
                <Eye className="w-4 h-4 accent-text" />
              ) : (
                <EyeOff className="w-4 h-4 text-slate-500" />
              )}
            </button>
            {exercise.isCustom && onRequestDeleteCustom && (
              <button
                type="button"
                onClick={onRequestDeleteCustom}
                title="ลบท่าที่เพิ่มเอง"
                className="w-8 h-8 rounded-xl bg-slate-800/90 hover:bg-rose-500/20 border border-slate-700 text-slate-400 hover:text-rose-400 flex items-center justify-center transition"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {isAnimOpen && (
          <ExerciseCanvasPanel
            exercise={exercise}
            accentColor={accentColor}
            suspendLoop={suspendAnimLoop}
            onOpenCinema={onOpenCinema}
          />
        )}

        <div className="mt-2.5 bg-slate-950/70 border border-slate-800/80 rounded-xl px-3 py-2 flex items-start gap-2">
          <Sparkles className="w-3.5 h-3.5 accent-text shrink-0 mt-0.5" />
          <p className="text-[11px] sm:text-xs text-slate-300 leading-relaxed">
            {exercise.technique}
          </p>
        </div>
      </div>

      <div className="px-3.5 pb-3.5 space-y-1.5">
        <div className="grid grid-cols-12 gap-1 px-1.5 pt-1 text-[10px] font-bold text-slate-400 uppercase tracking-wide text-center">
          <div className="col-span-1">เซต</div>
          <div className="col-span-2">ล่าสุด</div>
          <div className="col-span-4">นน. (kg) ±2.5</div>
          <div className="col-span-3">ครั้ง ±1</div>
          <div className="col-span-2 text-right pr-1.5">เสร็จ</div>
        </div>

        <div className="space-y-1.5">
          {sets.map((s, idx) => (
            <SetRow
              key={`${exercise.id}_set_${idx}`}
              index={idx}
              set={s}
              prevSet={prevSets?.[idx]}
              defaultReps={exercise.defaultReps}
              accentColor={accentColor}
              canRemove={sets.length > 1}
              onUpdateField={(field, val) => onUpdateSetField(idx, field, val)}
              onStepWeight={(delta) => onStepWeight(idx, delta)}
              onStepReps={(delta) => onStepReps(idx, delta)}
              onToggleDone={() => onToggleSetDone(idx)}
              onRemove={() => onRemoveSet(idx)}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={onAddSet}
          className="w-full mt-1.5 py-2.5 rounded-xl bg-slate-800/65 hover:bg-slate-800 border border-slate-700/70 text-slate-300 hover:text-white text-xs font-bold flex items-center justify-center gap-1 active:scale-[0.99] transition"
        >
          <Plus className="w-3.5 h-3.5" /> เพิ่มเซต
        </button>
      </div>
    </div>
  );
}
