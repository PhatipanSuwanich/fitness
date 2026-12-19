import type { WorkoutDay } from '@/entities/exercise';
import type { PersonalRecordMap } from '@/entities/personal-record';
import type { WorkoutSession } from '@/entities/workout';
import { formatDuration, formatThaiDate } from '@/shared';

export function formatSingleSessionForShare(session: WorkoutSession): string {
  const lines: string[] = [
    `${session.day.toUpperCase()} DAY — ${formatThaiDate(session.timestamp)}`,
    `Volume: ${Math.round(session.totalVolume || 0).toLocaleString()} kg | เซต: ${session.completedSets || 0} เซต | เวลา: ${formatDuration(session.durationSec || 0)}`,
  ];

  if (session.newPRs && session.newPRs.length > 0) {
    const prText = session.newPRs.map((p) => `${p.name} (${p.maxWeight}kg)`).join(', ');
    lines.push(`PR ใหม่ (${session.newPRs.length} ท่า): ${prText}`);
  }

  if (session.exercises && session.exercises.length > 0) {
    lines.push('');
    session.exercises.forEach((ex) => {
      const setsStr = ex.sets.map((s) => `${s.weight || 0}kg×${s.reps || 0}`).join(', ');
      lines.push(`- ${ex.name}: ${setsStr}`);
    });
  }

  return lines.join('\n');
}

export function formatHistorySummaryForShare(
  sessions: WorkoutSession[],
  prs: PersonalRecordMap,
  filter: 'all' | WorkoutDay,
): string {
  const filterLabel = filter === 'all' ? 'ทั้งหมด (PUSH / PULL / LEGS)' : filter.toUpperCase();
  const totalVolume = sessions.reduce((sum, s) => sum + (s.totalVolume || 0), 0);
  const prList = Object.values(prs)
    .filter((p) => filter === 'all' || p.day === filter)
    .sort((a, b) => (b.est1RM || b.maxWeight) - (a.est1RM || a.maxWeight));

  const lines: string[] = [
    `PPL PRO TRACKER — สรุปประวัติการซ้อม (${filterLabel})`,
    `จำนวนเซสชัน: ${sessions.length} เซสชัน | Volume สะสม: ${Math.round(totalVolume).toLocaleString()} kg | PR: ${prList.length} ท่า`,
  ];

  if (prList.length > 0) {
    lines.push('');
    lines.push('[สถิติสูงสุด PR & Est. 1RM]');
    prList.forEach((pr) => {
      lines.push(
        `- [${pr.day.toUpperCase()}] ${pr.name}: ${pr.maxWeight}kg × ${pr.repsAtMax} (Est. 1RM: ${Math.round(pr.est1RM || pr.maxWeight)}kg)`,
      );
    });
  }

  if (sessions.length > 0) {
    lines.push('');
    lines.push('[ประวัติแต่ละเซสชัน]');
    sessions.forEach((session, idx) => {
      if (idx > 0) lines.push('');
      lines.push(formatSingleSessionForShare(session));
    });
  }

  return lines.join('\n');
}
