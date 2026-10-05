/**
 * Telegram Bot Deep-Linking Utility
 * Standardized dynamic, phone-based auth_ payload:
 * https://t.me/fitbymacro_bot?start=auth_${encodeURIComponent(cleanPhoneNumber)}
 */

export const TELEGRAM_BOT_USERNAME = 'fitbymacro_bot';

/**
 * Standardized Telegram deep-link generator using dynamic, phone-based auth_ payload.
 *
 * Structure:
 * const cleanPhoneNumber = phoneNumber.trim().replace(/[^0-9]/g, '');
 * const deepLinkUrl = `https://t.me/fitbymacro_bot?start=auth_${encodeURIComponent(cleanPhoneNumber)}`;
 */
export function generateTelegramDeepLink(
  phoneNumber: string,
  _ignoredSecondParam?: string,
  _ignoredThirdParam?: string,
  botUsername: string = TELEGRAM_BOT_USERNAME
): string {
  const cleanPhoneNumber = (phoneNumber || '').trim().replace(/[^0-9]/g, '');
  return `https://t.me/${botUsername}?start=auth_${encodeURIComponent(cleanPhoneNumber)}`;
}
