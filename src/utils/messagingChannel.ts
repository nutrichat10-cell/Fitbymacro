/**
 * Messaging Channel Provider Configuration
 * 
 * Provides a modular abstraction layer for communication channels (Telegram vs WhatsApp).
 * To switch the entire onboarding authentication from Telegram to WhatsApp in the future,
 * simply change ACTIVE_MESSAGING_PLATFORM to 'whatsapp'.
 */

export type MessagingPlatform = 'telegram' | 'whatsapp';

export interface MessagingChannelConfig {
  platform: MessagingPlatform;
  displayName: string;
  botUsername: string;
  brandColor: string;
  brandHoverColor: string;
  brandBorderColor: string;
  brandGlowColor: string;
  codeInstruction: string;
  launchButtonText: string;
  reopenButtonText: string;
  brandingBadgeText: string;
  getDeepLink: (phone: string, name?: string) => string;
}

// Current platform configuration - can be toggled to 'whatsapp' when business approval is granted
export const ACTIVE_MESSAGING_PLATFORM: MessagingPlatform = 'telegram';

export const MESSAGING_CHANNELS: Record<MessagingPlatform, MessagingChannelConfig> = {
  telegram: {
    platform: 'telegram',
    displayName: 'Telegram',
    botUsername: 'fitbymacro_bot',
    brandColor: '#229ED9',
    brandHoverColor: '#1B86BA',
    brandBorderColor: 'rgba(34, 158, 217, 0.4)',
    brandGlowColor: 'rgba(34, 158, 217, 0.35)',
    codeInstruction: 'Open our Telegram bot to receive your 4-digit verification code.',
    launchButtonText: 'Get 4-Digit Code on Telegram',
    reopenButtonText: 'Reopen Telegram Bot for Code',
    brandingBadgeText: 'Instant Verification via Telegram Bot',
    getDeepLink: (phone: string, name?: string) => {
      const cleanPhone = (phone || '').replace(/\D/g, '');
      const cleanName = (name || '').trim().replace(/[^a-zA-Z0-9]/g, '_');
      const payload = cleanName ? `auth_${cleanName}_${cleanPhone}` : `auth_${cleanPhone}`;
      return `https://t.me/fitbymacro_bot?start=${payload}`;
    },
  },
  whatsapp: {
    platform: 'whatsapp',
    displayName: 'WhatsApp',
    botUsername: '19863056931',
    brandColor: '#00A884',
    brandHoverColor: '#009475',
    brandBorderColor: 'rgba(0, 168, 132, 0.4)',
    brandGlowColor: 'rgba(0, 168, 132, 0.35)',
    codeInstruction: 'Open WhatsApp to receive your 4-digit verification code from our assistant.',
    launchButtonText: 'Get 4-Digit Code on WhatsApp',
    reopenButtonText: 'Reopen WhatsApp for Code',
    brandingBadgeText: 'Instant Verification via WhatsApp Assistant',
    getDeepLink: (phone: string, name?: string) => {
      const cleanName = (name || 'there').trim();
      const text = encodeURIComponent(
        `Hey, my name is ${cleanName}. Let's begin my Fit & Nutrition journey! My verification code request.`
      );
      return `https://wa.me/19863056931?text=${text}`;
    },
  },
};

export const activeChannel = MESSAGING_CHANNELS[ACTIVE_MESSAGING_PLATFORM];
