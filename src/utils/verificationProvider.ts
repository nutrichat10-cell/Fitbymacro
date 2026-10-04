/**
 * Modular Verification Provider Configuration
 * 
 * Supports both Telegram and WhatsApp messaging bots.
 * Designed so that transitioning from Telegram to WhatsApp in the future
 * requires minimal to zero UI changes.
 */

export type VerificationProviderType = 'telegram' | 'whatsapp';

export interface VerificationProviderConfig {
  type: VerificationProviderType;
  name: string;
  botUsername: string;
  botUrlDisplay: string;
  brandColor: string;
  brandBgColor: string;
  brandHoverColor: string;
  brandBorderColor: string;
  buttonLabel: string;
  badgeLabel: string;
  triggerTitle: string;
  triggerSubtitle: string;
  codeInstruction: string;
  verificationHeader: string;
  verificationSubheader: string;
  securityNotice: string;
  generateDeepLink: (params: {
    phone: string;
    name?: string;
    code?: string;
  }) => string;
}

/**
 * Global active verification provider.
 * Change to 'whatsapp' when business approval is granted.
 */
export const ACTIVE_PROVIDER: VerificationProviderType = 'telegram';

export const TELEGRAM_PROVIDER_CONFIG: VerificationProviderConfig = {
  type: 'telegram',
  name: 'Telegram',
  botUsername: 'fitbymacro_bot',
  botUrlDisplay: 't.me/fitbymacro_bot',
  brandColor: '#229ED9',
  brandBgColor: '#0E2433',
  brandHoverColor: '#1c88bc',
  brandBorderColor: 'rgba(34, 158, 217, 0.4)',
  buttonLabel: 'Open Telegram & Receive 4-Digit Code',
  badgeLabel: 'Telegram Bot Verification',
  triggerTitle: 'Verify with Telegram Bot',
  triggerSubtitle: 'Open our Telegram bot to receive your instant 4-digit verification code.',
  codeInstruction: 'Enter the 4-digit code sent by @fitbymacro_bot',
  verificationHeader: 'Enter Telegram 4-Digit Code',
  verificationSubheader: 'Check your Telegram app for the code sent by @fitbymacro_bot.',
  securityNotice: 'Protected by Fitbymacro Telegram Bot Authentication',
  generateDeepLink: ({ phone, name, code }) => {
    const cleanPhone = (phone || '').replace(/\D/g, '');
    const cleanName = (name || '').trim();

    // If name is available, format as FirstName_LastName_Code / auth payload
    if (cleanName) {
      const parts = cleanName.split(/\s+/).filter(Boolean);
      const first = (parts[0] || 'User').replace(/[^a-zA-Z0-9]/g, '') || 'User';
      const last = (parts.slice(1).join('') || 'Member').replace(/[^a-zA-Z0-9]/g, '') || 'Member';
      const codeOrAuth = code || (cleanPhone.length >= 4 ? cleanPhone.slice(-4) : 'auth');
      return `https://t.me/fitbymacro_bot?start=${first}_${last}_${codeOrAuth}`;
    }

    return `https://t.me/fitbymacro_bot?start=auth_${cleanPhone || 'start'}`;
  },
};

export const WHATSAPP_PROVIDER_CONFIG: VerificationProviderConfig = {
  type: 'whatsapp',
  name: 'WhatsApp',
  botUsername: 'fitbymacro',
  botUrlDisplay: 'wa.me/19863056931',
  brandColor: '#25D366',
  brandBgColor: '#0D2716',
  brandHoverColor: '#20ba5a',
  brandBorderColor: 'rgba(37, 211, 102, 0.4)',
  buttonLabel: 'Open WhatsApp & Receive 4-Digit Code',
  badgeLabel: 'WhatsApp Verification',
  triggerTitle: 'Verify with WhatsApp',
  triggerSubtitle: 'Launch WhatsApp to receive your instant 4-digit verification code.',
  codeInstruction: 'Enter the 4-digit code sent via WhatsApp',
  verificationHeader: 'Enter WhatsApp 4-Digit Code',
  verificationSubheader: 'Check your WhatsApp conversation for your verification code.',
  securityNotice: 'Protected by Fitbymacro Official WhatsApp Verification',
  generateDeepLink: ({ phone, name, code }) => {
    const cleanName = (name || 'Member').trim();
    const vCode = code || (phone ? phone.replace(/\D/g, '').slice(-4) : '1234');
    const msg = encodeURIComponent(
      `Hey, my name is ${cleanName}. Let's begin my Fit & Nutrition journey! My verification code is ${vCode}`
    );
    return `https://wa.me/19863056931?text=${msg}`;
  },
};

/**
 * Returns configuration for the active provider.
 * Supports passing an override for testing or phased rollouts.
 */
export function getActiveProvider(override?: VerificationProviderType): VerificationProviderConfig {
  const chosen = override || ACTIVE_PROVIDER;
  return chosen === 'whatsapp' ? WHATSAPP_PROVIDER_CONFIG : TELEGRAM_PROVIDER_CONFIG;
}
