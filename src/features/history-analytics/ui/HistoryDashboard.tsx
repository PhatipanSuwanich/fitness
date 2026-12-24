import { useState } from 'react';
import {
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Database,
  History,
  Share2,
  Trash2,
  Trophy,
} from 'lucide-react';
import type { WorkoutDay } from '@/entities/exercise';
import type { PersonalRecordMap } from '@/entities/personal-record';
import {
  formatThaiMonthYear,
  isFutureMonthSelection,
  shiftMonthSelection,
  type MonthSelection,
  type WorkoutSession,
} from '@/entities/workout';
import { copyToClipboard, formatDuration, formatThaiDate, showToast } from '@/shared';
import {
  formatHistorySummaryForShare,
  formatSingleSessionForShare,
} from '../domain/formatShareText';

interface HistoryDashboardProps {
  history: WorkoutSession[];
  historyScope: 'month' | 'all';
  selectedMonth: MonthSelection;
  historyLoading?: boolean;
  prs: PersonalRecordMap;
  hasMissingSeedSessions?: boolean;
  onStepMonth: (deltaMonths: number) => void;
  onShowAllHistory: () => void;
  onShowMonthlyHistory: () => void;
  onImportSeedHistory?: () => Promise<void>;
  onRequestDeleteSession: (sessionId: string) => void;
}

type SubTab = 'sessions' | 'prs';
type DayFilter = 'all' | WorkoutDay;

export function HistoryDashboard({
  history,
  historyScope,
  selectedMonth,
  historyLoading = false,
  prs,
  hasMissingSeedSessions = false,
  onStepMonth,
  onShowAllHistory,
  onShowMonthlyHistory,
  onImportSeedHistory,
  onRequestDeleteSession,
}: HistoryDashboardProps) {
  const [subTab, setSubTab] = useState<SubTab>('sessions');
  const [filter, setFilter] = useState<DayFilter>('all');
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [copiedSessionId, setCopiedSessionId] = useState<string | null>(null);
  const [importingSeed, setImportingSeed] = useState(false);

  const totalSessions = history.length;
  const scopedVolume = history.reduce((sum, h) => sum + (h.totalVolume || 0), 0);
  const prEntries = Object.values(prs);
  const canGoNextMonth = !isFutureMonthSelection(shiftMonthSelection(selectedMonth, 1));
  const selectedMonthLabel = formatThaiMonthYear(selectedMonth);

  const filteredHistory =
    filter === 'all' ? history : history.filter((item) => item.day === filter);

  const filteredPRs = (
    filter === 'all' ? prEntries : prEntries.filter((p) => p.day === filter)
  ).sort((a, b) => (b.est1RM || b.maxWeight || 0) - (a.est1RM || a.maxWeight || 0));

  const badgeMap: Record<WorkoutDay, string> = {
    push: 'bg-orange-500/20 text-orange-300 border-orange-500/40',
    pull: 'bg-sky-500/20 text-sky-300 border-sky-500/40',
    legs: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
  };

  const dotColor: Record<WorkoutDay, string> = {
    push: 'bg-orange-500',
    pull: 'bg-sky-500',
    legs: 'bg-emerald-500',
  };

  const handleCopySummary = async () => {
    const text = formatHistorySummaryForShare(filteredHistory, prs, filter);
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopiedSummary(true);
      showToast('คัดลอกประวัติลง Clipboard แล้ว พร้อมส่งให้เพื่อนหรือ AI!');
      setTimeout(() => setCopiedSummary(false), 2000);
    } else {
      showToast('ไม่สามารถคัดลอกลง Clipboard ได้');
    }
  };

  const handleCopySession = async (session: WorkoutSession, key: string) => {
    const text = formatSingleSessionForShare(session);
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopiedSessionId(key);
      showToast('คัดลอกเซสชันนี้ลง Clipboard แล้ว!');
      setTimeout(() => setCopiedSessionId(null), 1800);
    } else {
      showToast('ไม่สามารถคัดลอกลง Clipboard ได้');
    }
  };

  const handleImportClick = async () => {
    if (!onImportSeedHistory || importingSeed) return;
    setImportingSeed(true);
    try {
      await onImportSeedHistory();
    } finally {
      setImportingSeed(false);
    }
  };

  return (
    <section className="space-y-4">
      <div className="glass-card rounded-2xl p-2.5 flex items-center justify-between gap-2">
        {historyScope === 'month' ? (
          <>
            <div className="flex items-center gap-1.5 min-w-0">
              <button
                type="button"
                onClick={() => onStepMonth(-1)}
                aria-label="เดือนก่อนหน้า"
                title="เดือนก่อนหน้า"
                className="w-8 h-8 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-slate-700 text-slate-200 flex items-center justify-center active:scale-95 transition shrink-0"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div className="px-2 min-w-0">
                <div className="text-[10px] uppercase tracking-wider text-purple-300/80 font-bold leading-none">
                  ประวัติรายเดือน
                </div>
                <div className="text-xs sm:text-sm font-extrabold text-white truncate mt-0.5">
                  {selectedMonthLabel}
                </div>
              </div>
              <button
                type="button"
                disabled={!canGoNextMonth}
                onClick={() => onStepMonth(1)}
                aria-label="เดือนถัดไป"
                title="เดือนถัดไป"
                className="w-8 h-8 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-slate-700 text-slate-200 flex items-center justify-center active:scale-95 transition shrink-0 disabled:opacity-35 disabled:pointer-events-none"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={onShowAllHistory}
              className="py-2 px-3 rounded-xl bg-purple-600/25 hover:bg-purple-600/35 border border-purple-500/45 text-purple-200 text-xs font-bold flex items-center gap-1.5 active:scale-95 transition shrink-0"
            >
              <History className="w-3.5 h-3.5" />
              <span>ดูทั้งหมด</span>
            </button>
          </>
        ) : (
          <>
            <div className="flex items-center gap-2 px-1.5 min-w-0">
              <History className="w-4 h-4 text-purple-400 shrink-0" />
              <div className="min-w-0">
                <div className="text-[10px] uppercase tracking-wider text-purple-300/80 font-bold leading-none">
                  โหมดแสดงผล
                </div>
                <div className="text-xs sm:text-sm font-extrabold text-white truncate mt-0.5">
                  ประวัติทั้งหมด
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onShowMonthlyHistory}
              className="py-2 px-3 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-slate-600/80 text-slate-200 text-xs font-bold flex items-center gap-1.5 active:scale-95 transition shrink-0"
            >
              <CalendarDays className="w-3.5 h-3.5 text-purple-300" />
              <span>ดูรายเดือน</span>
            </button>
          </>
        )}
      </div>

      <div className="grid grid-cols-3 gap-2.5">
        <div className="glass-card rounded-2xl p-3.5 text-center">
          <div className="text-[11px] text-slate-400">
            {historyScope === 'month' ? 'ซ้อมเดือนนี้' : 'ซ้อมทั้งหมด'}
          </div>
          <div className="text-xl font-extrabold tabular-nums text-white mt-1">
            {totalSessions.toLocaleString()}
          </div>
          <div className="text-[10px] text-purple-400 font-semibold">เซสชัน</div>
        </div>
        <div className="glass-card rounded-2xl p-3.5 text-center">
          <div className="text-[11px] text-slate-400">
            {historyScope === 'month' ? 'Volume เดือนนี้' : 'Volume สะสม'}
          </div>
          <div className="text-xl font-extrabold tabular-nums text-white mt-1">
            {Math.round(scopedVolume).toLocaleString()}
          </div>
          <div className="text-[10px] text-purple-400 font-semibold">กิโลกรัม</div>
        </div>
        <div className="glass-card rounded-2xl p-3.5 text-center">
          <div className="text-[11px] text-slate-400">สถิติ PR</div>
          <div className="text-xl font-extrabold tabular-nums text-amber-400 mt-1">
            {prEntries.length}
          </div>
          <div className="text-[10px] text-amber-300/80 font-semibold">ท่าฝึก</div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => void handleCopySummary()}
          className="flex-1 py-2.5 px-3.5 rounded-2xl bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/45 text-purple-200 text-xs font-bold flex items-center justify-center gap-2 active:scale-[0.98] transition"
        >
          {copiedSummary ? (
            <>
              <Check className="w-4 h-4 text-emerald-400" />
              <span className="text-emerald-300">คัดลอกลง Clipboard แล้ว!</span>
            </>
          ) : (
            <>
              <Share2 className="w-4 h-4 text-purple-300" />
              <span>แชร์ประวัติ (Copy ส่งเพื่อน / AI)</span>
            </>
          )}
        </button>

        {hasMissingSeedSessions && onImportSeedHistory && (
          <button
            type="button"
            disabled={importingSeed}
            onClick={() => void handleImportClick()}
            className="py-2.5 px-3 rounded-2xl bg-slate-800/90 hover:bg-slate-700 border border-slate-600/80 text-slate-200 text-xs font-bold flex items-center gap-1.5 active:scale-95 transition shrink-0 disabled:opacity-60"
            title="นำเข้าประวัติเดิมที่ให้ไว้ 7 เซสชัน"
          >
            <Database className="w-3.5 h-3.5 text-amber-400" />
            <span>{importingSeed ? 'กำลังนำเข้า...' : 'นำเข้า 7 เซสชัน'}</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-2 bg-slate-900/90 p-1 rounded-2xl border border-slate-800">
        <button
          type="button"
          onClick={() => setSubTab('sessions')}
          className={`py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${
            subTab === 'sessions'
              ? 'bg-purple-600 text-white shadow'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <CalendarDays className="w-3.5 h-3.5" /> ประวัติการซ้อม
        </button>
        <button
          type="button"
          onClick={() => setSubTab('prs')}
          className={`py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 ${
            subTab === 'prs'
              ? 'bg-amber-500 text-slate-950 shadow'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          <Trophy className="w-3.5 h-3.5" /> สถิติสูงสุด (PR & 1RM)
        </button>
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {(
          [
            { key: 'all', label: 'ทั้งหมด', cls: 'bg-slate-700 text-white' },
            {
              key: 'push',
              label: 'PUSH',
              cls: 'bg-orange-500/15 text-orange-300 border border-orange-500/35',
            },
            {
              key: 'pull',
              label: 'PULL',
              cls: 'bg-sky-500/15 text-sky-300 border border-sky-500/35',
            },
            {
              key: 'legs',
              label: 'LEGS',
              cls: 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/35',
            },
          ] as const
        ).map((pill) => (
          <button
            key={pill.key}
            type="button"
            onClick={() => setFilter(pill.key)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold shrink-0 transition ${pill.cls} ${
              filter === pill.key ? 'ring-2 ring-white/80' : ''
            }`}
          >
            {pill.label}
          </button>
        ))}
      </div>

      {subTab === 'sessions' ? (
        <div className="space-y-3">
          {historyLoading ? (
            <div className="glass-card rounded-2xl p-8 text-center space-y-2">
              <div className="w-6 h-6 mx-auto rounded-full border-2 border-purple-500 border-t-transparent animate-spin" />
              <div className="text-xs font-semibold text-slate-300">กำลังโหลดประวัติการซ้อม...</div>
            </div>
          ) : filteredHistory.length === 0 ? (
            <div className="glass-card rounded-2xl p-8 text-center space-y-2.5">
              <div className="text-3xl">📋</div>
              <div className="text-sm font-bold text-slate-200">
                {historyScope === 'month'
                  ? `ยังไม่มีประวัติการซ้อมในเดือน${selectedMonthLabel}`
                  : 'ยังไม่มีประวัติการซ้อมในหมวดนี้'}
              </div>
              <p className="text-xs text-slate-400">
                {historyScope === 'month'
                  ? 'เลื่อนดูเดือนก่อนหน้า หรือกดปุ่มด้านล่างเพื่อดูประวัติทั้งหมดครับ'
                  : 'ติ๊กจบเซตแล้วกดปุ่ม "จบการฝึก & บันทึกเซสชัน" เพื่อเริ่มเก็บสถิติครับ'}
              </p>
              {historyScope === 'month' && (
                <button
                  type="button"
                  onClick={onShowAllHistory}
                  className="mt-1 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-purple-600/25 hover:bg-purple-600/35 border border-purple-500/45 text-purple-200 text-xs font-bold active:scale-95 transition"
                >
                  <History className="w-3.5 h-3.5" />
                  <span>ดูประวัติทั้งหมด</span>
                </button>
              )}
            </div>
          ) : (
            <>
              {filteredHistory.map((item, index) => {
              const rowKey = item.docId ?? `${item.timestamp}_${index}`;
              const isCopied = copiedSessionId === rowKey;
              return (
                <div key={rowKey} className="glass-card rounded-2xl p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`text-[11px] font-extrabold uppercase px-2.5 py-0.5 rounded-full border ${
                            badgeMap[item.day] ?? ''
                          }`}
                        >
                          {item.day}
                        </span>
                        <span className="text-xs text-slate-400">
                          {formatThaiDate(item.timestamp)}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 mt-2 text-xs text-slate-200 font-semibold tabular-nums">
                        <span>🏋️ {Math.round(item.totalVolume || 0).toLocaleString()} kg</span>
                        <span>✅ {item.completedSets || 0} เซต</span>
                        <span>⏱️ {formatDuration(item.durationSec || 0)}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => void handleCopySession(item, rowKey)}
                        title="คัดลอกเซสชันนี้"
                        aria-label="คัดลอกเซสชันนี้"
                        className="w-8 h-8 rounded-xl bg-slate-800 hover:bg-purple-500/20 text-slate-400 hover:text-purple-300 flex items-center justify-center transition"
                      >
                        {isCopied ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                      {item.docId && (
                        <button
                          type="button"
                          onClick={() => onRequestDeleteSession(item.docId!)}
                          title="ลบเซสชันนี้"
                          aria-label="ลบเซสชันนี้"
                          className="w-8 h-8 rounded-xl bg-slate-800 hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 flex items-center justify-center transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  {item.newPRs && item.newPRs.length > 0 && (
                    <div className="bg-amber-500/12 border border-amber-500/35 rounded-xl px-3 py-1.5 text-[11px] text-amber-300 font-semibold">
                      🏆 ทำลาย PR {item.newPRs.length} ท่า:{' '}
                      {item.newPRs.map((p) => `${p.name} (${p.maxWeight}kg)`).join(', ')}
                    </div>
                  )}

                  {item.exercises && item.exercises.length > 0 && (
                    <details className="group">
                      <summary className="text-xs font-bold text-purple-400 cursor-pointer list-none flex items-center gap-1">
                        <span>ดูรายละเอียดแต่ละท่า ({item.exercises.length} ท่า)</span>
                        <span className="group-open:rotate-180 transition-transform">▾</span>
                      </summary>
                      <div className="mt-2 pt-2 border-t border-slate-800">
                        {item.exercises.map((ex) => (
                          <div
                            key={ex.id}
                            className="flex flex-col py-1.5 border-b border-slate-800/80 last:border-0"
                          >
                            <span className="text-xs font-bold text-slate-200">{ex.name}</span>
                            <span className="text-[11px] text-slate-400 tabular-nums mt-0.5">
                              {ex.sets.map((s) => `${s.weight || 0}kg×${s.reps || 0}`).join(' , ')}
                            </span>
                          </div>
                        ))}
                      </div>
                    </details>
                  )}
                </div>
              );
            })}

              {historyScope === 'month' && (
                <button
                  type="button"
                  onClick={onShowAllHistory}
                  className="w-full py-3 rounded-2xl bg-slate-900/85 hover:bg-slate-800 border border-slate-700/80 text-purple-200 text-xs font-bold flex items-center justify-center gap-2 active:scale-[0.98] transition"
                >
                  <History className="w-4 h-4 text-purple-400" />
                  <span>ดูประวัติทั้งหมด</span>
                </button>
              )}
            </>
          )}
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredPRs.length === 0 ? (
            <div className="glass-card rounded-2xl p-8 text-center space-y-2">
              <div className="text-3xl">🏆</div>
              <div className="text-sm font-bold text-slate-200">ยังไม่มีสถิติ PR ที่บันทึกไว้</div>
              <p className="text-xs text-slate-400">
                กรอกน้ำหนักและกดจบเซสชัน ระบบจะคำนวณสถิติสูงสุดและ Epley Est. 1RM ให้อัตโนมัติครับ
              </p>
            </div>
          ) : (
            filteredPRs.map((pr) => (
              <div
                key={pr.exerciseId}
                className="glass-card rounded-2xl p-3.5 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-2.5 h-2.5 rounded-full ${
                        dotColor[pr.day] ?? 'bg-slate-400'
                      } shrink-0`}
                    />
                    <h4 className="font-display text-xs sm:text-sm font-bold text-white truncate">
                      {pr.name}
                    </h4>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1 tabular-nums">
                    Est. 1RM (Epley):{' '}
                    <span className="text-amber-300 font-bold">
                      {Math.round(pr.est1RM || pr.maxWeight)} kg
                    </span>{' '}
                    • {formatThaiDate(pr.date)}
                  </div>
                </div>
                <div className="text-right shrink-0 bg-amber-500/15 border border-amber-500/35 rounded-xl px-3 py-1.5">
                  <div className="text-base font-extrabold tabular-nums text-amber-300 leading-none">
                    {pr.maxWeight} <span className="text-[10px] font-semibold">kg</span>
                  </div>
                  <div className="text-[10px] text-amber-200/80 tabular-nums mt-0.5">
                    × {pr.repsAtMax} ครั้ง
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </section>
  );
}
