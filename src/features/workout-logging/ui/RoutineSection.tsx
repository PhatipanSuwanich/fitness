import { useState } from 'react';
import { Check, ChevronDown, Flame, Timer, Wind, Youtube } from 'lucide-react';
import { getExerciseYoutubeUrl, type RoutineStep } from '@/entities/exercise';

interface RoutineSectionProps {
  variant: 'warmup' | 'cooldown';
  steps: RoutineStep[];
  completedIds: Record<string, boolean>;
  defaultOpen?: boolean;
  onToggleStep: (stepId: string) => void;
  onStartTimer: (sec: number, label: string) => void;
}

export function RoutineSection({
  variant,
  steps,
  completedIds,
  defaultOpen = false,
  onToggleStep,
  onStartTimer,
}: RoutineSectionProps) {
  const [open, setOpen] = useState(defaultOpen);

  if (steps.length === 0) return null;

  const isWarmup = variant === 'warmup';
  const doneCount = steps.filter((step) => completedIds[step.id]).length;
  const allDone = doneCount === steps.length;

  const headerTitle = isWarmup ? 'วอร์มก่อนฝึก' : 'ยืดเหยียดหลังฝึก';
  const headerSubtitle = isWarmup
    ? 'ปลุกข้อต่อและกล้ามเนื้อ • ~5 นาที'
    : 'คลายกล้ามเนื้อและลดอาการตึง • ~5 นาที';

  const iconBoxClass = isWarmup
    ? 'bg-amber-500/20 text-amber-300 border-amber-500/35'
    : 'bg-cyan-500/20 text-cyan-300 border-cyan-500/35';
  const pillClass = allDone
    ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
    : isWarmup
      ? 'bg-amber-500/15 text-amber-300 border-amber-500/35'
      : 'bg-cyan-500/15 text-cyan-300 border-cyan-500/35';
  const activeCheckClass = isWarmup
    ? 'bg-amber-500 text-slate-950 border-amber-400'
    : 'bg-cyan-500 text-slate-950 border-cyan-400';

  return (
    <div
      className={`glass-card rounded-3xl overflow-hidden shadow-xl transition-colors border ${
        allDone
          ? 'border-emerald-500/40'
          : isWarmup
            ? 'border-amber-500/25'
            : 'border-cyan-500/25'
      }`}
    >
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="w-full p-3.5 flex items-center justify-between gap-2 text-left active:bg-slate-800/30 transition"
        aria-expanded={open}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${iconBoxClass}`}
          >
            {isWarmup ? <Flame className="w-4 h-4" /> : <Wind className="w-4 h-4" />}
          </div>
          <div className="min-w-0">
            <div className="font-display text-sm font-extrabold text-white leading-tight">
              {headerTitle}
            </div>
            <div className="text-[11px] text-slate-400 truncate mt-0.5">{headerSubtitle}</div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span
            className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full border tabular-nums ${pillClass}`}
          >
            {doneCount} / {steps.length}
          </span>
          <ChevronDown
            className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${
              open ? 'rotate-180' : ''
            }`}
          />
        </div>
      </button>

      {open && (
        <div className="px-3.5 pb-3.5 space-y-2 border-t border-slate-800/80 pt-3">
          {steps.map((step) => {
            const done = Boolean(completedIds[step.id]);
            const youtubeUrl = getExerciseYoutubeUrl({
              name: step.name,
              youtubeQuery: step.youtubeQuery,
            });

            return (
              <div
                key={step.id}
                className={`rounded-2xl p-2.5 border transition-colors ${
                  done
                    ? 'bg-slate-900/50 border-slate-700/70 opacity-75'
                    : 'bg-slate-950/65 border-slate-800/80'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  <button
                    type="button"
                    onClick={() => onToggleStep(step.id)}
                    aria-label={`${done ? 'ยกเลิก' : 'ทำแล้ว'}: ${step.name}`}
                    className={`w-7 h-7 rounded-xl border flex items-center justify-center shrink-0 mt-0.5 active:scale-90 transition ${
                      done
                        ? activeCheckClass
                        : 'bg-slate-800 border-slate-600 text-slate-500 hover:text-slate-300'
                    }`}
                  >
                    <Check className="w-4 h-4 stroke-[3]" />
                  </button>

                  <div className="min-w-0 flex-1 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`text-xs sm:text-[13px] font-bold leading-snug ${
                          done ? 'text-slate-400 line-through' : 'text-white'
                        }`}
                      >
                        {step.name}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-800/90 text-slate-300 border border-slate-700">
                        {step.focus}
                      </span>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-900 text-slate-300 border border-slate-700/80 tabular-nums">
                        {step.duration}
                      </span>
                      {step.timerSec && (
                        <button
                          type="button"
                          onClick={() => onStartTimer(step.timerSec!, step.name)}
                          className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 flex items-center gap-1 tabular-nums active:scale-95 transition"
                        >
                          <Timer className="w-3 h-3 accent-text" />
                          <span>จับเวลา {step.timerSec} วิ</span>
                        </button>
                      )}
                      <a
                        href={youtubeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/35 flex items-center gap-1 active:scale-95 transition"
                        title="ดูคลิปสอนสั้นๆ ใน YouTube"
                      >
                        <Youtube className="w-3 h-3 text-rose-400" />
                        <span>คลิปสั้น</span>
                      </a>
                    </div>

                    <p className="text-[11px] text-slate-400 leading-relaxed">{step.cue}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
