/**
 * Telegram Bot Deep-Linking Utility
 * Generates payloads in the format: https://t.me/fitbymacro_bot?start=FirstName_LastName_Code
 */

export const TELEGRAM_BOT_USERNAME = 'fitbymacro_bot';

/**
 * Extracts first and last name from a full name string, sanitizing for Telegram start parameter.
 * (Telegram start parameters only accept [a-zA-Z0-9_-]).
 */
export function extractFirstAndLastName(fullName: string): { firstName: string; lastName: string } {
  const parts = (fullName || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) {
    return { firstName: 'User', lastName: 'Member' };
  }
  if (parts.length === 1) {
    const cleanFirst = parts[0].replace(/[^a-zA-Z0-9]/g, '') || 'User';
    return { firstName: cleanFirst, lastName: 'Member' };
  }
  const cleanFirst = parts[0].replace(/[^a-zA-Z0-9]/g, '') || 'User';
  const cleanLast = parts.slice(1).join('').replace(/[^a-zA-Z0-9]/g, '') || 'Member';
  return {
    firstName: cleanFirst,
    lastName: cleanLast,
  };
}

/**
 * Generates the Telegram deep link using underscores to separate the user's
 * first name, last name, and verification code.
 *
 * Example:
 * https://t.me/fitbymacro_bot?start=Alex_Morgan_4821
 */
export function generateTelegramDeepLink(
  firstName: string,
  lastName: string,
  code: string,
  botUsername: string = TELEGRAM_BOT_USERNAME
): string {
  const cleanFirst = (firstName || 'User').trim().replace(/[^a-zA-Z0-9]/g, '') || 'User';
  const cleanLast = (lastName || 'Member').trim().replace(/[^a-zA-Z0-9]/g, '') || 'Member';
  const cleanCode = (code || '1234').trim().replace(/[^a-zA-Z0-9]/g, '') || '1234';

  const payload = `${cleanFirst}_${cleanLast}_${cleanCode}`;
  return `https://t.me/${botUsername}?start=${payload}`;
}
