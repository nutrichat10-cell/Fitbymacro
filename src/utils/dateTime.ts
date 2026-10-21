/**
 * Date & Time Utilities for FitByMacro
 * Formats timestamps in the user's local timezone (defaults to Asia/Jerusalem).
 * Example: 2026-10-20T22:21:45.000Z -> "21.10.2026 · 01:21"
 */

export const DEFAULT_TIMEZONE = 'Asia/Jerusalem';

/**
 * Formats any Date object, ISO string, or timestamp into:
 * "DD.MM.YYYY · HH:mm" in the requested timezone (including daylight saving time).
 */
export function formatMealTimestamp(
  rawTime: Date | string | number | null | undefined,
  timeZone: string = DEFAULT_TIMEZONE
): string {
  if (!rawTime) return '';

  // If already formatted as "DD.MM.YYYY · HH:mm", return as is
  if (typeof rawTime === 'string' && rawTime.includes(' · ')) {
    return rawTime;
  }

  const d = typeof rawTime === 'string' || typeof rawTime === 'number'
    ? new Date(rawTime)
    : rawTime;

  if (isNaN(d.getTime())) {
    return String(rawTime);
  }

  try {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: timeZone || DEFAULT_TIMEZONE,
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(d);

    const day = parts.find((p) => p.type === 'day')?.value || '01';
    const month = parts.find((p) => p.type === 'month')?.value || '01';
    const year = parts.find((p) => p.type === 'year')?.value || '2026';
    const hour = parts.find((p) => p.type === 'hour')?.value || '00';
    const minute = parts.find((p) => p.type === 'minute')?.value || '00';

    return `${day}.${month}.${year} · ${hour}:${minute}`;
  } catch {
    return d.toISOString();
  }
}

/**
 * Returns a standardized local date string (YYYY-MM-DD) in the user's timezone.
 */
export function getLocalDateStr(d: Date, timeZone: string = DEFAULT_TIMEZONE): string {
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: timeZone || DEFAULT_TIMEZONE,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(d);
  } catch {
    return d.toISOString().split('T')[0];
  }
}
