import { Award, Trophy } from 'lucide-react';
import type { WorkoutDay } from '@/entities/exercise';
import type { NewPRSummary } from '@/entities/personal-record';
import { formatDuration } from '@/shared';

interface CelebrationModalProps {
  open: boolean;
  day: WorkoutDay;
  totalVolume: number;
  completedSets: number;
  durationSec: number;
  newPRs: NewPRSummary[];
  onClose: () => void;
  onViewHistory: () => void;
}

export function CelebrationModal({
  open,
  day,
  totalVolume,
  completedSets,
  durationSec,
  newPRs,
  onClose,
  onViewHistory,
}: CelebrationModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/88 backdrop-blur-md flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md glass-card border border-slate-700 rounded-3xl p-6 shadow-2xl text-center space-y-4 animate-modal max-h-[90vh] overflow-y-auto">
        <div className="medal-perspective flex justify-center py-1">
          <div className="medal-3d w-20 h-20 rounded-full bg-gradient-to-br from-amber-300 via-yellow-500 to-amber-700 border-4 border-amber-200/80 flex items-center justify-center">
            <Trophy className="w-9 h-9 text-slate-950 stroke-[2.5]" />
          </div>
        </div>

        <div>
          <div className="inline-block text-xs font-extrabold uppercase tracking-wider px-3.5 py-1 rounded-full accent-bg text-white mb-2 shadow-lg">
            {day.toUpperCase()} DAY COMPLETE
          </div>
          <h2 className="font-display text-xl font-extrabold text-white">
            ยอดเยี่ยมมาก! ปิดจ็อบเรียบร้อย
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            อัปเดตน้ำหนักล่าสุดและสถิติลงคลาวด์เรียบร้อยแล้ว
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-3">
            <div className="text-[10px] text-slate-400">Total Volume</div>
            <div className="text-lg font-extrabold tabular-nums accent-text mt-0.5">
              {totalVolume.toLocaleString()}
            </div>
            <div className="text-[10px] text-slate-500">กิโลกรัม</div>
          </div>
          <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-3">
            <div className="text-[10px] text-slate-400">เซตที่สำเร็จ</div>
            <div className="text-lg font-extrabold tabular-nums text-white mt-0.5">
              {completedSets}
            </div>
            <div className="text-[10px] text-slate-500">เซต</div>
          </div>
          <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-3">
            <div className="text-[10px] text-slate-400">เวลาฝึก</div>
            <div className="text-lg font-extrabold tabular-nums text-white mt-0.5">
              {formatDuration(durationSec)}
            </div>
            <div className="text-[10px] text-slate-500">นาที</div>
          </div>
        </div>

        {newPRs.length > 0 && (
          <div className="bg-amber-500/15 border border-amber-400/45 rounded-2xl p-3.5 text-left space-y-2">
            <div className="flex items-center gap-1.5 text-amber-300 font-extrabold text-xs uppercase tracking-wider">
              <Award className="w-4 h-4" /> ทำลายสถิติใหม่ (NEW PR!)
            </div>
            <div className="space-y-1.5 text-xs text-amber-100">
              {newPRs.map((pr, idx) => (
                <div key={`${pr.name}_${idx}`}>
                  • {pr.name}: <span className="font-extrabold text-amber-300">{pr.maxWeight} kg</span>
                  {pr.prevMax ? ` (เดิม ${pr.prevMax} kg)` : ' (สถิติแรก!)'}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex gap-2.5 pt-1">
          <button
            type="button"
            onClick={onViewHistory}
            className="flex-1 py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-sm"
          >
            ดูประวัติ &amp; PR
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-3 rounded-2xl accent-bg text-white font-extrabold text-sm shadow-lg"
          >
            เสร็จสิ้น
          </button>
        </div>
      </div>
    </div>
  );
}
