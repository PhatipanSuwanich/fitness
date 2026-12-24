export interface MonthSelection {
  year: number;
  monthIndex: number; // 0-11
}

export interface TimestampRange {
  startTimestamp: number;
  endTimestamp: number;
}

export function getCurrentMonthSelection(nowMs = Date.now()): MonthSelection {
  const d = new Date(nowMs);
  return {
    year: d.getFullYear(),
    monthIndex: d.getMonth(),
  };
}

export function getMonthRange(selection: MonthSelection): TimestampRange {
  const startTimestamp = new Date(selection.year, selection.monthIndex, 1, 0, 0, 0, 0).getTime();
  const endTimestamp = new Date(selection.year, selection.monthIndex + 1, 1, 0, 0, 0, 0).getTime();
  return { startTimestamp, endTimestamp };
}

export function shiftMonthSelection(selection: MonthSelection, deltaMonths: number): MonthSelection {
  const d = new Date(selection.year, selection.monthIndex + deltaMonths, 1);
  return {
    year: d.getFullYear(),
    monthIndex: d.getMonth(),
  };
}

export function isSameMonthSelection(a: MonthSelection, b: MonthSelection): boolean {
  return a.year === b.year && a.monthIndex === b.monthIndex;
}

export function isFutureMonthSelection(
  selection: MonthSelection,
  nowMs = Date.now(),
): boolean {
  const current = getCurrentMonthSelection(nowMs);
  if (selection.year !== current.year) {
    return selection.year > current.year;
  }
  return selection.monthIndex > current.monthIndex;
}

export function formatThaiMonthYear(selection: MonthSelection): string {
  const d = new Date(selection.year, selection.monthIndex, 1);
  try {
    return new Intl.DateTimeFormat('th-TH', {
      month: 'long',
      year: 'numeric',
    }).format(d);
  } catch {
    return `${selection.monthIndex + 1}/${selection.year}`;
  }
}
