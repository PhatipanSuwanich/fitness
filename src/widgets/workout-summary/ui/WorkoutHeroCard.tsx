import { useEffect, useRef, useState } from 'react';
import { Activity } from 'lucide-react';
import type { DailyStats } from '@/entities/workout';
import { easeInOutCubic, lerp } from '@/shared';

interface WorkoutHeroCardProps {
  title: string;
  subtitle: string;
  exerciseCount: number;
  stats: DailyStats;
  showAnimations: boolean;
  onToggleAllAnimations: () => void;
}

export function WorkoutHeroCard({
  title,
  subtitle,
  exerciseCount,
  stats,
  showAnimations,
  onToggleAllAnimations,
}: WorkoutHeroCardProps) {
  const [displayedVolume, setDisplayedVolume] = useState(stats.totalVolume);
  const displayedRef = useRef(stats.totalVolume);

  useEffect(() => {
    const startVol = displayedRef.current;
    const targetVol = stats.totalVolume;
    if (startVol === targetVol) return;

    const startTime = performance.now();
    const duration = 360;
    let rafId = 0;

    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      const val = Math.round(lerp(startVol, targetVol, easeInOutCubic(t)));
      displayedRef.current = val;
      setDisplayedVolume(val);
      if (t < 1) {
        rafId = requestAnimationFrame(step);
      }
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [stats.totalVolume]);

  return (
    <div className="glass-card rounded-3xl p-4 shadow-2xl relative overflow-hidden">
      <div className="absolute -right-10 -top-10 w-36 h-36 rounded-full accent-soft-bg blur-3xl pointer-events-none" />

      <div className="flex items-start justify-between gap-2 mb-3.5">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-display text-lg sm:text-xl font-extrabold text-white tracking-tight">
              {title}
            </h2>
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full accent-soft-bg accent-text border accent-border">
              {exerciseCount} ท่า
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">{subtitle}</p>
        </div>

        <button
          type="button"
          onClick={onToggleAllAnimations}
          className="text-[11px] font-bold px-2.5 py-1.5 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-slate-700/80 text-slate-200 flex items-center gap-1.5 active:scale-95 transition shrink-0"
        >
          <Activity className="w-3.5 h-3.5 accent-text" />
          <span>{showAnimations ? 'ซ่อนอนิเมชั่น' : 'แสดงอนิเมชั่น'}</span>
        </button>
      </div>

      <div className="grid grid-cols-3 gap-2 mb-3.5">
        <div className="bg-slate-950/65 rounded-2xl p-2.5 border border-slate-800/80">
          <div className="text-[10px] text-slate-400 font-medium">เซตที่สำเร็จ</div>
          <div className="text-sm sm:text-base font-extrabold tabular-nums text-white mt-0.5">
            <span className="accent-text">{stats.doneSets}</span>
            <span className="text-slate-500 text-xs"> / {stats.totalSets}</span>
          </div>
        </div>
        <div className="bg-slate-950/65 rounded-2xl p-2.5 border border-slate-800/80">
          <div className="text-[10px] text-slate-400 font-medium">Total Volume</div>
          <div className="text-sm sm:text-base font-extrabold tabular-nums text-white mt-0.5">
            <span>{displayedVolume.toLocaleString()}</span>{' '}
            <span className="text-slate-400 text-[11px] font-medium">kg</span>
          </div>
        </div>
        <div className="bg-slate-950/65 rounded-2xl p-2.5 border border-slate-800/80">
          <div className="text-[10px] text-slate-400 font-medium">ความคืบหน้า</div>
          <div className="text-sm sm:text-base font-extrabold tabular-nums accent-text mt-0.5">
            {stats.progressPercent}%
          </div>
        </div>
      </div>

      <div className="w-full h-2.5 bg-slate-950/90 rounded-full overflow-hidden border border-slate-800/80 p-0.5">
        <div
          className="h-full accent-bg rounded-full transition-all duration-500 ease-out shadow-[0_0_12px_var(--accent)]"
          style={{ width: `${stats.progressPercent}%` }}
        />
      </div>
    </div>
  );
}
