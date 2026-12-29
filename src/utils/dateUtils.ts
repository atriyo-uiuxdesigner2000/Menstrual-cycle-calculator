/**
 * Pure local calendar date helpers using YYYY-MM-DD strings.
 * Avoids UTC midnight shift bugs across browser timezones.
 */

export function parseIsoDate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0, 0);
}

export function toIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getTodayIso(): string {
  return toIsoDate(new Date());
}

export function addDays(iso: string, days: number): string {
  const dt = parseIsoDate(iso);
  dt.setDate(dt.getDate() + days);
  return toIsoDate(dt);
}

export function diffDays(fromIso: string, toIso: string): number {
  const a = parseIsoDate(fromIso);
  const b = parseIsoDate(toIso);
  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.round((b.getTime() - a.getTime()) / msPerDay);
}

export function isValidIsoDate(iso: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return false;
  const dt = parseIsoDate(iso);
  return !Number.isNaN(dt.getTime()) && toIsoDate(dt) === iso;
}

export function formatDisplayDate(
  iso: string,
  options: Intl.DateTimeFormatOptions = {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }
): string {
  if (!isValidIsoDate(iso)) return '—';
  return parseIsoDate(iso).toLocaleDateString('en-US', options);
}

export function formatShortMonthDay(iso: string): string {
  return formatDisplayDate(iso, { month: 'short', day: 'numeric' });
}

export function formatDateRangeCompact(startIso: string, endIso: string): string {
  if (!isValidIsoDate(startIso) || !isValidIsoDate(endIso)) return '—';
  const start = parseIsoDate(startIso);
  const end = parseIsoDate(endIso);
  if (
    start.getFullYear() === end.getFullYear() &&
    start.getMonth() === end.getMonth()
  ) {
    const monthStr = start.toLocaleDateString('en-US', { month: 'short' });
    return `${monthStr} ${start.getDate()} – ${end.getDate()}`;
  }
  return `${formatShortMonthDay(startIso)} – ${formatShortMonthDay(endIso)}`;
}

export function formatWeekdayShortDate(iso: string): string {
  return formatDisplayDate(iso, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export interface CalendarCell {
  iso: string;
  dayNumber: number;
  inCurrentMonth: boolean;
}

export function getMonthCalendarCells(year: number, monthIndexZeroBased: number): CalendarCell[] {
  const firstDayOfMonth = new Date(year, monthIndexZeroBased, 1, 12, 0, 0, 0);
  const startWeekday = firstDayOfMonth.getDay(); // 0 = Sunday
  const daysInMonth = new Date(year, monthIndexZeroBased + 1, 0, 12, 0, 0, 0).getDate();

  const cells: CalendarCell[] = [];

  // Leading days from previous month
  for (let i = startWeekday - 1; i >= 0; i--) {
    const dt = new Date(year, monthIndexZeroBased, -i, 12, 0, 0, 0);
    cells.push({
      iso: toIsoDate(dt),
      dayNumber: dt.getDate(),
      inCurrentMonth: false,
    });
  }

  // Current month days
  for (let d = 1; d <= daysInMonth; d++) {
    const dt = new Date(year, monthIndexZeroBased, d, 12, 0, 0, 0);
    cells.push({
      iso: toIsoDate(dt),
      dayNumber: d,
      inCurrentMonth: true,
    });
  }

  // Trailing days to complete 5 or 6 full weeks cleanly
  while (cells.length % 7 !== 0) {
    const trailingIndex = cells.length - startWeekday - daysInMonth + 1;
    const dt = new Date(year, monthIndexZeroBased + 1, trailingIndex, 12, 0, 0, 0);
    cells.push({
      iso: toIsoDate(dt),
      dayNumber: dt.getDate(),
      inCurrentMonth: false,
    });
  }

  return cells;
}

export function getMonthTitle(year: number, monthIndexZeroBased: number): string {
  const dt = new Date(year, monthIndexZeroBased, 1, 12, 0, 0, 0);
  return dt.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

export function getUpcomingMonths(
  startIso: string,
  count: number
): Array<{ year: number; month: number }> {
  const base = parseIsoDate(startIso);
  const result: Array<{ year: number; month: number }> = [];
  for (let i = 0; i < count; i++) {
    const dt = new Date(base.getFullYear(), base.getMonth() + i, 1, 12, 0, 0, 0);
    result.push({ year: dt.getFullYear(), month: dt.getMonth() });
  }
  return result;
}
