/**
 * Date & Time Utilities for FitByMacro
 * Formats timestamps in the user's local timezone (inferred from browser, phone code, or UTC fallback).
 * Example: 2026-10-20T22:21:45.000Z -> "21.10.2026 · 01:21"
 */

export function getUserBrowserTimezone(): string {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (tz && isValidTimezone(tz)) return tz;
  } catch {}
  return 'UTC';
}

export function isValidTimezone(tz?: string | null): boolean {
  if (!tz || typeof tz !== 'string') return false;
  try {
    Intl.DateTimeFormat(undefined, { timeZone: tz.trim() });
    return true;
  } catch {
    return false;
  }
}

export function resolveValidTimezone(candidate?: string | null, fallback: string = 'UTC'): string {
  if (candidate && isValidTimezone(candidate.trim())) {
    return candidate.trim();
  }
  return fallback;
}

export const DEFAULT_TIMEZONE = typeof window !== 'undefined' ? getUserBrowserTimezone() : 'UTC';

/**
 * Formats any Date object, ISO string, or timestamp into:
 * "DD.MM.YYYY · HH:mm" in the requested timezone (including daylight saving time).
 */
export function formatMealTimestamp(
  rawTime: Date | string | number | null | undefined,
  timeZone?: string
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

  const targetTz = resolveValidTimezone(timeZone, DEFAULT_TIMEZONE);

  try {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: targetTz,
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
export function getLocalDateStr(d: Date, timeZone?: string): string {
  const targetTz = resolveValidTimezone(timeZone, DEFAULT_TIMEZONE);
  try {
    return new Intl.DateTimeFormat('en-CA', {
      timeZone: targetTz,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(d);
  } catch {
    return d.toISOString().split('T')[0];
  }
}
