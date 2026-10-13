/**
 * Modular OTP Delivery Interfaces & Adapters
 *
 * Separates authentication logic from messaging/platform adapters.
 * Independent concern #2: Messaging/platform adapters (Telegram, WhatsApp, Console).
 */

export type DeliveryChannel = 'console' | 'telegram' | 'whatsapp';

export interface DeliveryChannelStatus {
  channel: DeliveryChannel;
  name: string;
  isAvailable: boolean;
  statusMessage: string;
  instructions: string;
  deepLink?: string;
}

export interface OtpDeliveryAdapter {
  readonly channel: DeliveryChannel;
  readonly name: string;
  isConfigured(): boolean;
  getStatus(phone?: string): DeliveryChannelStatus;
}

/**
 * 1. Console Delivery Adapter (Current Backend Default)
 * In development, the backend outputs the OTP code to the server console.
 */
export const consoleDeliveryAdapter: OtpDeliveryAdapter = {
  channel: 'console',
  name: 'Backend Console (Development)',
  isConfigured: () => true,
  getStatus: () => ({
    channel: 'console',
    name: 'Backend Console',
    isAvailable: true,
    statusMessage: 'Development mode: OTP is delivered to the backend server console.',
    instructions: 'Check your backend server logs for the generated 4-digit code.',
  }),
};

/**
 * 2. Telegram Delivery Adapter (Future Target)
 * Treats existing bot (@fitbymacro_bot) as future integration target.
 * Not yet configured on the backend for automated OTP delivery.
 */
export const telegramDeliveryAdapter: OtpDeliveryAdapter = {
  channel: 'telegram',
  name: 'Telegram Bot',
  isConfigured: () => false,
  getStatus: (phone?: string) => {
    const cleanPhone = (phone || '').replace(/\D/g, '');
    return {
      channel: 'telegram',
      name: 'Telegram Bot (@fitbymacro_bot)',
      isAvailable: false,
      statusMessage: 'Telegram bot delivery is not yet integrated with the backend OTP service.',
      instructions: 'Integration pending: backend webhook or bot dispatch to deliver OTPs via @fitbymacro_bot.',
      deepLink: cleanPhone ? `https://t.me/fitbymacro_bot?start=auth_${encodeURIComponent(cleanPhone)}` : undefined,
    };
  },
};

/**
 * 3. WhatsApp Delivery Adapter (Placeholder)
 * WhatsApp Business API is not configured.
 * Reports "not configured" cleanly without fake delivery.
 */
export const whatsAppDeliveryAdapter: OtpDeliveryAdapter = {
  channel: 'whatsapp',
  name: 'WhatsApp Assistant',
  isConfigured: () => false,
  getStatus: () => ({
    channel: 'whatsapp',
    name: 'WhatsApp Assistant',
    isAvailable: false,
    statusMessage: 'WhatsApp Business API is not configured.',
    instructions: 'No automated delivery available. Waiting for Meta WhatsApp Business Cloud API setup.',
  }),
};

export const DELIVERY_ADAPTERS: Record<DeliveryChannel, OtpDeliveryAdapter> = {
  console: consoleDeliveryAdapter,
  telegram: telegramDeliveryAdapter,
  whatsapp: whatsAppDeliveryAdapter,
};

export function getDeliveryAdapter(channel: DeliveryChannel): OtpDeliveryAdapter {
  return DELIVERY_ADAPTERS[channel] || consoleDeliveryAdapter;
}
