import { AlarmClock, Download, Dumbbell, LogOut } from 'lucide-react';
import type { TabKey } from '@/entities/exercise';
import type { SyncStatus } from '@/entities/workout';
import { StopwatchControls } from '@/features/session-stopwatch';

interface AppHeaderProps {
  currentTab: TabKey;
  syncStatus: SyncStatus;
  syncLabel: string;
  stopwatchRunning: boolean;
  stopwatchSec: number;
  isPaceAlertVisible: boolean;
  onSelectTab: (tab: TabKey) => void;
  onToggleStopwatch: () => void;
  onRequestResetStopwatch: () => void;
  onRequestInstall?: () => void;
  onRequestSignOut?: () => void;
}

const TAB_ITEMS: Array<{ key: TabKey; title: string; subtitle: string }> = [
  { key: 'push', title: 'PUSH', subtitle: 'อก•ไหล่•หลังแขน' },
  { key: 'pull', title: 'PULL', subtitle: 'หลัง•หน้าแขน' },
  { key: 'legs', title: 'LEGS', subtitle: 'ขา•ก้น•น่อง' },
  { key: 'history', title: 'ประวัติ & PR', subtitle: 'สถิติทั้งหมด' },
];

export function AppHeader({
  currentTab,
  syncStatus,
  syncLabel,
  stopwatchRunning,
  stopwatchSec,
  isPaceAlertVisible,
  onSelectTab,
  onToggleStopwatch,
  onRequestResetStopwatch,
  onRequestInstall,
  onRequestSignOut,
}: AppHeaderProps) {
  const tabIdx = TAB_ITEMS.findIndex((t) => t.key === currentTab);

  const dotClass =
    syncStatus === 'synced'
      ? 'bg-emerald-400 shadow-[0_0_8px_#34d399]'
      : syncStatus === 'saving' || syncStatus === 'connecting'
        ? 'bg-amber-400 animate-pulse'
        : syncStatus === 'error'
          ? 'bg-rose-500'
          : 'bg-sky-400';

  return (
    <header className="sticky top-0 z-40 safe-top bg-[#070d19]/88 backdrop-blur-xl border-b border-slate-800/80">
      <div className="max-w-xl mx-auto px-3.5 py-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl accent-bg accent-glow flex items-center justify-center shrink-0">
            <Dumbbell className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0">
            <h1 className="font-display text-sm sm:text-base font-extrabold tracking-tight text-white leading-tight truncate">
              PPL PRO TRACKER
            </h1>
            <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
              <span className={`w-2 h-2 rounded-full shrink-0 ${dotClass}`} />
              <span className="truncate">{syncLabel}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <StopwatchControls
            running={stopwatchRunning}
            elapsedSec={stopwatchSec}
            onToggle={onToggleStopwatch}
            onRequestReset={onRequestResetStopwatch}
          />
          {onRequestInstall && (
            <button
              type="button"
              onClick={onRequestInstall}
              title="ติดตั้งแอปลงมือถือ"
              aria-label="ติดตั้งแอปลงมือถือ"
              className="w-8 h-9 rounded-xl bg-slate-900/90 hover:bg-orange-500/20 border border-slate-700/70 text-orange-300 flex items-center justify-center active:scale-90 transition shrink-0"
            >
              <Download className="w-4 h-4" />
            </button>
          )}
          {onRequestSignOut && (
            <button
              type="button"
              onClick={onRequestSignOut}
              title="ออกจากระบบ"
              aria-label="ออกจากระบบ"
              className="w-8 h-9 rounded-xl bg-slate-900/90 hover:bg-rose-500/20 border border-slate-700/70 text-slate-400 hover:text-rose-300 flex items-center justify-center active:scale-90 transition shrink-0"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {isPaceAlertVisible && (
        <div className="bg-amber-500/15 border-t border-amber-500/30 px-3 py-1.5 text-center text-[11px] text-amber-300 font-semibold flex items-center justify-center gap-1.5">
          <AlarmClock className="w-3.5 h-3.5" />
          <span>ครบกรอบเวลาซ้อม 45 นาทีแล้ว เร่งปิดเซตสุดท้ายเพื่อคุมระดับ Cortisol ได้เลยครับ!</span>
        </div>
      )}

      <nav className="max-w-xl mx-auto px-3 pb-2.5 pt-1">
        <div className="relative grid grid-cols-4 bg-slate-900/95 p-1 rounded-2xl border border-slate-800/90">
          <div
            id="navSlidingPill"
            className="absolute top-1 bottom-1 left-1 w-[calc(25%-2px)] rounded-xl accent-bg pointer-events-none"
            style={{ transform: `translateX(${Math.max(0, tabIdx) * 100}%)` }}
          />

          {TAB_ITEMS.map((tab) => {
            const active = tab.key === currentTab;
            const activeTextClass =
              tab.key === 'legs' || tab.key === 'pull' ? 'text-slate-950' : 'text-white';
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => onSelectTab(tab.key)}
                className={`relative z-10 py-2 px-1 rounded-xl text-xs sm:text-sm font-display font-bold transition-colors flex flex-col items-center justify-center leading-tight ${
                  active ? activeTextClass : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <span>{tab.title}</span>
                <span className="text-[10px] font-sans font-medium opacity-85 mt-0.5">
                  {tab.subtitle}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </header>
  );
}
