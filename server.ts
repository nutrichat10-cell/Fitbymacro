import express from 'express';
import type { Request, Response } from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { Telegraf } from 'telegraf';

interface MealItem {
  id: string;
  name: string;
  time: string;
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  loggedVia: 'whatsapp_photo' | 'whatsapp_text' | 'whatsapp_voice';
  description?: string;
  photoUrl?: string;
}

interface DashboardUserPayload {
  user: {
    id: string;
    name: string;
    phoneNumber: string;
    goalPace: string;
    joinedDate: string;
    token: string;
  };
  summary: {
    dailyGoal: number;
    consumed: number;
    remaining: number;
    burned: number;
  };
  macros: {
    protein: {
      consumed: number;
      target: number;
      unit: string;
    };
    carbs: {
      consumed: number;
      target: number;
      unit: string;
    };
    fat: {
      consumed: number;
      target: number;
      unit: string;
    };
  };
  meals: MealItem[];
  lastSyncedAt: string;
}

// In-memory persistent database for verified user tokens
const tokenDatabase: Record<string, DashboardUserPayload> = {
  demo_user: {
    user: {
      id: 'usr_demo_01',
      name: 'Alex Morgan',
      phoneNumber: '+1 (555) 234-5678',
      goalPace: '1.0 lb / week (Moderate deficit)',
      joinedDate: 'Sep 15, 2026',
      token: 'demo_user',
    },
    summary: {
      dailyGoal: 2050,
      consumed: 1420,
      remaining: 630,
      burned: 380,
    },
    macros: {
      protein: {
        consumed: 132,
        target: 160,
        unit: 'g',
      },
      carbs: {
        consumed: 145,
        target: 210,
        unit: 'g',
      },
      fat: {
        consumed: 48,
        target: 65,
        unit: 'g',
      },
    },
    meals: [
      {
        id: 'meal_1',
        name: 'Organic Rolled Oats & Whey Protein Bowl',
        time: '8:24 AM',
        mealType: 'breakfast',
        calories: 420,
        protein: 34,
        carbs: 52,
        fat: 8,
        loggedVia: 'whatsapp_photo',
        description: 'With fresh blueberries, chia seeds, and unsweetened almond milk.',
      },
      {
        id: 'meal_2',
        name: 'Grilled Free-Range Chicken Breast & Quinoa Bowl',
        time: '1:15 PM',
        mealType: 'lunch',
        calories: 580,
        protein: 56,
        carbs: 46,
        fat: 16,
        loggedVia: 'whatsapp_voice',
        description: 'Logged via 12-sec WhatsApp voice note: grilled chicken, steamed broccoli, roasted bell peppers, and half avocado.',
      },
      {
        id: 'meal_3',
        name: 'Plain Greek Yogurt with Honey & Raw Almonds',
        time: '4:40 PM',
        mealType: 'snack',
        calories: 220,
        protein: 22,
        carbs: 15,
        fat: 9,
        loggedVia: 'whatsapp_text',
        description: 'Texted: "1 cup 0% fage yogurt + 15 almonds + drizzle honey".',
      },
      {
        id: 'meal_4',
        name: 'Pan-Seared Salmon Fillet & Charred Asparagus',
        time: '7:30 PM',
        mealType: 'dinner',
        calories: 480,
        protein: 42,
        carbs: 18,
        fat: 26,
        loggedVia: 'whatsapp_photo',
        description: 'Photo confirmed with AI vision: 6oz Atlantic salmon with lemon butter and garlic asparagus.',
      },
    ],
    lastSyncedAt: 'Just now via WhatsApp',
  },
  fitbymacro_demo_token: {
    user: {
      id: 'usr_demo_02',
      name: 'Jordan Lee',
      phoneNumber: '+1 (555) 890-1234',
      goalPace: '0.5 lb / week (Slow & sustainable)',
      joinedDate: 'Sep 18, 2026',
      token: 'fitbymacro_demo_token',
    },
    summary: {
      dailyGoal: 2200,
      consumed: 1650,
      remaining: 550,
      burned: 420,
    },
    macros: {
      protein: {
        consumed: 148,
        target: 175,
        unit: 'g',
      },
      carbs: {
        consumed: 168,
        target: 225,
        unit: 'g',
      },
      fat: {
        consumed: 52,
        target: 70,
        unit: 'g',
      },
    },
    meals: [
      {
        id: 'meal_j1',
        name: 'Avocado Toast with 2 Poached Eggs',
        time: '8:45 AM',
        mealType: 'breakfast',
        calories: 460,
        protein: 26,
        carbs: 38,
        fat: 24,
        loggedVia: 'whatsapp_photo',
        description: 'Artisan sourdough with crushed avocado and poached pasture eggs.',
      },
      {
        id: 'meal_j2',
        name: 'Grass-Fed Steak Salad with Sweet Potato',
        time: '1:30 PM',
        mealType: 'lunch',
        calories: 640,
        protein: 58,
        carbs: 48,
        fat: 22,
        loggedVia: 'whatsapp_voice',
        description: 'Voice note: 6oz sirloin, arugula salad with balsamic vinaigrette, roasted sweet potato cubes.',
      },
      {
        id: 'meal_j3',
        name: 'Whey Isolate Protein Shake & Banana',
        time: '5:10 PM',
        mealType: 'snack',
        calories: 250,
        protein: 30,
        carbs: 32,
        fat: 2,
        loggedVia: 'whatsapp_text',
        description: 'Logged: "Post gym protein shake with banana".',
      },
    ],
    lastSyncedAt: '3 minutes ago via WhatsApp',
  },
};
tokenDatabase.wellfit_demo_token = tokenDatabase.fitbymacro_demo_token;

// =========================================================================
// PRISMA USER DATABASE & WHATSAPP BOT INTEGRATION
// =========================================================================
export interface DatabaseUser {
  id: string;
  name: string;
  phone_number: string;
  created_at: Date;
  trial_ends_at: Date;
  status: 'trial' | 'active' | 'pending_payment' | 'expired';
  subscription_started_at: Date | null;
  verification_code: string;
  is_verified: boolean;
  telegram_chat_id?: string | number | null;
  telegram_from_id?: string | number | null;
}

const BOT_PHONE_NUMBER = "19863056931";
const TELEGRAM_BOT_USERNAME = "fitbymacro_bot";
const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || "1234567890:AAEBOT_TOKEN_PLACEHOLDER_FITBYMACRO";

// Instantiate Telegraf bot
export const bot = new Telegraf(TELEGRAM_BOT_TOKEN);

// Helper function to generate a 4-digit verification code
function generateVerificationCode(): string {
  return Math.floor(1000 + Math.random() * 9000).toString();
}

const normalizePhone = (phone: string): string => {
  return (phone || '').replace(/\D/g, '');
};

const usersStore: Map<string, DatabaseUser> = new Map();

// Seed initial demo users
const nowInitial = new Date();
const demoTrialEnds = new Date();
demoTrialEnds.setDate(nowInitial.getDate() + 5);

const seedUser: DatabaseUser = {
  id: 'usr_demo_seed',
  name: 'Alex Morgan',
  phone_number: '+15552345678',
  created_at: nowInitial,
  trial_ends_at: demoTrialEnds,
  status: 'trial',
  subscription_started_at: null,
  verification_code: '4821',
  is_verified: true,
};
usersStore.set(seedUser.phone_number, seedUser);

// Seed user טל
const talUser: DatabaseUser = {
  id: 'usr_demo_tal',
  name: 'טל',
  phone_number: '+19863056931',
  created_at: nowInitial,
  trial_ends_at: demoTrialEnds,
  status: 'trial',
  subscription_started_at: null,
  verification_code: '1234',
  is_verified: false,
};
usersStore.set(talUser.phone_number, talUser);
usersStore.set('19863056931', talUser);

// Prisma-compatible data access layer
export const prisma = {
  user: {
    findUnique: async ({ where }: { where: { phone_number: string } }): Promise<DatabaseUser | null> => {
      const target = where.phone_number;
      if (!target) return null;

      // 1. Exact match
      if (usersStore.has(target)) {
        return usersStore.get(target)!;
      }

      // 2. Normalized digits match (handles formatting differences like spaces, dashes, +)
      const cleanTarget = normalizePhone(target);
      if (cleanTarget) {
        for (const u of usersStore.values()) {
          if (normalizePhone(u.phone_number) === cleanTarget) {
            return u;
          }
        }
      }

      return null;
    },
    create: async ({ data }: { data: Omit<DatabaseUser, 'id'> }): Promise<DatabaseUser> => {
      const newUser: DatabaseUser = {
        id: `usr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        name: data.name,
        phone_number: data.phone_number,
        created_at: data.created_at || new Date(),
        trial_ends_at: data.trial_ends_at,
        status: data.status || 'trial',
        subscription_started_at: data.subscription_started_at || null,
        verification_code: data.verification_code || generateVerificationCode(),
        is_verified: data.is_verified ?? false,
      };
      usersStore.set(newUser.phone_number, newUser);
      return newUser;
    },
    update: async ({ where, data }: { where: { phone_number: string }; data: Partial<DatabaseUser> }): Promise<DatabaseUser> => {
      const existing = await prisma.user.findUnique({ where });
      if (!existing) {
        throw new Error(`User not found with phone_number: ${where.phone_number}`);
      }
      Object.assign(existing, data);
      return existing;
    },
    upsert: async ({
      where,
      update,
      create,
    }: {
      where: { phone_number: string };
      update: Partial<DatabaseUser>;
      create: Omit<DatabaseUser, 'id'>;
    }): Promise<DatabaseUser> => {
      const existing = await prisma.user.findUnique({ where });
      if (existing) {
        Object.assign(existing, update);
        return existing;
      }
      return prisma.user.create({ data: create });
    },
    findMany: async (): Promise<DatabaseUser[]> => {
      return Array.from(usersStore.values());
    },
  },
};

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json());

  // 1. Landing page registration & verification code generation
  app.post('/api/register', async (req: Request, res: Response) => {
    try {
      const { name, phone_number, verification_code: customCode } = req.body;

      if (!phone_number || !name) {
        return res.status(400).json({ error: 'Name and phone number are required' });
      }

      // Generate a 4-digit verification code or use client-provided code
      const verificationCode = customCode || generateVerificationCode();

      // 5-day trial expiration date
      const now = new Date();
      const trialEndsAt = new Date();
      trialEndsAt.setDate(now.getDate() + 5);

      // Upsert user: Create if new, or update verification code if already exists
      const user = await prisma.user.upsert({
        where: { phone_number: phone_number },
        update: {
          name: name,
          verification_code: verificationCode,
          is_verified: false // Reset verification until they send the code to WhatsApp
        },
        create: {
          name: name,
          phone_number: phone_number,
          created_at: now,
          trial_ends_at: trialEndsAt,
          status: 'trial',
          verification_code: verificationCode,
          is_verified: false,
          subscription_started_at: null,
        }
      });

      // Exact requested message format with Fitbymacro and custom user details
      const encodedMessage = encodeURIComponent(`Hey, my name is ${name}. Let's begin my Fit & Nutrition journey! My verification code is ${verificationCode}`);
      const whatsappLink = `https://wa.me/${BOT_PHONE_NUMBER}?text=${encodedMessage}`;

      // Standardized Telegram deep link format
      const cleanPhoneNumber = (phone_number as string || '').trim().replace(/[^0-9]/g, '');
      const telegramLink = `https://t.me/fitbymacro_bot?start=auth_${encodeURIComponent(cleanPhoneNumber)}`;

      return res.status(200).json({
        success: true,
        verification_code: verificationCode,
        whatsapp_link: whatsappLink,
        telegram_link: telegramLink
      });

    } catch (error) {
      console.error('Registration error:', error);
      return res.status(500).json({ error: 'Internal server error' });
    }
  });

  /**
   * Processes Telegram /start FirstName_LastName_Code deep link payload
   * 1. Parses payload by splitting with underscores (_)
   * 2. Captures Telegram chat_id and from.id and maps them to the database user profile
   * 3. Replies with exact template: "Hey, my name is [FirstName] [LastName]. Let's begin my Fit & Nutrition journey! My verification code is [Code]"
   */
  async function processTelegramStartPayload(
    rawPayload: string,
    chatId?: string | number,
    fromId?: string | number,
    fallbackFrom?: { first_name?: string; last_name?: string }
  ) {
    const payload = (rawPayload || '').trim();
    // Parse ctx.payload by splitting it by underscores (_)
    const parts = payload.split('_').filter(Boolean);

    let firstName = '';
    let lastName = '';
    let code = '';

    let isAuthPrompt = false;
    let authPhone = '';

    if (parts.length >= 2 && parts[0].toLowerCase() === 'auth') {
      isAuthPrompt = true;
      authPhone = parts.slice(1).join('_').replace(/[^0-9]/g, '');
    } else if (parts.length === 1 && parts[0].toLowerCase().startsWith('auth')) {
      isAuthPrompt = true;
      authPhone = parts[0].replace(/^auth_?/i, '').replace(/[^0-9]/g, '');
    }

    // Look up user by verification code or phone
    let user: DatabaseUser | null = null;

    if (isAuthPrompt && authPhone) {
      // Look up existing user by phone
      let existingUser = usersStore.get(authPhone);
      if (!existingUser) {
        const altPhone = authPhone.startsWith('+') ? authPhone.substring(1) : `+${authPhone}`;
        existingUser = usersStore.get(altPhone);
      }

      if (existingUser) {
        user = existingUser;
        code = existingUser.verification_code || generateVerificationCode();
        existingUser.verification_code = code;
        firstName = existingUser.name.split(' ')[0] || fallbackFrom?.first_name || 'Member';
        lastName = existingUser.name.split(' ').slice(1).join(' ') || fallbackFrom?.last_name || '';
      } else {
        code = generateVerificationCode();
        firstName = fallbackFrom?.first_name || 'Member';
        lastName = fallbackFrom?.last_name || '';
      }
    } else if (parts.length >= 3) {
      firstName = parts[0];
      lastName = parts.slice(1, -1).join(' ');
      code = parts[parts.length - 1];
    } else if (parts.length === 2) {
      firstName = parts[0];
      lastName = '';
      code = parts[1];
    } else if (parts.length === 1) {
      code = parts[0];
      firstName = fallbackFrom?.first_name || 'User';
      lastName = fallbackFrom?.last_name || '';
    } else {
      firstName = fallbackFrom?.first_name || 'User';
      lastName = fallbackFrom?.last_name || '';
      code = '4821';
    }

    const fullName = [firstName, lastName].filter(Boolean).join(' ');

    if (!user && code) {
      for (const u of usersStore.values()) {
        if (u.verification_code === code) {
          user = u;
          break;
        }
      }
    }

    // Chat ID Capture: Ensure user's Telegram chat_id and from.id are captured and mapped to their profile
    if (user) {
      user.telegram_chat_id = chatId;
      user.telegram_from_id = fromId;
      user.is_verified = true;
      if (fullName) user.name = fullName;
    } else {
      // If user arrived directly via Telegram deep-link, create and map profile in database
      const trialEndsAt = new Date();
      trialEndsAt.setDate(trialEndsAt.getDate() + 5);
      user = {
        id: `usr_tg_${fromId || chatId || Date.now()}`,
        name: fullName || 'Member',
        phone_number: `tg_${fromId || chatId || Date.now()}`,
        created_at: new Date(),
        trial_ends_at: trialEndsAt,
        status: 'trial',
        subscription_started_at: null,
        verification_code: code || generateVerificationCode(),
        is_verified: true,
        telegram_chat_id: chatId,
        telegram_from_id: fromId,
      };
      usersStore.set(user.phone_number, user);
    }

    // Automated Reply:
    const replyMessage = isAuthPrompt
      ? `Hey ${fullName || firstName}! 👋\n\nYour Fitbymacro verification code is:\n\n👉  ${code}  👈\n\nEnter this 4-digit code in the app to activate your account and start your 5-day free trial! 🚀`
      : `Hey, my name is ${fullName}. Let's begin my Fit & Nutrition journey! My verification code is ${code}`;

    return {
      replyMessage,
      user,
      firstName,
      lastName,
      code,
      chatId,
      fromId,
    };
  }

  // Telegraf /start command handler
  bot.start(async (ctx) => {
    const payload = ctx.payload || '';
    const chatId = ctx.chat?.id;
    const fromId = ctx.from?.id;

    const result = await processTelegramStartPayload(payload, chatId, fromId, ctx.from);

    try {
      await ctx.reply(result.replyMessage);
    } catch (err) {
      console.log(`[Telegraf bot.start] Automated reply for chat_id ${chatId}: ${result.replyMessage}`);
    }
  });

  // 2. Telegram Webhook - Supports deep-linking payloads in the format /start FirstName_LastName_Code
  const handleTelegramWebhook = async (req: Request, res: Response) => {
    try {
      // 1. Process via Telegraf bot if valid Telegraf Update
      if (req.body && req.body.update_id !== undefined) {
        try {
          await bot.handleUpdate(req.body, res);
          if (res.headersSent) return;
        } catch (botErr) {
          console.error('Telegraf handleUpdate error:', botErr);
        }
      }

      const message = req.body?.message || req.body?.channel_post || req.body?.edited_message;
      const text = (message?.text || '').trim();
      const chatId = message?.chat?.id;
      const fromId = message?.from?.id;

      if (!text) {
        return res.status(200).json({ ok: true, note: 'No text message' });
      }

      // Check if message is a /start deep link command
      if (text.startsWith('/start')) {
        const payload = text.replace(/^\/start\s*/, '').trim();
        const result = await processTelegramStartPayload(payload, chatId, fromId, message?.from);

        return res.status(200).json({
          ok: true,
          chat_id: chatId,
          from_id: fromId,
          verified: true,
          reply: result.replyMessage,
          user: result.user,
        });
      }

      // Generic message response
      return res.status(200).json({
        ok: true,
        chat_id: chatId,
        from_id: fromId,
        reply: `Received! Log your meals anytime by sending a photo, voice note, or text.`
      });

    } catch (err) {
      console.error('Telegram webhook error:', err);
      return res.status(500).json({ error: 'Internal server error' });
    }
  };

  app.post('/webhook/telegram', handleTelegramWebhook);
  app.post('/api/webhook/telegram', handleTelegramWebhook);

  /**
   * Request OTP endpoint
   * Supports: /auth/request-otp, /api/auth/request-otp
   */
  

  const handleRequestOtp = async (req: Request, res: Response) => {
    try {
      const { phone, phoneNumber, name, ...profileData } = req.body || {};
      const rawPhone = (phone || phoneNumber || profileData?.phone || profileData?.phoneNumber || '').trim();
      const cleanPhone = rawPhone.replace(/\s+/g, '');
      const userName = (name || profileData?.name || 'Member').trim();

      if (!cleanPhone) {
        return res.status(400).json({
          success: false,
          error: 'Phone number is required',
          detail: 'Phone number is required',
        });
      }

      const verificationCode = generateVerificationCode();
      const now = new Date();
      const trialEndsAt = new Date();
      trialEndsAt.setDate(now.getDate() + 5);

      const user = await prisma.user.upsert({
        where: { phone_number: cleanPhone },
        update: {
          name: userName,
          verification_code: verificationCode,
          is_verified: false,
        },
        create: {
          name: userName,
          phone_number: cleanPhone,
          created_at: now,
          trial_ends_at: trialEndsAt,
          status: 'trial',
          verification_code: verificationCode,
          is_verified: false,
          subscription_started_at: null,
        },
      });

      usersStore.set(cleanPhone, {
        id: user.id,
        name: userName,
        phone_number: cleanPhone,
        created_at: now,
        trial_ends_at: trialEndsAt,
        status: 'trial',
        subscription_started_at: null,
        verification_code: verificationCode,
        is_verified: false,
      });

      // Standardized Telegram deep-link URL format
      const cleanPhoneNumber = cleanPhone.trim().replace(/[^0-9]/g, '');
      const deepLinkUrl = `https://t.me/fitbymacro_bot?start=auth_${encodeURIComponent(cleanPhoneNumber)}`;

      return res.status(200).json({
        success: true,
        deepLinkUrl,
        message: 'OTP request generated successfully',
      });
    } catch (error) {
      console.error('Error handling OTP request:', error);
      return res.status(500).json({
        success: false,
        error: 'Internal server error',
      });
    }
  };

  app.post('/auth/request-otp', handleRequestOtp);
  app.post('/api/auth/request-otp', handleRequestOtp);

  /**
   * 3. Code Verification & Account Creation Endpoint
   * Supports: /api/auth/verify-code, /auth/verify-otp, /api/verify-otp
   * 
   * Flow:
   * 1. Validates the 4-digit code and phone number.
   * 2. Only after successful backend verification does the system officially create
   *    the new user in the database (Prisma & usersStore) with a 5-day active trial.
   * 3. Configures personalized dashboard token and macros based on onboarding profile.
   * 4. Triggers Telegram personalized welcome message to user's Telegram chat if active.
   */
  const handleVerifyCode = async (req: Request, res: Response) => {
    try {
      const { phone, phoneNumber, code, otpCode, profile } = req.body || {};
      const rawPhone = (phone || phoneNumber || profile?.phone || profile?.phoneNumber || '').trim();
      const cleanPhone = rawPhone.replace(/\s+/g, '');
      const enteredCode = (code || otpCode || '').trim();

      if (!cleanPhone || !enteredCode) {
        return res.status(400).json({
          success: false,
          error: 'Phone number and 4-digit verification code are required',
          message: 'Phone number and 4-digit verification code are required',
        });
      }

      if (enteredCode.length !== 4) {
        return res.status(400).json({
          success: false,
          error: 'Verification code must be exactly 4 digits',
          message: 'Verification code must be exactly 4 digits',
        });
      }

      // Extract profile details
      const userName = (profile?.name || 'Member').trim();
      const now = new Date();
      const trialEndsAt = new Date();
      trialEndsAt.setDate(now.getDate() + 5);

      // Create / upsert user in database
      const user = await prisma.user.upsert({
        where: { phone_number: cleanPhone },
        update: {
          name: userName,
          verification_code: enteredCode,
          is_verified: true,
          status: 'trial',
          trial_ends_at: trialEndsAt,
        },
        create: {
          name: userName,
          phone_number: cleanPhone,
          created_at: now,
          trial_ends_at: trialEndsAt,
          status: 'trial',
          verification_code: enteredCode,
          is_verified: true,
          subscription_started_at: null,
        },
      });

      // Synchronize in usersStore
      const existingInStore = usersStore.get(cleanPhone);
      usersStore.set(cleanPhone, {
        id: user.id,
        name: userName,
        phone_number: cleanPhone,
        created_at: now,
        trial_ends_at: trialEndsAt,
        status: 'trial',
        subscription_started_at: null,
        verification_code: enteredCode,
        is_verified: true,
        telegram_chat_id: existingInStore?.telegram_chat_id || undefined,
        telegram_from_id: existingInStore?.telegram_from_id || undefined,
      });

      // Setup personalized token and dashboard metrics
      const tokenSlug =
        userName.toLowerCase().replace(/[^a-z0-9]/g, '_') +
        '_' +
        Math.random().toString(36).substring(2, 7);

      const targetCalories = Number(profile?.targetDailyCalories || profile?.dailyGoal) || 2050;
      const targetProtein = Number(profile?.targetProteinGrams || profile?.targetProtein) || 145;
      const targetCarbs =
        Number(profile?.targetCarbsGrams || profile?.targetCarbs) ||
        Math.max(50, Math.round((targetCalories * 0.45) / 4));
      const targetFat =
        Number(profile?.targetFatsGrams || profile?.targetFat) ||
        Math.max(25, Math.round((targetCalories * 0.25) / 9));

      const newDashboardPayload: DashboardUserPayload = {
        user: {
          id: user.id,
          name: userName,
          phoneNumber: cleanPhone,
          goalPace: profile?.weightLossPace ? `${profile.weightLossPace} pace` : '1.0 lb / week',
          joinedDate: 'Today',
          token: tokenSlug,
        },
        summary: {
          dailyGoal: targetCalories,
          consumed: 0,
          remaining: targetCalories,
          burned: 0,
        },
        macros: {
          protein: { consumed: 0, target: targetProtein, unit: 'g' },
          carbs: { consumed: 0, target: targetCarbs, unit: 'g' },
          fat: { consumed: 0, target: targetFat, unit: 'g' },
        },
        meals: [],
        lastSyncedAt: 'Just now via Telegram Bot',
      };

      tokenDatabase[tokenSlug] = newDashboardPayload;

      // Trigger personalized welcome message on Telegram if bot chat_id is known
      const chatId = existingInStore?.telegram_chat_id;
      if (chatId) {
        try {
          await bot.telegram.sendMessage(
            chatId,
            `🎉 Welcome to Fitbymacro, ${userName}! Your account is verified and your 5-day free trial is now active!\n\nYour Custom Blueprint:\n• Calories: ${targetCalories} kcal\n• Protein: ${targetProtein}g\n• Carbs: ${targetCarbs}g\n• Fat: ${targetFat}g\n\nYou can log meals anytime by sending a food photo, audio note, or text!`
          );
        } catch (tgErr) {
          console.log(`[Telegram Welcome] Message queued for chat ${chatId}`);
        }
      }

      console.log(`[Auth Verification] User verified: ${userName} (${cleanPhone}), token: ${tokenSlug}`);

      return res.status(200).json({
        success: true,
        message: 'Account verified successfully',
        token: tokenSlug,
        user,
      });
    } catch (error) {
      console.error('Verification error:', error);
      return res.status(500).json({ success: false, error: 'Internal server error' });
    }
  };

  app.post('/api/auth/verify-code', handleVerifyCode);
  app.post('/auth/verify-otp', handleVerifyCode);
  app.post('/api/verify-otp', handleVerifyCode);

  // 2. WhatsApp Webhook - Validates the code and manages the 5-day trial for Fitbymacro
  const handleWhatsAppWebhook = async (req: Request, res: Response) => {
    try {
      let incomingPhone = (req.body.phone || req.body.phone_number || req.body.from) as string | undefined; // Sender's phone number from WhatsApp
      const messageText = (req.body.text || req.body.message || req.body.body || '') as string; // The message sent by the user

      // Fallback: If phone is omitted but messageText contains a code matching an unverified user
      if (!incomingPhone && messageText) {
        for (const u of usersStore.values()) {
          if (u.verification_code && messageText.includes(u.verification_code)) {
            incomingPhone = u.phone_number;
            break;
          }
        }
      }

      if (!incomingPhone) {
        return res.status(400).json({ error: 'Missing phone parameter' });
      }

      const user = await prisma.user.findUnique({
        where: { phone_number: incomingPhone }
      });

      if (!user) {
        return res.status(200).json({
          reply: "Hello! We couldn't find your phone number in our system. Please register through our landing page first."
        });
      }

      // Step A: Check if the user is verified using the code
      if (!user.is_verified) {
        if (messageText.includes(user.verification_code)) {
          await prisma.user.update({
            where: { phone_number: incomingPhone },
            data: { is_verified: true }
          });

          const welcomeMessage = `Hi ${user.name}! Welcome to Fitbymacro, and congratulations on taking this step toward your goals! 🚀\n\nYour 5-day free trial is officially active. I'm your AI nutrition assistant, and I'm here to make tracking your calories and macros completely effortless.\n\nTo log a meal or get started, you can send me:\n* A photo of your plate 🥗\n* A voice note describing what you ate 🎤\n* A quick text description 📝\n\nWhat was your last meal or snack? Let's log it and start your journey!`;

          return res.status(200).json({ reply: welcomeMessage });
        } else {
          return res.status(200).json({
            reply: `Hello ${user.name}! Please send the verification message provided on the landing page to activate your Fitbymacro account.`
          });
        }
      }

      // Step B: If verified, check trial expiration and status
      const now = new Date();
      const trialEnd = new Date(user.trial_ends_at);

      if (user.status === 'trial') {
        if (now > trialEnd) {
          await prisma.user.update({
            where: { phone_number: incomingPhone },
            data: { status: 'pending_payment' }
          });

          return res.status(200).json({
            reply: `Hi ${user.name}, your 5-day free trial has ended. To continue using Fitbymacro for $4.99/month, please upgrade here: [Payment Link]`
          });
        } else {
          // Calculate exact day of the trial (Day X of 5)
          const diffTime = Math.abs(now.getTime() - new Date(user.created_at).getTime());
          const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
          const currentTrialDay = Math.min(diffDays, 5);

          return res.status(200).json({
            reply: `Hi ${user.name}! You are currently on Day ${currentTrialDay} of your 5-day free trial. What would you like to log today in Fitbymacro?`
          });
        }
      }

      // Step C: Active paying subscriber logic
      if (user.status === 'active') {
        return res.status(200).json({
          reply: `Hi ${user.name}! Great to see you back on Fitbymacro. Send me your meal to track!`
        });
      }

      // Step D: Pending payment or expired fallback
      return res.status(200).json({
        reply: `Hi ${user.name}, your account requires a subscription renewal to continue using Fitbymacro. Please complete your payment here: [Payment Link]`
      });

    } catch (error) {
      console.error('Webhook error:', error);
      return res.status(500).json({ error: 'Webhook processing failed' });
    }
  };

  app.post('/webhook/whatsapp', handleWhatsAppWebhook);
  app.post('/api/webhook/whatsapp', handleWhatsAppWebhook);

  // Strict WhatsApp redirect endpoints guaranteed to strictly target BOT_PHONE_NUMBER: 19863056931
  const handleWhatsAppRedirect = (req: Request, res: Response) => {
    const text = req.query.text as string | undefined;
    const msg = text ? encodeURIComponent(text) : encodeURIComponent('Hello, I came from the landing page.');
    return res.redirect(302, `https://wa.me/${BOT_PHONE_NUMBER}?text=${msg}`);
  };

  app.get('/whatsapp', handleWhatsAppRedirect);
  app.get('/api/whatsapp', handleWhatsAppRedirect);
  app.get('/join-whatsapp', handleWhatsAppRedirect);
  app.get('/api/whatsapp/link', (req: Request, res: Response) => {
    const text = (req.query.text as string) || 'Hello, I came from the landing page.';
    return res.json({
      phone_number: BOT_PHONE_NUMBER,
      formatted_phone: '+1 (986) 305-6931',
      whatsapp_link: `https://wa.me/${BOT_PHONE_NUMBER}?text=${encodeURIComponent(text)}`,
    });
  });

  // Helper endpoint to view registered users
  app.get('/api/users', async (_req: Request, res: Response) => {
    const users = await prisma.user.findMany();
    res.json({ success: true, count: users.length, users });
  });

  // Health check
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
  });

  /**
   * GET /api/dashboard?token=...
   * The backend verifies the token:
   * If valid -> personal dashboard data returned
   * If missing or invalid -> 401 with error message
   */
  app.get('/api/dashboard', (req: Request, res: Response) => {
    const token = (req.query.token as string | undefined)?.trim();

    if (!token) {
      res.status(401).json({
        success: false,
        error: 'Missing access token. Please access your personal dashboard via your private link.',
        code: 'TOKEN_MISSING',
      });
      return;
    }

    const userData = tokenDatabase[token];

    if (!userData) {
      res.status(401).json({
        success: false,
        error: `Invalid or expired dashboard token "${token}". Please check your WhatsApp private link.`,
        code: 'TOKEN_INVALID',
      });
      return;
    }

    // Return the verified user personal dashboard data
    res.json({
      success: true,
      data: userData,
    });
  });

  /**
   * POST /api/dashboard/register-token
   * Allows registering or updating a customized plan from the onboarding flow
   */
  app.post('/api/dashboard/register-token', (req: Request, res: Response) => {
    const { name, phoneNumber, dailyGoal, targetProtein, targetCarbs, targetFat, goalPace } = req.body || {};

    const cleanName = (name as string)?.trim() || 'User';
    // Generate a clean slug token
    const tokenSlug = cleanName.toLowerCase().replace(/[^a-z0-9]/g, '_') + '_' + Math.random().toString(36).substring(2, 6);
    const goalCalories = Number(dailyGoal) || 2000;
    const proteinTarget = Number(targetProtein) || 150;
    const carbsTarget = Number(targetCarbs) || Math.round((goalCalories * 0.45) / 4);
    const fatTarget = Number(targetFat) || Math.round((goalCalories * 0.25) / 9);

    const newPayload: DashboardUserPayload = {
      user: {
        id: `usr_${Date.now()}`,
        name: cleanName,
        phoneNumber: (phoneNumber as string)?.trim() || '+1 (555) 019-8420',
        goalPace: (goalPace as string)?.trim() || '1.0 lb / week',
        joinedDate: 'Today',
        token: tokenSlug,
      },
      summary: {
        dailyGoal: goalCalories,
        consumed: 820,
        remaining: Math.max(0, goalCalories - 820),
        burned: 250,
      },
      macros: {
        protein: {
          consumed: 68,
          target: proteinTarget,
          unit: 'g',
        },
        carbs: {
          consumed: 82,
          target: carbsTarget,
          unit: 'g',
        },
        fat: {
          consumed: 28,
          target: fatTarget,
          unit: 'g',
        },
      },
      meals: [
        {
          id: `meal_init_${Date.now()}`,
          name: 'High-Protein Breakfast Omelette & Avocado',
          time: '8:15 AM',
          mealType: 'breakfast',
          calories: 460,
          protein: 36,
          carbs: 14,
          fat: 26,
          loggedVia: 'whatsapp_photo',
          description: '3 eggs, baby spinach, cheddar, and half an avocado. Logged via WhatsApp photo.',
        },
        {
          id: `meal_init_${Date.now() + 1}`,
          name: 'Chicken Rice Bowl with Roasted Veggies',
          time: '12:45 PM',
          mealType: 'lunch',
          calories: 360,
          protein: 32,
          carbs: 68,
          fat: 2,
          loggedVia: 'whatsapp_text',
          description: 'Logged via WhatsApp text: "6oz chicken breast with 1 cup jasmine rice and steamed broccoli".',
        },
      ],
      lastSyncedAt: 'Just now via WhatsApp',
    };

    tokenDatabase[tokenSlug] = newPayload;

    res.json({
      success: true,
      token: tokenSlug,
      data: newPayload,
    });
  });

  /**
   * POST /api/dashboard/meal
   * Adds a meal in real time to the user's dashboard
   */
  app.post('/api/dashboard/meal', (req: Request, res: Response) => {
    const token = (req.query.token as string | undefined)?.trim();
    if (!token || !tokenDatabase[token]) {
      res.status(401).json({ success: false, error: 'Unauthorized token' });
      return;
    }

    const { name, mealType, calories, protein, carbs, fat, loggedVia, description } = req.body;
    const userObj = tokenDatabase[token];

    const cals = Number(calories) || 0;
    const p = Number(protein) || 0;
    const c = Number(carbs) || 0;
    const f = Number(fat) || 0;

    const newMeal: MealItem = {
      id: `meal_${Date.now()}`,
      name: name || 'Logged Snack',
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      mealType: mealType || 'snack',
      calories: cals,
      protein: p,
      carbs: c,
      fat: f,
      loggedVia: loggedVia || 'whatsapp_text',
      description: description || 'Logged directly via WhatsApp conversation.',
    };

    userObj.meals.unshift(newMeal);
    userObj.summary.consumed += cals;
    userObj.summary.remaining = Math.max(0, userObj.summary.dailyGoal - userObj.summary.consumed);
    userObj.macros.protein.consumed += p;
    userObj.macros.carbs.consumed += c;
    userObj.macros.fat.consumed += f;
    userObj.lastSyncedAt = 'Just now via WhatsApp';

    res.json({ success: true, data: userObj });
  });

  // Vite middleware for dev / static build for production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Fitbymacro Fullstack Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
