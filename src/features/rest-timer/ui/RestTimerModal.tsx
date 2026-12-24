import {
  AlertTriangle,
  Bell,
  BellOff,
  CheckCircle2,
  ChevronDown,
  Plus,
  Timer,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { clamp, formatDuration } from '@/shared';
import type { RestTimerState } from '../application/useRestTimer';

const RING_CIRC = 2 * Math.PI * 80; // 502.65

interface RestTimerModalProps {
  open: boolean;
  restTimer: RestTimerState;
  onToggleSound: () => void;
  onRequestNotification?: () => void;
  onMinimize: () => void;
  onAdjust: (delta: number) => void;
  onTogglePause: () => void;
  onSkip: () => void;
  onConfirm: () => void;
}

export function RestTimerModal({
  open,
  restTimer,
  onToggleSound,
  onRequestNotification,
  onMinimize,
  onAdjust,
  onTogglePause,
  onSkip,
  onConfirm,
}: RestTimerModalProps) {
  if (!open) return null;

  const isCompleted = restTimer.isCompleted;
  const isOvertime = isCompleted && restTimer.overtimeSec > 0;
  const isHeavyOvertime = isCompleted && restTimer.overtimeSec >= 30;
  const isUrgent = !isCompleted && restTimer.remainingSec > 0 && restTimer.remainingSec <= 5;

  const ratio = isCompleted
    ? 1
    : restTimer.totalSec > 0
      ? clamp(restTimer.remainingSec / restTimer.totalSec, 0, 1)
      : 0;
  const dashOffset = RING_CIRC * (1 - ratio);

  const ringStroke = isHeavyOvertime
    ? '#ef4444'
    : isOvertime
      ? '#f59e0b'
      : isCompleted
        ? '#10b981'
        : isUrgent
          ? '#ef4444'
          : 'var(--accent)';

  const statusText = isOvertime
    ? `พักรวม ${formatDuration(restTimer.totalSec + restTimer.overtimeSec)} (เป้า ${formatDuration(restTimer.totalSec)})`
    : isCompleted
      ? 'ครบเวลาพักแล้ว! กดยืนยันเพื่อลุยเซตต่อไป'
      : isUrgent
        ? 'เตรียมจับอุปกรณ์! อีกไม่กี่วินาที'
        : restTimer.paused
          ? 'หยุดเวลาพักชั่วคราว'
          : 'หายใจลึกๆ เตรียมลุยเซตต่อไป';

  const cardAlertClass = isCompleted
    ? 'rest-overtime border-amber-500/70'
    : isUrgent
      ? 'rest-urgent border-rose-500/70'
      : 'border-slate-700/80';

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/82 backdrop-blur-md flex items-end sm:items-center justify-center p-3.5"
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`w-full max-w-sm glass-card border rounded-3xl p-5 shadow-2xl animate-modal ${cardAlertClass}`}
      >
        <div className="flex items-center justify-between mb-2">
          <div className="min-w-0 pr-2">
            <div
              className={`text-[11px] font-extrabold uppercase tracking-wider flex items-center gap-1 ${
                isCompleted ? 'text-amber-400' : 'accent-text'
              }`}
            >
              <Timer className="w-3.5 h-3.5" />
              {isCompleted ? 'หมดเวลาพักแล้ว' : 'จับเวลาพักระหว่างเซต'}
            </div>
            <div className="text-sm font-bold text-white truncate mt-0.5">
              {restTimer.exerciseName || 'พักระหว่างเซต'}
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {onRequestNotification && restTimer.notificationPermission !== 'unsupported' && (
              <button
                type="button"
                onClick={onRequestNotification}
                title={
                  restTimer.notificationPermission === 'granted'
                    ? 'เปิดการแจ้งเตือนตอนสลับแอปแล้ว'
                    : 'เปิดการแจ้งเตือนตอนสลับแอป'
                }
                className={`w-9 h-9 rounded-xl bg-slate-800/90 border flex items-center justify-center active:scale-90 transition ${
                  restTimer.notificationPermission === 'granted'
                    ? 'accent-border accent-text'
                    : restTimer.notificationPermission === 'denied'
                      ? 'border-slate-700 text-rose-400/70'
                      : 'border-slate-700 text-slate-300'
                }`}
              >
                {restTimer.notificationPermission === 'denied' ? (
                  <BellOff className="w-4 h-4" />
                ) : (
                  <Bell className="w-4 h-4" />
                )}
              </button>
            )}
            <button
              type="button"
              onClick={onToggleSound}
              title={
                restTimer.soundEnabled
                  ? 'ปิดเสียง (สลับเป็นโหมดสั่นเมื่อใกล้หมดเวลา)'
                  : 'เปิดเสียงบี๊บ (ตอนนี้ใช้โหมดสั่นเมื่อใกล้หมดเวลา)'
              }
              aria-label={
                restTimer.soundEnabled
                  ? 'ปิดเสียง (สลับเป็นโหมดสั่นเมื่อใกล้หมดเวลา)'
                  : 'เปิดเสียงบี๊บ (ตอนนี้ใช้โหมดสั่นเมื่อใกล้หมดเวลา)'
              }
              className="w-9 h-9 rounded-xl bg-slate-800/90 border border-slate-700 text-slate-200 flex items-center justify-center active:scale-90 transition"
            >
              {restTimer.soundEnabled ? (
                <Volume2 className="w-4 h-4" />
              ) : (
                <VolumeX className="w-4 h-4 text-rose-400" />
              )}
            </button>
            <button
              type="button"
              onClick={onMinimize}
              title="ย่อเป็นปุ่มด้านล่าง"
              className="w-9 h-9 rounded-xl bg-slate-800/90 border border-slate-700 text-slate-300 flex items-center justify-center active:scale-90 transition"
            >
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>
        </div>

        {onRequestNotification && restTimer.notificationPermission === 'default' && !isCompleted && (
          <button
            type="button"
            onClick={onRequestNotification}
            className="w-full mt-2 mb-1 px-3 py-2 rounded-2xl bg-slate-800/85 hover:bg-slate-800 border border-slate-700/90 flex items-center justify-between gap-2 text-left active:scale-[0.99] transition"
          >
            <span className="flex items-center gap-2 text-[11px] font-bold text-slate-200">
              <Bell className="w-3.5 h-3.5 accent-text shrink-0" />
              <span>เปิดแจ้งเตือนเพื่อให้เตือนเมื่อสลับไปแอปอื่น</span>
            </span>
            <span className="text-[11px] font-extrabold accent-text shrink-0">เปิดเลย</span>
          </button>
        )}

        {isCompleted && (
          <div
            role="alert"
            className={`mt-2 mb-1 px-3 py-2 rounded-2xl border flex items-center gap-2 text-xs font-bold ${
              isHeavyOvertime
                ? 'bg-rose-500/15 border-rose-500/45 text-rose-200'
                : 'bg-amber-500/15 border-amber-500/45 text-amber-200'
            }`}
          >
            <AlertTriangle className="w-4 h-4 shrink-0 text-amber-400" />
            <span>
              {isOvertime
                ? 'ยังไม่กดยืนยัน — กำลังจับเวลาที่พักเกินมา'
                : 'ครบเวลาพักแล้ว! กดยืนยันเพื่อเริ่มเซตต่อไป'}
            </span>
          </div>
        )}

        <div className="relative w-56 h-56 mx-auto my-3 flex items-center justify-center">
          <div
            className={`rest-halo absolute inset-4 rounded-full blur-2xl pointer-events-none ${
              isHeavyOvertime
                ? 'bg-rose-500/25'
                : isOvertime
                  ? 'bg-amber-500/25'
                  : isCompleted
                    ? 'bg-emerald-500/25'
                    : 'accent-soft-bg'
            }`}
          />

          <svg className="w-full h-full -rotate-90 relative z-10" viewBox="0 0 200 200">
            <defs>
              <filter id="neonRingGlow" x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="3.5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            <circle
              cx="100"
              cy="100"
              r="92"
              fill="none"
              stroke="rgba(148,163,184,0.22)"
              strokeWidth="3"
              strokeDasharray="1.8 7.83"
            />
            <circle cx="100" cy="100" r="80" fill="none" stroke="#0f172a" strokeWidth="12" />
            <circle
              cx="100"
              cy="100"
              r="68"
              fill="none"
              stroke="rgba(148,163,184,0.10)"
              strokeWidth="1.5"
            />
            <circle
              cx="100"
              cy="100"
              r="80"
              fill="none"
              stroke={ringStroke}
              strokeWidth="11"
              strokeLinecap="round"
              strokeDasharray={RING_CIRC}
              strokeDashoffset={dashOffset}
              filter="url(#neonRingGlow)"
              className="transition-all duration-300 ease-linear"
            />
          </svg>

          <div className="absolute inset-0 flex flex-col items-center justify-center text-center z-20 px-6">
            {isOvertime && (
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-400 mb-0.5">
                พักเกินเวลา
              </span>
            )}
            <div
              className={`font-extrabold tabular-nums tracking-tight drop-shadow ${
                isOvertime
                  ? `text-4xl ${isHeavyOvertime ? 'text-rose-400' : 'text-amber-400'}`
                  : isCompleted
                    ? 'text-5xl text-emerald-400'
                    : isUrgent
                      ? 'text-5xl text-rose-400'
                      : 'text-5xl text-white'
              }`}
            >
              {isOvertime
                ? `+${formatDuration(restTimer.overtimeSec)}`
                : formatDuration(restTimer.remainingSec)}
            </div>
            <div className="text-[11px] font-semibold text-slate-300 mt-1.5 leading-snug">
              {statusText}
            </div>
          </div>
        </div>

        {isCompleted ? (
          <div className="space-y-2 mt-3">
            <button
              type="button"
              onClick={onConfirm}
              className="w-full py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-display font-extrabold text-sm shadow-lg shadow-emerald-500/30 flex items-center justify-center gap-2 active:scale-[0.98] transition"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>ยืนยัน / ลุยเซตต่อไป</span>
            </button>

            <button
              type="button"
              onClick={() => onAdjust(15)}
              className="w-full py-2.5 rounded-2xl bg-slate-800/90 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold text-xs flex items-center justify-center gap-1.5 active:scale-95 transition"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>ขอพักเพิ่ม +15 วิ</span>
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-3 gap-2 mt-3">
              <button
                type="button"
                onClick={() => onAdjust(-15)}
                className="py-3 rounded-2xl bg-slate-800/90 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold text-sm active:scale-95 transition"
              >
                -15 วิ
              </button>
              <button
                type="button"
                onClick={onTogglePause}
                className="py-3 rounded-2xl bg-slate-800/90 hover:bg-slate-700 border border-slate-700 text-white font-bold text-sm active:scale-95 transition"
              >
                {restTimer.paused ? 'เดินต่อ' : 'หยุดพัก'}
              </button>
              <button
                type="button"
                onClick={() => onAdjust(15)}
                className="py-3 rounded-2xl bg-slate-800/90 hover:bg-slate-700 border border-slate-700 text-slate-200 font-bold text-sm active:scale-95 transition"
              >
                +15 วิ
              </button>
            </div>

            <button
              type="button"
              onClick={onSkip}
              className="w-full mt-2.5 py-3 rounded-2xl accent-bg accent-glow text-white font-display font-extrabold text-sm flex items-center justify-center gap-1.5 active:scale-[0.98] transition"
            >
              <Zap className="w-4 h-4 fill-current" />
              <span>ข้ามเวลาพัก / ลุยเซตต่อไป</span>
            </button>
          </>
        )}
      </div>
    </div>
  );
}
