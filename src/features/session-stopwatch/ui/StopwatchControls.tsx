import { Pause, Play, RotateCcw } from 'lucide-react';
import { formatDuration } from '@/shared';

interface StopwatchControlsProps {
  running: boolean;
  elapsedSec: number;
  onToggle: () => void;
  onRequestReset: () => void;
}

export function StopwatchControls({
  running,
  elapsedSec,
  onToggle,
  onRequestReset,
}: StopwatchControlsProps) {
  return (
    <div className="flex items-center gap-1.5 bg-slate-900/90 border border-slate-700/70 rounded-xl px-2.5 py-1.5 shrink-0">
      <div className="text-right pr-1">
        <div className="text-[9px] font-semibold uppercase tracking-wider text-slate-400 leading-none">
          เวลาซ้อมรวม
        </div>
        <div className="text-sm sm:text-base font-extrabold tabular-nums text-white leading-tight mt-0.5">
          {formatDuration(elapsedSec)}
        </div>
      </div>

      <button
        type="button"
        onClick={onToggle}
        title="เริ่ม / พักเวลาซ้อม"
        className="w-8 h-8 rounded-lg accent-bg text-white flex items-center justify-center active:scale-90 transition shadow"
      >
        {running ? (
          <Pause className="w-4 h-4 fill-current" />
        ) : (
          <Play className="w-4 h-4 fill-current ml-0.5" />
        )}
      </button>

      <button
        type="button"
        onClick={onRequestReset}
        title="รีเซ็ตเวลา"
        className="w-7 h-8 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center active:scale-90 transition"
      >
        <RotateCcw className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
