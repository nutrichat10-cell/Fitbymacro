import express from 'express';
import type { Request, Response } from 'express';
import path from 'path';
import crypto from 'crypto';
import { createServer as createViteServer } from 'vite';
import { Telegraf } from 'telegraf';
import { GoogleGenAI, Type } from '@google/genai';
import { query, getPool } from './src/db.ts';
import { formatMealTimestamp, isValidTimezone, resolveValidTimezone } from './src/utils/dateTime.ts';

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

export interface DayHistoryItem {
  date: string;
  dayLabel: string;
  calories: {
    consumed: number;
    target: number;
    remaining: number;
  };
  macros: {
    protein: { consumed: number; target: number; unit: string };
    carbs: { consumed: number; target: number; unit: string };
    fat: { consumed: number; target: number; unit: string };
  };
  mealsCount: number;
  status: 'on_track' | 'under' | 'over';
}

interface DashboardUserPayload {
  user: {
    id: string;
    firstName: string;
    lastName?: string;
    name: string;
    phoneNumber: string;
    goalPace: string;
    joinedDate: string;
    goal?: string | null;
    connectedPlatform?: 'telegram' | 'whatsapp';
    connected_platform?: 'telegram' | 'whatsapp';
    otp_channel?: 'telegram' | 'whatsapp' | string;
    otpChannel?: 'telegram' | 'whatsapp' | string;
    telegramChatId?: string | number;
    telegram_chat_id?: string | number;
    status?: 'trial' | 'active' | 'pending_payment' | 'expired' | 'canceled';
    trialEndsAt?: string | null;
  };
  nutritionTargets: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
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
  today: {
    date: string;
    consumed: {
      calories: number;
      protein: number;
      carbs: number;
      fat: number;
    };
    remaining: {
      calories: number;
      protein: number;
      carbs: number;
      fat: number;
    };
    percentage: number;
    meals: MealItem[];
  };
  meals: MealItem[];
  history: DayHistoryItem[];
  lastSyncedAt: string;
}

// In-memory persistent database for verified user tokens
const tokenDatabase: Record<string, DashboardUserPayload> = {
  demo_user: {
    user: {
      id: 'usr_demo_01',
      firstName: 'Alex',
      lastName: 'Morgan',
      name: 'Alex Morgan',
      phoneNumber: '+1 (555) 234-5678',
      goalPace: '1.0 lb / week (Moderate deficit)',
      joinedDate: 'Sep 15, 2026',
      status: 'trial',
      trialEndsAt: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
    },
    nutritionTargets: {
      calories: 2050,
      protein: 160,
      carbs: 210,
      fat: 65,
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
    today: {
      date: 'Today, Oct 7',
      consumed: {
        calories: 1420,
        protein: 132,
        carbs: 145,
        fat: 48,
      },
      remaining: {
        calories: 630,
        protein: 28,
        carbs: 65,
        fat: 17,
      },
      percentage: 69,
      meals: [], // will be synced with meals array below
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
    history: [
      {
        date: '2026-10-06',
        dayLabel: 'Yesterday',
        calories: { consumed: 1980, target: 2050, remaining: 70 },
        macros: {
          protein: { consumed: 158, target: 160, unit: 'g' },
          carbs: { consumed: 202, target: 210, unit: 'g' },
          fat: { consumed: 63, target: 65, unit: 'g' },
        },
        mealsCount: 4,
        status: 'on_track',
      },
      {
        date: '2026-10-05',
        dayLabel: 'Monday, Oct 5',
        calories: { consumed: 2040, target: 2050, remaining: 10 },
        macros: {
          protein: { consumed: 162, target: 160, unit: 'g' },
          carbs: { consumed: 198, target: 210, unit: 'g' },
          fat: { consumed: 66, target: 65, unit: 'g' },
        },
        mealsCount: 4,
        status: 'on_track',
      },
      {
        date: '2026-10-04',
        dayLabel: 'Sunday, Oct 4',
        calories: { consumed: 1890, target: 2050, remaining: 160 },
        macros: {
          protein: { consumed: 145, target: 160, unit: 'g' },
          carbs: { consumed: 190, target: 210, unit: 'g' },
          fat: { consumed: 60, target: 65, unit: 'g' },
        },
        mealsCount: 3,
        status: 'under',
      },
      {
        date: '2026-10-03',
        dayLabel: 'Saturday, Oct 3',
        calories: { consumed: 2010, target: 2050, remaining: 40 },
        macros: {
          protein: { consumed: 155, target: 160, unit: 'g' },
          carbs: { consumed: 205, target: 210, unit: 'g' },
          fat: { consumed: 64, target: 65, unit: 'g' },
        },
        mealsCount: 4,
        status: 'on_track',
      },
      {
        date: '2026-10-02',
        dayLabel: 'Friday, Oct 2',
        calories: { consumed: 2070, target: 2050, remaining: 0 },
        macros: {
          protein: { consumed: 165, target: 160, unit: 'g' },
          carbs: { consumed: 212, target: 210, unit: 'g' },
          fat: { consumed: 67, target: 65, unit: 'g' },
        },
        mealsCount: 4,
        status: 'on_track',
      },
    ],
    lastSyncedAt: 'Just now via WhatsApp',
  },
  fitbymacro_demo_token: {
    user: {
      id: 'usr_demo_02',
      firstName: 'Jordan',
      name: 'Jordan Lee',
      phoneNumber: '+1 (555) 890-1234',
      goalPace: '0.5 lb / week (Slow & sustainable)',
      joinedDate: 'Sep 18, 2026',
    },
    nutritionTargets: {
      calories: 2200,
      protein: 175,
      carbs: 225,
      fat: 70,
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
    today: {
      date: 'Today, Oct 7',
      consumed: {
        calories: 1650,
        protein: 148,
        carbs: 168,
        fat: 52,
      },
      remaining: {
        calories: 550,
        protein: 27,
        carbs: 57,
        fat: 18,
      },
      percentage: 75,
      meals: [],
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
    history: [
      {
        date: '2026-10-06',
        dayLabel: 'Yesterday',
        calories: { consumed: 2180, target: 2200, remaining: 20 },
        macros: {
          protein: { consumed: 172, target: 175, unit: 'g' },
          carbs: { consumed: 220, target: 225, unit: 'g' },
          fat: { consumed: 69, target: 70, unit: 'g' },
        },
        mealsCount: 3,
        status: 'on_track',
      },
      {
        date: '2026-10-05',
        dayLabel: 'Monday, Oct 5',
        calories: { consumed: 2150, target: 2200, remaining: 50 },
        macros: {
          protein: { consumed: 170, target: 175, unit: 'g' },
          carbs: { consumed: 218, target: 225, unit: 'g' },
          fat: { consumed: 68, target: 70, unit: 'g' },
        },
        mealsCount: 4,
        status: 'on_track',
      },
    ],
    lastSyncedAt: '3 minutes ago via WhatsApp',
  },
};
// Sync today.meals with meals
tokenDatabase.demo_user.today.meals = tokenDatabase.demo_user.meals;
tokenDatabase.fitbymacro_demo_token.today.meals = tokenDatabase.fitbymacro_demo_token.meals;
tokenDatabase['+15552345678'] = tokenDatabase.demo_user;
tokenDatabase['15552345678'] = tokenDatabase.demo_user;
tokenDatabase['+1 (555) 234-5678'] = tokenDatabase.demo_user;

// Seed Tal user in tokenDatabase
tokenDatabase['tal_token'] = {
  user: {
    id: 'usr_demo_tal',
    firstName: 'טל',
    name: 'טל',
    phoneNumber: '+19863056931',
    goalPace: '1.0 lb / week (Deficit)',
    joinedDate: 'Sep 20, 2026',
  },
  nutritionTargets: {
    calories: 2150,
    protein: 165,
    carbs: 210,
    fat: 65,
  },
  summary: {
    dailyGoal: 2150,
    consumed: 1540,
    remaining: 610,
    burned: 350,
  },
  macros: {
    protein: { consumed: 135, target: 165, unit: 'g' },
    carbs: { consumed: 155, target: 210, unit: 'g' },
    fat: { consumed: 42, target: 65, unit: 'g' },
  },
  today: {
    date: 'Today, Oct 7',
    consumed: { calories: 1540, protein: 135, carbs: 155, fat: 42 },
    remaining: { calories: 610, protein: 30, carbs: 55, fat: 23 },
    percentage: 71,
    meals: [
      {
        id: 'tal_m1',
        name: 'שקשוקה עגבניות עם 3 ביצים ולחם קל',
        time: '9:00 AM',
        mealType: 'breakfast',
        calories: 450,
        protein: 28,
        carbs: 45,
        fat: 16,
        loggedVia: 'whatsapp_photo',
        description: 'שקשוקה מעגבניות טריות, 3 ביצים, פרוסת לחם קל',
      },
      {
        id: 'tal_m2',
        name: 'חזה עוף על האש עם אורז בסמטי וסלט ירקות',
        time: '1:30 PM',
        mealType: 'lunch',
        calories: 620,
        protein: 60,
        carbs: 65,
        fat: 14,
        loggedVia: 'whatsapp_voice',
        description: 'הודעה קולית: 200 גרם חזה עוף על האש, כוס אורז וסלט ירקות',
      },
      {
        id: 'tal_m3',
        name: 'יוגורט חלבון PRO בננה עם כפית דבש',
        time: '5:00 PM',
        mealType: 'snack',
        calories: 270,
        protein: 25,
        carbs: 35,
        fat: 4,
        loggedVia: 'whatsapp_text',
        description: 'יוגורט דנונה פרו בננה וכפית דבש',
      },
      {
        id: 'tal_m4',
        name: 'פילה סלמון בתנור עם שעועית ירוקה',
        time: '7:45 PM',
        mealType: 'dinner',
        calories: 470,
        protein: 42,
        carbs: 10,
        fat: 22,
        loggedVia: 'whatsapp_photo',
        description: 'סלמון אפוי ברוטב שום לימון ושעועית ירוקה',
      },
    ],
  },
  meals: [],
  history: [
    {
      date: '2026-10-06',
      dayLabel: 'Yesterday',
      calories: { consumed: 2100, target: 2150, remaining: 50 },
      macros: {
        protein: { consumed: 160, target: 165, unit: 'g' },
        carbs: { consumed: 205, target: 210, unit: 'g' },
        fat: { consumed: 62, target: 65, unit: 'g' },
      },
      mealsCount: 4,
      status: 'on_track',
    },
    {
      date: '2026-10-05',
      dayLabel: 'Monday, Oct 5',
      calories: { consumed: 2130, target: 2150, remaining: 20 },
      macros: {
        protein: { consumed: 164, target: 165, unit: 'g' },
        carbs: { consumed: 208, target: 210, unit: 'g' },
        fat: { consumed: 63, target: 65, unit: 'g' },
      },
      mealsCount: 3,
      status: 'on_track',
    },
    {
      date: '2026-10-04',
      dayLabel: 'Sunday, Oct 4',
      calories: { consumed: 2080, target: 2150, remaining: 70 },
      macros: {
        protein: { consumed: 158, target: 165, unit: 'g' },
        carbs: { consumed: 200, target: 210, unit: 'g' },
        fat: { consumed: 61, target: 65, unit: 'g' },
      },
      mealsCount: 4,
      status: 'on_track',
    },
  ],
  lastSyncedAt: 'Just now via WhatsApp',
};
tokenDatabase['tal_token'].meals = tokenDatabase['tal_token'].today.meals;
tokenDatabase['+19863056931'] = tokenDatabase['tal_token'];
tokenDatabase['19863056931'] = tokenDatabase['tal_token'];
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
  status: 'trial' | 'active' | 'pending_payment' | 'expired' | 'canceled';
  subscription_started_at: Date | null;
  verification_code?: string;
  otp_code_hash?: string | null;
  otp_expires_at?: Date | null;
  otp_attempts?: number;
  otp_channel?: string | null;
  is_verified: boolean;
  telegram_chat_id?: string | number | null;
  telegram_from_id?: string | number | null;
  telegram_username?: string | null;
  timezone?: string | null;
  subscription_plan?: 'monthly' | 'yearly' | null;
  updated_at?: Date;
}

export interface DbUserRow {
  id: string;
  name: string;
  phone_number: string;
  status: 'trial' | 'active' | 'pending_payment' | 'expired' | 'canceled';
  is_verified: boolean;
  trial_ends_at: Date | string;
  subscription_started_at: Date | string | null;
  subscription_plan?: string | null;
  otp_code_hash: string | null;
  otp_expires_at: Date | string | null;
  otp_attempts: number;
  otp_channel?: string | null;
  telegram_chat_id: string | number | null;
  telegram_from_id: string | number | null;
  telegram_username: string | null;
  timezone?: string | null;
  created_at: Date | string;
  updated_at: Date | string;
}

export interface DbNutritionProfileRow {
  id: string;
  user_id: string;
  age: number | null;
  height_cm: number | null;
  current_weight_kg: number | null;
  sex: string | null;
  activity_level: string;
  goal: string;
  target_weight_kg: number | null;
  progress_rate_kg_per_week: number | null;
  goal_pace: string | null;
  target_calories: number;
  target_protein_g: number;
  target_carbs_g: number;
  target_fat_g: number;
  created_at: Date | string;
  updated_at: Date | string;
}

export interface DbMealRow {
  id: string;
  user_id: string;
  name: string;
  meal_time: Date | string;
  meal_type: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  logged_via: 'whatsapp_photo' | 'whatsapp_text' | 'whatsapp_voice' | 'telegram_photo' | 'telegram_text' | 'telegram_voice' | 'web_manual' | 'api';
  description: string | null;
  photo_url: string | null;
  idempotency_key: string | null;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  created_at: Date | string;
  updated_at: Date | string;
}

export interface DbFoodItemRow {
  id: string;
  meal_id: string;
  name: string;
  portion_description: string | null;
  amount_grams: number | null;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  detection_confidence: number | null;
  quantity_confidence: number | null;
  created_at: Date | string;
}

export function mapDbRowToUser(row: DbUserRow): DatabaseUser {
  return {
    id: row.id,
    name: row.name,
    phone_number: row.phone_number,
    status: row.status,
    is_verified: Boolean(row.is_verified),
    trial_ends_at: new Date(row.trial_ends_at),
    subscription_started_at: row.subscription_started_at ? new Date(row.subscription_started_at) : null,
    subscription_plan: (row.subscription_plan === 'yearly' ? 'yearly' : 'monthly'),
    otp_code_hash: row.otp_code_hash,
    otp_expires_at: row.otp_expires_at ? new Date(row.otp_expires_at) : null,
    otp_attempts: Number(row.otp_attempts) || 0,
    otp_channel: row.otp_channel || null,
    telegram_chat_id: row.telegram_chat_id,
    telegram_from_id: row.telegram_from_id,
    telegram_username: row.telegram_username,
    created_at: new Date(row.created_at),
    updated_at: new Date(row.updated_at),
  };
}

const BOT_PHONE_NUMBER = "19863056931";
const TELEGRAM_BOT_USERNAME = "fitbymacro_bot";
const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || "1234567890:AAEBOT_TOKEN_PLACEHOLDER_FITBYMACRO";

// Instantiate Telegraf bot
export const bot = new Telegraf(TELEGRAM_BOT_TOKEN);

// Instantiate Gemini API client
export const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// In-flight deduplication set for Telegram webhook messages
const inFlightMealLogs = new Set<string>();

// Helper function to generate a cryptographically secure 4-digit verification code
function generateVerificationCode(): string {
  return crypto.randomInt(1000, 10000).toString();
}

// SHA-256 hash for secure storage in PostgreSQL users.otp_code_hash
function hashOtpCode(code: string): string {
  return crypto.createHash('sha256').update(code.trim()).digest('hex');
}

// SHA-256 hash for sessions.token_hash
function hashSessionToken(token: string): string {
  return crypto.createHash('sha256').update(token.trim()).digest('hex');
}

// Timing-safe verification of entered code against stored hash
function verifyOtpCode(inputCode: string, storedHash?: string | null): boolean {
  if (!storedHash || !inputCode) return false;
  const inputHash = hashOtpCode(inputCode);
  try {
    return crypto.timingSafeEqual(Buffer.from(inputHash, 'utf8'), Buffer.from(storedHash, 'utf8'));
  } catch {
    return inputHash === storedHash;
  }
}

// In-memory active session cache to ensure session retention even if DB connection degrades
const inMemorySessions = new Map<string, { userId: string; expiresAt: Date }>();

/**
 * Persists a user session in PostgreSQL sessions table
 */
async function saveUserSession(userId: string, token: string, userAgent?: string, ipAddress?: string): Promise<void> {
  const tokenHash = hashSessionToken(token);
  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days
  inMemorySessions.set(tokenHash, { userId, expiresAt });
  try {
    const sessionId = `sess_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    await query(
      `INSERT INTO sessions (id, user_id, token_hash, expires_at, user_agent, ip_address, created_at, last_active_at)
       VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW())
       ON CONFLICT (token_hash) DO UPDATE SET last_active_at = NOW(), expires_at = $4`,
      [sessionId, userId, tokenHash, expiresAt, userAgent || null, ipAddress || null]
    );
  } catch (err: any) {
    console.error('[saveUserSession Error]:', err.message);
  }
}

/**
 * Resolves a userId strictly from a valid, non-expired, non-revoked session token in PostgreSQL sessions table.
 * Crucially: Phone numbers alone MUST NEVER grant access to dashboard or allow writing user data.
 */
async function resolveUserIdFromSessionToken(rawToken: string): Promise<string | null> {
  if (!rawToken || typeof rawToken !== 'string') return null;
  const trimmed = rawToken.trim();
  if (!trimmed) return null;

  // Security check: If the token is formatted as a phone number, reject immediately!
  const cleanDigits = trimmed.replace(/\D/g, '');
  if ((trimmed.startsWith('+') && cleanDigits.length >= 8) || (cleanDigits.length >= 9 && cleanDigits === trimmed)) {
    return null;
  }

  // Handle explicit demo tokens
  if (trimmed === 'demo_user' || trimmed === 'demo') {
    return 'usr_demo_01';
  }

  const tokenHash = hashSessionToken(trimmed);
  try {
    // Look up strictly by session token hash in sessions table
    const sessRes = await query<{ user_id: string }>(
      `SELECT user_id FROM sessions 
       WHERE token_hash = $1 
         AND (expires_at IS NULL OR expires_at > NOW()) 
         AND revoked_at IS NULL 
       LIMIT 1`,
      [tokenHash]
    );
    if (sessRes.rows.length > 0) {
      // Touch last_active_at asynchronously
      query(`UPDATE sessions SET last_active_at = NOW() WHERE token_hash = $1`, [tokenHash]).catch(() => {});
      return sessRes.rows[0].user_id;
    }
  } catch (err: any) {
    console.error('[resolveUserIdFromSessionToken Error]: Query failed');
  }

  // Memory fallback for session retention if database query fails or during cold start
  if (inMemorySessions.has(tokenHash)) {
    const mem = inMemorySessions.get(tokenHash)!;
    if (!mem.expiresAt || mem.expiresAt > new Date()) {
      return mem.userId;
    }
  }

  if (tokenDatabase[trimmed]?.user?.id) {
    return tokenDatabase[trimmed].user.id;
  }

  return null;
}

// Alias for backwards compatibility
const resolveUserIdFromTokenOrPhone = resolveUserIdFromSessionToken;

/**
 * Infers a standard IANA timezone from a phone country calling code
 */
export function inferTimezoneFromPhone(phone?: string | null): string {
  if (!phone) return 'UTC';
  const clean = phone.replace(/\D/g, '');
  if (clean.startsWith('972')) return 'Asia/Jerusalem';
  if (clean.startsWith('91')) return 'Asia/Kolkata';
  if (clean.startsWith('55')) return 'America/Sao_Paulo';
  if (clean.startsWith('52')) return 'America/Mexico_City';
  if (clean.startsWith('54')) return 'America/Argentina/Buenos_Aires';
  if (clean.startsWith('57')) return 'America/Bogota';
  if (clean.startsWith('56')) return 'America/Santiago';
  if (clean.startsWith('44')) return 'Europe/London';
  if (clean.startsWith('1')) return 'America/New_York';
  return 'UTC';
}

/**
 * Resolves request timezone from headers, query params, or user phone fallback
 */
export function resolveRequestTimezone(req: Request, fallbackPhone?: string | null): string {
  const headerTz = req.headers['x-timezone'] as string | undefined;
  if (headerTz && isValidTimezone(headerTz)) {
    return headerTz.trim();
  }
  const queryTz = req.query.tz as string | undefined;
  if (queryTz && isValidTimezone(queryTz)) {
    return queryTz.trim();
  }
  if (fallbackPhone) {
    const phoneTz = inferTimezoneFromPhone(fallbackPhone);
    if (isValidTimezone(phoneTz)) return phoneTz;
  }
  return 'UTC';
}

/**
 * Loads a user's dashboard data from PostgreSQL (users, nutrition_profiles, meals, food_items)
 * Accurately calculates daily consumed totals based on timezone.
 */
async function getDashboardDataFromDb(
  userId: string,
  userTimezone: string = 'UTC'
): Promise<DashboardUserPayload | null> {
  const resolvedTz = resolveValidTimezone(userTimezone, 'UTC');
  try {
    const userRes = await query<DbUserRow>('SELECT * FROM users WHERE id = $1 LIMIT 1', [userId]);
    if (userRes.rows.length === 0) return null;
    const user = userRes.rows[0];

    // Load nutrition profile
    const profileRes = await query<DbNutritionProfileRow>(
      'SELECT * FROM nutrition_profiles WHERE user_id = $1 LIMIT 1',
      [userId]
    );
    const profile = profileRes.rows[0] || null;

    // Daily targets from PostgreSQL profile. If no profile has been saved yet, do not invent replacement values.
    const dailyGoal = Number(profile?.target_calories) || 0;
    const targetProtein = Number(profile?.target_protein_g) || 0;
    const targetCarbs = Number(profile?.target_carbs_g) || 0;
    const targetFat = Number(profile?.target_fat_g) || 0;
    const goalPace = profile?.goal_pace || '1.0 lb / week';

    // Load meals
    const mealsRes = await query<DbMealRow>(
      'SELECT * FROM meals WHERE user_id = $1 ORDER BY meal_time DESC LIMIT 100',
      [userId]
    );

    // Load food items for all meals
    const mealIds = mealsRes.rows.map(m => m.id);
    const foodItemsByMeal: Record<string, DbFoodItemRow[]> = {};
    if (mealIds.length > 0) {
      try {
        const fiRes = await query<DbFoodItemRow>(
          'SELECT * FROM food_items WHERE meal_id = ANY($1) ORDER BY created_at ASC',
          [mealIds]
        );
        for (const fi of fiRes.rows) {
          if (!foodItemsByMeal[fi.meal_id]) foodItemsByMeal[fi.meal_id] = [];
          foodItemsByMeal[fi.meal_id].push(fi);
        }
      } catch (fiErr: any) {
        console.error('[getDashboardDataFromDb FoodItems Error]:', fiErr.message);
      }
    }

    const allMeals: (MealItem & { rawMealTime: Date })[] = mealsRes.rows.map(m => {
      const d = new Date(m.meal_time);
      const timeStr = formatMealTimestamp(m.meal_time, resolvedTz);
      return {
        id: m.id,
        name: m.name,
        time: timeStr,
        mealType: m.meal_type,
        calories: Number(m.calories) || 0,
        protein: Number(m.protein_g) || 0,
        carbs: Number(m.carbs_g) || 0,
        fat: Number(m.fat_g) || 0,
        loggedVia: (m.logged_via.startsWith('whatsapp') || m.logged_via.startsWith('telegram'))
          ? (m.logged_via as any)
          : 'whatsapp_photo',
        description: m.description || undefined,
        photoUrl: m.photo_url || undefined,
        rawMealTime: d,
      };
    });

    // Format local date string in the requested timezone
    const getLocalDateStr = (d: Date, tz: string): string => {
      try {
        return new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
      } catch {
        return d.toISOString().split('T')[0];
      }
    };

    const now = new Date();
    const todayDateStr = getLocalDateStr(now, resolvedTz);

    // Filter meals for Today strictly by user's timezone date
    const todayMeals = allMeals.filter(m => getLocalDateStr(m.rawMealTime, resolvedTz) === todayDateStr);
    const pastMeals = allMeals.filter(m => getLocalDateStr(m.rawMealTime, resolvedTz) !== todayDateStr);

    // Sum macros consumed TODAY only
    let consumedCalories = 0;
    let consumedProtein = 0;
    let consumedCarbs = 0;
    let consumedFat = 0;

    for (const m of todayMeals) {
      consumedCalories += m.calories;
      consumedProtein += m.protein;
      consumedCarbs += m.carbs;
      consumedFat += m.fat;
    }

    const remainingCalories = dailyGoal > 0 ? Math.max(0, dailyGoal - consumedCalories) : 0;
    const remainingProtein = targetProtein > 0 ? Math.max(0, targetProtein - consumedProtein) : 0;
    const remainingCarbs = targetCarbs > 0 ? Math.max(0, targetCarbs - consumedCarbs) : 0;
    const remainingFat = targetFat > 0 ? Math.max(0, targetFat - consumedFat) : 0;
    const percentage = dailyGoal > 0 ? Math.min(100, Math.round((consumedCalories / dailyGoal) * 100)) : 0;

    const firstName = user.name.split(' ')[0] || user.name;
    const joinedDate = new Date(user.created_at).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

    // Group past meals into History items
    const historyMap: Record<string, { calories: number; protein: number; carbs: number; fat: number; count: number; dateObj: Date }> = {};
    for (const m of pastMeals) {
      const dKey = getLocalDateStr(m.rawMealTime, resolvedTz);
      if (!historyMap[dKey]) {
        historyMap[dKey] = { calories: 0, protein: 0, carbs: 0, fat: 0, count: 0, dateObj: m.rawMealTime };
      }
      historyMap[dKey].calories += m.calories;
      historyMap[dKey].protein += m.protein;
      historyMap[dKey].carbs += m.carbs;
      historyMap[dKey].fat += m.fat;
      historyMap[dKey].count += 1;
    }

    const historyItems: DayHistoryItem[] = Object.keys(historyMap).slice(0, 7).map(dKey => {
      const h = historyMap[dKey];
      return {
        date: dKey,
        dayLabel: h.dateObj.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
        calories: {
          consumed: h.calories,
          target: dailyGoal,
          remaining: Math.max(0, dailyGoal - h.calories),
        },
        macros: {
          protein: { consumed: h.protein, target: targetProtein, unit: 'g' },
          carbs: { consumed: h.carbs, target: targetCarbs, unit: 'g' },
          fat: { consumed: h.fat, target: targetFat, unit: 'g' },
        },
        mealsCount: h.count,
        status: h.calories > dailyGoal + 100 ? 'over' : h.calories < dailyGoal - 300 ? 'under' : 'on_track',
      };
    });

    // Clean MealItem without rawMealTime for client response
    const cleanTodayMeals: MealItem[] = todayMeals.map(({ rawMealTime, ...rest }) => rest);
    const cleanAllMeals: MealItem[] = allMeals.map(({ rawMealTime, ...rest }) => rest);

    const userOtpChannel = (user.otp_channel || '').toString().toLowerCase().trim();
    const isTelegramUser = userOtpChannel === 'telegram'
      ? true
      : userOtpChannel === 'whatsapp'
      ? false
      : Boolean(user.telegram_chat_id || (user.phone_number && user.phone_number.startsWith('tg_')));

    const payload: DashboardUserPayload = {
      user: {
        id: user.id,
        firstName,
        lastName: user.name.split(' ').slice(1).join(' '),
        name: user.name,
        phoneNumber: user.phone_number,
        goalPace,
        joinedDate,
        goal: profile?.goal || null,
        connectedPlatform: isTelegramUser ? 'telegram' : 'whatsapp',
        connected_platform: isTelegramUser ? 'telegram' : 'whatsapp',
        otp_channel: user.otp_channel || (isTelegramUser ? 'telegram' : 'whatsapp'),
        otpChannel: user.otp_channel || (isTelegramUser ? 'telegram' : 'whatsapp'),
        telegramChatId: user.telegram_chat_id || undefined,
        telegram_chat_id: user.telegram_chat_id || undefined,
        status: user.status,
        trialEndsAt: user.trial_ends_at ? (typeof user.trial_ends_at === 'string' ? user.trial_ends_at : user.trial_ends_at.toISOString()) : null,
      },
      nutritionTargets: {
        calories: dailyGoal,
        protein: targetProtein,
        carbs: targetCarbs,
        fat: targetFat,
      },
      summary: {
        dailyGoal,
        consumed: consumedCalories,
        remaining: remainingCalories,
        burned: 320,
      },
      macros: {
        protein: {
          consumed: consumedProtein,
          target: targetProtein,
          unit: 'g',
        },
        carbs: {
          consumed: consumedCarbs,
          target: targetCarbs,
          unit: 'g',
        },
        fat: {
          consumed: consumedFat,
          target: targetFat,
          unit: 'g',
        },
      },
      today: {
        date: `Today, ${now.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`,
        consumed: {
          calories: consumedCalories,
          protein: consumedProtein,
          carbs: consumedCarbs,
          fat: consumedFat,
        },
        remaining: {
          calories: remainingCalories,
          protein: remainingProtein,
          carbs: remainingCarbs,
          fat: remainingFat,
        },
        percentage,
        meals: cleanTodayMeals,
      },
      meals: cleanTodayMeals.length > 0 ? cleanTodayMeals : cleanAllMeals,
      history: historyItems,
      lastSyncedAt: isTelegramUser ? 'Just now via Telegram' : 'Just now via WhatsApp',
    };

    return payload;
  } catch (err: any) {
    console.error('[getDashboardDataFromDb Error]:', err.message);
    return null;
  }
}

/**
 * Saves a meal to the meals table and associated food items to food_items table in Neon PostgreSQL.
 * Uses an atomic transaction and checks idempotency_key to prevent duplicate entries on retry.
 */
async function saveMealToDb(
  userId: string,
  meal: {
    id?: string;
    name: string;
    mealType?: string;
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    loggedVia?: string;
    description?: string;
    photoUrl?: string;
    idempotencyKey?: string;
    foodItems?: Array<{
      name: string;
      portionDescription?: string;
      amountGrams?: number;
      calories?: number;
      protein?: number;
      carbs?: number;
      fat?: number;
    }>;
  },
  userTimezone: string = 'UTC'
): Promise<MealItem | null> {
  const resolvedTz = resolveValidTimezone(userTimezone, 'UTC');
  const pool = getPool();
  const client = await pool.connect();
  try {
    // 1. Check idempotency_key if provided
    if (meal.idempotencyKey && meal.idempotencyKey.trim() !== '') {
      const existingRes = await client.query<DbMealRow>(
        `SELECT * FROM meals WHERE user_id = $1 AND idempotency_key = $2 LIMIT 1`,
        [userId, meal.idempotencyKey.trim()]
      );
      if (existingRes.rows.length > 0) {
        const existing = existingRes.rows[0];
        const d = new Date(existing.meal_time);
        return {
          id: existing.id,
          name: existing.name,
          time: formatMealTimestamp(existing.meal_time, resolvedTz),
          mealType: existing.meal_type,
          calories: Number(existing.calories) || 0,
          protein: Number(existing.protein_g) || 0,
          carbs: Number(existing.carbs_g) || 0,
          fat: Number(existing.fat_g) || 0,
          loggedVia: existing.logged_via as any,
          description: existing.description || undefined,
          photoUrl: existing.photo_url || undefined,
        };
      }
    }

    await client.query('BEGIN');

    const mealId = meal.id || `meal_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const now = new Date();
    const validMealType = ['breakfast', 'lunch', 'dinner', 'snack'].includes(meal.mealType || '')
      ? (meal.mealType as any)
      : 'snack';
    const validLoggedVia = [
      'whatsapp_photo',
      'whatsapp_text',
      'whatsapp_voice',
      'telegram_photo',
      'telegram_text',
      'telegram_voice',
      'web_manual',
      'api',
    ].includes(meal.loggedVia || '')
      ? meal.loggedVia
      : 'whatsapp_photo';

    await client.query(
      `INSERT INTO meals (
        id, user_id, name, meal_time, meal_type, logged_via,
        calories, protein_g, carbs_g, fat_g, description, photo_url,
        idempotency_key, created_at, updated_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $14)
      ON CONFLICT (id) DO UPDATE SET
        name = EXCLUDED.name,
        calories = EXCLUDED.calories,
        protein_g = EXCLUDED.protein_g,
        carbs_g = EXCLUDED.carbs_g,
        fat_g = EXCLUDED.fat_g,
        updated_at = NOW()`,
      [
        mealId,
        userId,
        meal.name.trim() || 'Logged Meal',
        now,
        validMealType,
        validLoggedVia,
        Math.max(0, Math.round(meal.calories)),
        Math.max(0, Number(meal.protein) || 0),
        Math.max(0, Number(meal.carbs) || 0),
        Math.max(0, Number(meal.fat) || 0),
        meal.description || null,
        meal.photoUrl || null,
        meal.idempotencyKey?.trim() || null,
        now,
      ]
    );

    // 2. Persist food items in food_items table
    const itemsToInsert = (meal.foodItems && meal.foodItems.length > 0)
      ? meal.foodItems
      : [{
          name: meal.name.trim() || 'Logged Meal',
          portionDescription: meal.description || '1 serving',
          amountGrams: undefined,
          calories: Math.max(0, Math.round(meal.calories)),
          protein: Math.max(0, Number(meal.protein) || 0),
          carbs: Math.max(0, Number(meal.carbs) || 0),
          fat: Math.max(0, Number(meal.fat) || 0),
        }];

    for (const fi of itemsToInsert) {
      const fiId = `fi_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      await client.query(
        `INSERT INTO food_items (
          id, meal_id, name, portion_description, amount_grams,
          calories, protein_g, carbs_g, fat_g,
          detection_confidence, quantity_confidence, created_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 0.95, 0.90, NOW())`,
        [
          fiId,
          mealId,
          fi.name.trim() || 'Food item',
          fi.portionDescription || null,
          fi.amountGrams ? Number(fi.amountGrams) : null,
          Math.max(0, Math.round(fi.calories || 0)),
          Math.max(0, Number(fi.protein) || 0),
          Math.max(0, Number(fi.carbs) || 0),
          Math.max(0, Number(fi.fat) || 0),
        ]
      );
    }

    await client.query('COMMIT');

    return {
      id: mealId,
      name: meal.name.trim() || 'Logged Meal',
      time: formatMealTimestamp(now, resolvedTz),
      mealType: validMealType,
      calories: Math.max(0, Math.round(meal.calories)),
      protein: Math.max(0, Number(meal.protein) || 0),
      carbs: Math.max(0, Number(meal.carbs) || 0),
      fat: Math.max(0, Number(meal.fat) || 0),
      loggedVia: validLoggedVia as any,
      description: meal.description || undefined,
      photoUrl: meal.photoUrl || undefined,
    };
  } catch (err: any) {
    await client.query('ROLLBACK').catch(() => {});
    console.error('[saveMealToDb Error]: Failed to persist meal to Neon');
    return null;
  } finally {
    client.release();
  }
}

/**
 * Saves or updates a nutrition profile in PostgreSQL
 */
async function saveNutritionProfileToDb(
  userId: string,
  profile: {
    targetCalories: number;
    targetProtein: number;
    targetCarbs?: number;
    targetFat?: number;
    goalPace?: string;
    goal?: string;
    activityLevel?: string;
    age?: number;
    heightCm?: number;
    weightKg?: number;
    sex?: string;
    targetWeightKg?: number;
    progressRateKgPerWeek?: number;
  }
): Promise<void> {
  try {
    const profileId = `np_${userId}`;
    const calories = Math.max(500, Math.min(10000, Math.round(profile.targetCalories)));
    const protein = Math.max(10, Math.min(600, Math.round(profile.targetProtein)));
    const carbs = Math.max(10, Math.min(1200, Math.round(profile.targetCarbs ?? (calories * 0.45) / 4)));
    const fat = Math.max(5, Math.min(400, Math.round(profile.targetFat ?? (calories * 0.25) / 9)));

    const validActivity = [
      'low', 'light', 'moderate', 'high', 'very_high', 'sedentary', 'lightly_active', 'active', 'very_active'
    ].includes(profile.activityLevel || '') ? profile.activityLevel! : 'moderate';

    const validGoal = [
      'weight_loss', 'muscle_gain', 'maintenance', 'lose_weight', 'build_muscle', 'maintain', 'organization'
    ].includes(profile.goal || '') ? profile.goal! : 'lose_weight';

    const validSex = ['male', 'female', 'other'].includes(profile.sex || '') ? profile.sex! : null;

    await query(
      `INSERT INTO nutrition_profiles (
        id, user_id, activity_level, goal,
        target_calories, target_protein_g, target_carbs_g, target_fat_g,
        goal_pace, age, height_cm, current_weight_kg, sex, target_weight_kg, progress_rate_kg_per_week,
        created_at, updated_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, NOW(), NOW())
      ON CONFLICT (user_id) DO UPDATE SET
        activity_level = EXCLUDED.activity_level,
        goal = EXCLUDED.goal,
        target_calories = EXCLUDED.target_calories,
        target_protein_g = EXCLUDED.target_protein_g,
        target_carbs_g = EXCLUDED.target_carbs_g,
        target_fat_g = EXCLUDED.target_fat_g,
        goal_pace = EXCLUDED.goal_pace,
        age = COALESCE(EXCLUDED.age, nutrition_profiles.age),
        height_cm = COALESCE(EXCLUDED.height_cm, nutrition_profiles.height_cm),
        current_weight_kg = COALESCE(EXCLUDED.current_weight_kg, nutrition_profiles.current_weight_kg),
        sex = COALESCE(EXCLUDED.sex, nutrition_profiles.sex),
        target_weight_kg = COALESCE(EXCLUDED.target_weight_kg, nutrition_profiles.target_weight_kg),
        progress_rate_kg_per_week = COALESCE(EXCLUDED.progress_rate_kg_per_week, nutrition_profiles.progress_rate_kg_per_week),
        updated_at = NOW()`,
      [
        profileId,
        userId,
        validActivity,
        validGoal,
        calories,
        protein,
        carbs,
        fat,
        profile.goalPace || '1.0 lb / week',
        profile.age ? Number(profile.age) : null,
        profile.heightCm ? Number(profile.heightCm) : null,
        profile.weightKg ? Number(profile.weightKg) : null,
        validSex,
        profile.targetWeightKg ? Number(profile.targetWeightKg) : null,
        profile.progressRateKgPerWeek ? Number(profile.progressRateKgPerWeek) : null,
      ]
    );
  } catch (err: any) {
    console.error('[saveNutritionProfileToDb Error]:', err.message);
  }
}

export const normalizePhone = (phone: string): string => {
  return (phone || '').replace(/\D/g, '');
};

export const normalizePhoneToE164 = (raw: string): string => {
  if (!raw) return '';
  let cleaned = raw.trim().replace(/\s+/g, '');
  if (cleaned.startsWith('+97205')) {
    cleaned = '+972' + cleaned.substring(6);
  } else if (cleaned.startsWith('97205')) {
    cleaned = '+972' + cleaned.substring(5);
  } else if (cleaned.startsWith('05') && cleaned.replace(/\D/g, '').length === 10) {
    cleaned = '+972' + cleaned.replace(/\D/g, '').substring(1);
  } else if (!cleaned.startsWith('+') && cleaned.replace(/\D/g, '').length >= 10) {
    const digits = cleaned.replace(/\D/g, '');
    cleaned = digits.length === 10 ? '+1' + digits : '+' + digits;
  }
  return cleaned;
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
  otp_code_hash: hashOtpCode('4821'),
  otp_attempts: 0,
  is_verified: true,
};
usersStore.set(seedUser.phone_number, seedUser);

// Prisma-compatible data access layer connected directly to Neon PostgreSQL
export const prisma = {
  user: {
    findUnique: async ({ where }: { where: { phone_number: string } }): Promise<DatabaseUser | null> => {
      const target = where.phone_number;
      if (!target) return null;

      const cleanDigits = normalizePhone(target);
      const e164Phone = normalizePhoneToE164(target);
      const standardPhone = cleanDigits ? `+${cleanDigits}` : target.trim();

      // 1. Check PostgreSQL first with deterministic exact/canonical matching
      try {
        const res = await query<DbUserRow>(
          `SELECT * FROM users 
           WHERE phone_number = $1 
              OR phone_number = $2 
              OR phone_number = $3 
              OR regexp_replace(phone_number, '\\D', '', 'g') = $4
           ORDER BY 
             CASE 
               WHEN phone_number = $1 THEN 1
               WHEN phone_number = $2 THEN 2
               WHEN phone_number = $3 THEN 3
               ELSE 4
             END ASC,
             created_at ASC`,
          [target.trim(), e164Phone, standardPhone, cleanDigits]
        );
        if (res.rows.length > 0) {
          const uniqueUserIds = new Set(res.rows.map(r => r.id));
          if (uniqueUserIds.size > 1) {
            // Check if there is exactly one user whose phone number matches the strict exact requested string
            const strictExact = res.rows.filter(r => r.phone_number === target.trim() || r.phone_number === e164Phone);
            const strictExactUserIds = new Set(strictExact.map(r => r.id));
            if (strictExactUserIds.size === 1) {
              const user = mapDbRowToUser(strictExact[0]);
              usersStore.set(user.phone_number, user);
              if (cleanDigits) usersStore.set(cleanDigits, user);
              return user;
            }
            console.warn(
              `[Phone Ambiguity Rejected]: Multiple distinct user records (${uniqueUserIds.size}) matched phone '${target}'. Failing safely without guessing by creation date or meal count.`,
              res.rows.map(r => ({ id: r.id, phone: r.phone_number, created_at: r.created_at }))
            );
            return null;
          }
          const user = mapDbRowToUser(res.rows[0]);
          usersStore.set(user.phone_number, user);
          if (cleanDigits) usersStore.set(cleanDigits, user);
          return user;
        }
      } catch (err: any) {
        console.error('[DB prisma.user.findUnique Error]:', err.message);
      }

      // 2. Memory store fallback (for demo test accounts)
      if (usersStore.has(target)) return usersStore.get(target)!;
      if (cleanDigits && usersStore.has(cleanDigits)) return usersStore.get(cleanDigits)!;
      if (cleanDigits && usersStore.has(`+${cleanDigits}`)) return usersStore.get(`+${cleanDigits}`)!;
      for (const u of usersStore.values()) {
        if (normalizePhone(u.phone_number) === cleanDigits) {
          return u;
        }
      }

      return null;
    },

    create: async ({ data }: { data: Omit<DatabaseUser, 'id'> }): Promise<DatabaseUser> => {
      const cleanDigits = normalizePhone(data.phone_number);
      const standardPhone = cleanDigits ? `+${cleanDigits}` : data.phone_number.trim();
      const id = `usr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      const now = data.created_at || new Date();
      const trialEndsAt = data.trial_ends_at || new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000);
      const codeHash = data.otp_code_hash || (data.verification_code ? hashOtpCode(data.verification_code) : null);
      const otpExpires = data.otp_expires_at || (codeHash ? new Date(Date.now() + 15 * 60 * 1000) : null);
      const attempts = data.otp_attempts || 0;

      try {
        const res = await query<DbUserRow>(
          `INSERT INTO users (
            id, name, phone_number, status, is_verified, trial_ends_at,
            subscription_started_at, otp_code_hash, otp_expires_at, otp_attempts,
            telegram_chat_id, telegram_from_id, telegram_username, created_at, updated_at
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $14)
          RETURNING *`,
          [
            id,
            data.name,
            standardPhone,
            data.status || 'trial',
            data.is_verified ?? false,
            trialEndsAt,
            data.subscription_started_at || null,
            codeHash,
            otpExpires,
            attempts,
            data.telegram_chat_id ? String(data.telegram_chat_id).replace(/[^0-9-]/g, '') || null : null,
            data.telegram_from_id ? String(data.telegram_from_id).replace(/[^0-9-]/g, '') || null : null,
            data.telegram_username || null,
            now,
          ]
        );
        const createdUser = mapDbRowToUser(res.rows[0]);
        if (data.verification_code) createdUser.verification_code = data.verification_code;
        usersStore.set(standardPhone, createdUser);
        if (cleanDigits) usersStore.set(cleanDigits, createdUser);
        return createdUser;
      } catch (err: any) {
        console.error('[DB prisma.user.create Error]:', err.message);
        const memoryUser: DatabaseUser = {
          id,
          name: data.name,
          phone_number: standardPhone,
          created_at: now,
          trial_ends_at: trialEndsAt,
          status: data.status || 'trial',
          subscription_started_at: data.subscription_started_at || null,
          verification_code: data.verification_code || generateVerificationCode(),
          otp_code_hash: codeHash,
          otp_expires_at: otpExpires,
          otp_attempts: attempts,
          is_verified: data.is_verified ?? false,
          telegram_chat_id: data.telegram_chat_id,
          telegram_from_id: data.telegram_from_id,
          telegram_username: data.telegram_username,
        };
        usersStore.set(standardPhone, memoryUser);
        if (cleanDigits) usersStore.set(cleanDigits, memoryUser);
        return memoryUser;
      }
    },

    update: async ({ where, data }: { where: { phone_number: string }; data: Partial<DatabaseUser> }): Promise<DatabaseUser> => {
      const cleanDigits = normalizePhone(where.phone_number);
      const standardPhone = cleanDigits ? `+${cleanDigits}` : where.phone_number.trim();
      const codeHash = data.otp_code_hash !== undefined ? data.otp_code_hash : (data.verification_code ? hashOtpCode(data.verification_code) : undefined);

      try {
        const setClauses: string[] = ['updated_at = NOW()'];
        const values: unknown[] = [];
        let pIndex = 1;

        if (data.name !== undefined) {
          setClauses.push(`name = $${pIndex++}`);
          values.push(data.name);
        }
        if (data.status !== undefined) {
          setClauses.push(`status = $${pIndex++}`);
          values.push(data.status);
        }
        if (data.is_verified !== undefined) {
          setClauses.push(`is_verified = $${pIndex++}`);
          values.push(data.is_verified);
        }
        if (data.trial_ends_at !== undefined) {
          setClauses.push(`trial_ends_at = $${pIndex++}`);
          values.push(data.trial_ends_at);
        }
        if (data.subscription_started_at !== undefined) {
          setClauses.push(`subscription_started_at = $${pIndex++}`);
          values.push(data.subscription_started_at);
        }
        if (codeHash !== undefined) {
          setClauses.push(`otp_code_hash = $${pIndex++}`);
          values.push(codeHash);
        }
        if (data.otp_expires_at !== undefined) {
          setClauses.push(`otp_expires_at = $${pIndex++}`);
          values.push(data.otp_expires_at);
        }
        if (data.otp_attempts !== undefined) {
          setClauses.push(`otp_attempts = $${pIndex++}`);
          values.push(data.otp_attempts);
        }
        if (data.telegram_chat_id !== undefined) {
          setClauses.push(`telegram_chat_id = $${pIndex++}`);
          values.push(data.telegram_chat_id ? String(data.telegram_chat_id).replace(/[^0-9-]/g, '') || null : null);
        }
        if (data.telegram_from_id !== undefined) {
          setClauses.push(`telegram_from_id = $${pIndex++}`);
          values.push(data.telegram_from_id ? String(data.telegram_from_id).replace(/[^0-9-]/g, '') || null : null);
        }
        if (data.telegram_username !== undefined) {
          setClauses.push(`telegram_username = $${pIndex++}`);
          values.push(data.telegram_username);
        }

        const phoneParam1 = pIndex++;
        const phoneParam2 = pIndex++;
        const phoneParam3 = pIndex++;
        values.push(where.phone_number.trim(), standardPhone, cleanDigits);

        const sql = `UPDATE users SET ${setClauses.join(', ')} 
          WHERE phone_number = $${phoneParam1} 
             OR phone_number = $${phoneParam2} 
             OR regexp_replace(phone_number, '\\D', '', 'g') = $${phoneParam3} 
          RETURNING *`;

        const res = await query<DbUserRow>(sql, values);
        if (res.rows.length > 0) {
          const updatedUser = mapDbRowToUser(res.rows[0]);
          if (data.verification_code) updatedUser.verification_code = data.verification_code;
          usersStore.set(standardPhone, updatedUser);
          if (cleanDigits) usersStore.set(cleanDigits, updatedUser);
          return updatedUser;
        }
      } catch (err: any) {
        console.error('[DB prisma.user.update Error]:', err.message);
      }

      const existing = await prisma.user.findUnique({ where });
      if (!existing) {
        throw new Error(`User not found with phone_number: ${where.phone_number}`);
      }
      Object.assign(existing, data);
      usersStore.set(standardPhone, existing);
      if (cleanDigits) usersStore.set(cleanDigits, existing);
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
      const cleanDigits = normalizePhone(where.phone_number);
      const standardPhone = cleanDigits ? `+${cleanDigits}` : where.phone_number.trim();
      const id = `usr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
      const now = create.created_at || new Date();
      const trialEndsAt = create.trial_ends_at || new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000);

      const codeHash = update.otp_code_hash !== undefined
        ? update.otp_code_hash
        : (update.verification_code ? hashOtpCode(update.verification_code) : (create.otp_code_hash || (create.verification_code ? hashOtpCode(create.verification_code) : null)));

      const otpExpires = update.otp_expires_at !== undefined
        ? update.otp_expires_at
        : (create.otp_expires_at || (codeHash ? new Date(Date.now() + 15 * 60 * 1000) : null));

      const attempts = update.otp_attempts ?? create.otp_attempts ?? 0;

      try {
        const res = await query<DbUserRow>(
          `INSERT INTO users (
            id, name, phone_number, status, is_verified, trial_ends_at,
            subscription_started_at, otp_code_hash, otp_expires_at, otp_attempts,
            telegram_chat_id, telegram_from_id, telegram_username, created_at, updated_at
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $14)
          ON CONFLICT (phone_number) DO UPDATE SET
            name = COALESCE($15, users.name),
            status = COALESCE($16, users.status),
            is_verified = COALESCE($17, users.is_verified),
            otp_code_hash = $18,
            otp_expires_at = $19,
            otp_attempts = $20,
            telegram_chat_id = COALESCE($21, users.telegram_chat_id),
            telegram_from_id = COALESCE($22, users.telegram_from_id),
            updated_at = NOW()
          RETURNING *`,
          [
            id,
            create.name,
            standardPhone,
            create.status || 'trial',
            create.is_verified ?? false,
            trialEndsAt,
            create.subscription_started_at || null,
            codeHash,
            otpExpires,
            attempts,
            create.telegram_chat_id ? String(create.telegram_chat_id).replace(/[^0-9-]/g, '') || null : null,
            create.telegram_from_id ? String(create.telegram_from_id).replace(/[^0-9-]/g, '') || null : null,
            create.telegram_username || null,
            now,
            // Update params
            update.name || null,
            update.status || null,
            update.is_verified ?? null,
            codeHash,
            otpExpires,
            attempts,
            update.telegram_chat_id ? String(update.telegram_chat_id).replace(/[^0-9-]/g, '') || null : null,
            update.telegram_from_id ? String(update.telegram_from_id).replace(/[^0-9-]/g, '') || null : null,
          ]
        );

        const upsertedUser = mapDbRowToUser(res.rows[0]);
        if (create.verification_code || update.verification_code) {
          upsertedUser.verification_code = update.verification_code || create.verification_code;
        }
        usersStore.set(standardPhone, upsertedUser);
        if (cleanDigits) usersStore.set(cleanDigits, upsertedUser);
        return upsertedUser;
      } catch (err: any) {
        console.error('[DB prisma.user.upsert Error]:', err.message);
        const existing = await prisma.user.findUnique({ where });
        if (existing) {
          Object.assign(existing, update);
          usersStore.set(standardPhone, existing);
          if (cleanDigits) usersStore.set(cleanDigits, existing);
          return existing;
        }
        return prisma.user.create({ data: create });
      }
    },

    findMany: async (): Promise<DatabaseUser[]> => {
      try {
        const res = await query<DbUserRow>('SELECT * FROM users ORDER BY created_at DESC');
        if (res.rows.length > 0) {
          return res.rows.map(mapDbRowToUser);
        }
      } catch (err: any) {
        console.error('[DB prisma.user.findMany Error]:', err.message);
      }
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
      const codeHash = hashOtpCode(verificationCode);
      const otpExpiresAt = new Date(Date.now() + 15 * 60 * 1000);

      // 5-day trial expiration date
      const now = new Date();
      const trialEndsAt = new Date();
      trialEndsAt.setDate(now.getDate() + 5);

      // Upsert user in PostgreSQL: Create if new, or update verification code if already exists
      const user = await prisma.user.upsert({
        where: { phone_number: phone_number },
        update: {
          name: name,
          verification_code: verificationCode,
          otp_code_hash: codeHash,
          otp_expires_at: otpExpiresAt,
          otp_attempts: 0,
          is_verified: false // Reset verification until they send the code to WhatsApp
        },
        create: {
          name: name,
          phone_number: phone_number,
          created_at: now,
          trial_ends_at: trialEndsAt,
          status: 'trial',
          verification_code: verificationCode,
          otp_code_hash: codeHash,
          otp_expires_at: otpExpiresAt,
          otp_attempts: 0,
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
      // Look up existing user by phone in PostgreSQL
      let existingUser = await prisma.user.findUnique({ where: { phone_number: authPhone } });
      if (!existingUser) {
        const altPhone = authPhone.startsWith('+') ? authPhone.substring(1) : `+${authPhone}`;
        existingUser = await prisma.user.findUnique({ where: { phone_number: altPhone } });
      }

      if (existingUser) {
        user = existingUser;
        const hasValidCode = Boolean(
          existingUser.verification_code &&
          existingUser.otp_expires_at &&
          new Date() < new Date(existingUser.otp_expires_at)
        );
        code = hasValidCode ? existingUser.verification_code! : generateVerificationCode();
        const codeHash = hasValidCode && existingUser.otp_code_hash ? existingUser.otp_code_hash : hashOtpCode(code);
        const expiresAt = hasValidCode && existingUser.otp_expires_at
          ? new Date(existingUser.otp_expires_at)
          : new Date(Date.now() + 15 * 60 * 1000);

        await prisma.user.update({
          where: { phone_number: existingUser.phone_number },
          data: {
            verification_code: code,
            otp_code_hash: codeHash,
            otp_expires_at: expiresAt,
            otp_attempts: 0,
            telegram_chat_id: chatId,
            telegram_from_id: fromId,
            telegram_username: fallbackFrom?.first_name ? `${fallbackFrom.first_name}` : undefined,
          },
        });

        existingUser.verification_code = code;
        existingUser.otp_code_hash = codeHash;
        existingUser.telegram_chat_id = chatId;
        existingUser.telegram_from_id = fromId;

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
      const codeHash = hashOtpCode(code);
      try {
        const dbRes = await query<DbUserRow>(
          `SELECT * FROM users WHERE otp_code_hash = $1 LIMIT 1`,
          [codeHash]
        );
        if (dbRes.rows.length > 0) {
          user = mapDbRowToUser(dbRes.rows[0]);
        }
      } catch (err: any) {
        console.error('[processTelegramStartPayload code search error]:', err.message);
      }

      if (!user) {
        for (const u of usersStore.values()) {
          if (u.verification_code === code) {
            user = u;
            break;
          }
        }
      }
    }

    // Chat ID Capture: Ensure user's Telegram chat_id and from.id are captured and mapped to their profile in PostgreSQL
    if (user) {
      user.telegram_chat_id = chatId;
      user.telegram_from_id = fromId;
      user.is_verified = true;
      if (fullName) user.name = fullName;

      await prisma.user.update({
        where: { phone_number: user.phone_number },
        data: {
          telegram_chat_id: chatId,
          telegram_from_id: fromId,
          is_verified: true,
          name: fullName || user.name,
        },
      });
    } else {
      // If user arrived directly via Telegram deep-link, create and map profile in database
      const trialEndsAt = new Date();
      trialEndsAt.setDate(trialEndsAt.getDate() + 5);
      const codeHash = hashOtpCode(code || '4821');

      user = await prisma.user.create({
        data: {
          name: fullName || 'Member',
          phone_number: `tg_${fromId || chatId || Date.now()}`,
          created_at: new Date(),
          trial_ends_at: trialEndsAt,
          status: 'trial',
          subscription_started_at: null,
          verification_code: code || generateVerificationCode(),
          otp_code_hash: codeHash,
          otp_expires_at: new Date(Date.now() + 15 * 60 * 1000),
          otp_attempts: 0,
          is_verified: true,
          telegram_chat_id: chatId,
          telegram_from_id: fromId,
        },
      });
    }

    // Automated Reply:
    const replyMessage = isAuthPrompt
      ? `Hey ${fullName || firstName}! 👋\n\nYour Fitbymacro verification code is:\n\n👉  ${code}  👈\n\nEnter this 4-digit code in the app to access your account! 🚀`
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

  interface TelegramPhotoInput {
    base64: string;
    mimeType?: string;
    loggedVia?: 'telegram_photo' | 'telegram_text';
  }

  /**
   * Telegram meal logging processor:
   * 1. Resolves user from Telegram chat/from ID
   * 2. Guards against concurrent duplicate webhook messages
   * 3. Analyzes meal with Gemini (multimodal image or text) - NEVER saves fabricated default macros
   * 4. Persists meal via saveMealToDb with idempotency protection
   * 5. Returns formatted confirmation reply for single-delivery dispatch
   */
  async function processTelegramMealLog(
    chatId: string | number,
    fromId: string | number,
    messageId: string | number,
    rawMealText: string,
    photo?: TelegramPhotoInput
  ): Promise<{ success: boolean; replyMessage: string; meal?: MealItem | null; duplicate?: boolean }> {
    const cleanChatId = String(chatId).replace(/[^0-9-]/g, '');
    const cleanFromId = String(fromId).replace(/[^0-9-]/g, '');
    const idempotencyKey = `tg_${cleanChatId}_${messageId}`;

    // Duplicate check for concurrent in-flight webhooks
    if (inFlightMealLogs.has(idempotencyKey)) {
      return { success: true, duplicate: true, replyMessage: '' };
    }
    inFlightMealLogs.add(idempotencyKey);

    try {
      // 1. Resolve user profile in PostgreSQL
      let user: DatabaseUser | null = null;
      try {
        const dbRes = await query<DbUserRow>(
          `SELECT * FROM users WHERE telegram_chat_id = $1 OR telegram_from_id = $2 OR telegram_chat_id = $2 OR telegram_from_id = $1 LIMIT 1`,
          [cleanChatId, cleanFromId]
        );
        if (dbRes.rows.length > 0) {
          user = mapDbRowToUser(dbRes.rows[0]);
        }
      } catch (err: any) {
        console.error('[processTelegramMealLog user query error]:', err.message);
      }

      if (!user) {
        for (const u of usersStore.values()) {
          if (
            (u.telegram_chat_id && String(u.telegram_chat_id) === cleanChatId) ||
            (u.telegram_from_id && String(u.telegram_from_id) === cleanFromId)
          ) {
            user = u;
            break;
          }
        }
      }

      if (!user) {
        return {
          success: false,
          replyMessage: `Hey there! 👋 We couldn't find an account linked to this Telegram.\n\nPlease start your free trial in the web app to connect and start tracking meals!`,
        };
      }

      if (!user.is_verified) {
        return {
          success: false,
          replyMessage: `Hey ${user.name.split(' ')[0]}! 👋 Please enter your 4-digit verification code in the app to activate your account.`,
        };
      }

      // Check trial expiration
      const now = new Date();
      const trialEnd = user.trial_ends_at ? new Date(user.trial_ends_at) : null;
      if (user.status === 'trial' && trialEnd && now > trialEnd) {
        return {
          success: false,
          replyMessage: `Hi ${user.name.split(' ')[0]}! Your 5-day free trial has expired. Please upgrade your subscription to continue logging meals.`,
        };
      }

      // 2. Nutrition analysis via Gemini
      if (!process.env.GEMINI_API_KEY) {
        return {
          success: false,
          replyMessage: `Fitbymacro is currently updating its nutrition analysis service. Please try logging again shortly!`,
        };
      }

      let parsedMeal: {
        name: string;
        calories: number;
        protein: number;
        carbs: number;
        fat: number;
        mealType?: string;
      } | null = null;

      try {
        const contents: any[] = [];
        if (photo?.base64) {
          contents.push({
            inlineData: {
              mimeType: photo.mimeType || 'image/jpeg',
              data: photo.base64,
            },
          });
          const promptText = rawMealText.trim()
            ? `Analyze this meal photo and user caption: "${rawMealText}". Identify the foods and estimate total calories, protein (g), carbs (g), and fat (g). Keep meal name concise (under 6 words).`
            : `Analyze this meal photo. Identify the foods and estimate total calories, protein (g), carbs (g), and fat (g). Keep meal name concise (under 6 words).`;
          contents.push(promptText);
        } else {
          if (!rawMealText.trim()) {
            return {
              success: false,
              replyMessage: `Please send a photo or describe what you ate so I can log your calories and macros!`,
            };
          }
          contents.push(rawMealText);
        }

        const response = await ai.models.generateContent({
          model: 'gemini-3.1-flash-lite',
          contents,
          config: {
            systemInstruction:
              'You are an expert nutrition calculator. Analyze the meal (photo and/or description) and estimate the calories, protein (g), carbs (g), and fat (g). Keep the meal name concise (under 6 words). Estimate realistic portions if unspecified. Return structured JSON.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                mealType: { type: Type.STRING, enum: ['breakfast', 'lunch', 'dinner', 'snack'] },
                calories: { type: Type.INTEGER },
                protein: { type: Type.INTEGER },
                carbs: { type: Type.INTEGER },
                fat: { type: Type.INTEGER },
              },
              required: ['name', 'calories', 'protein', 'carbs', 'fat'],
            },
          },
        });

        const parsed = JSON.parse(response.text || '{}');
        const name = String(parsed.name || '').trim();
        const calories = Number(parsed.calories);
        const protein = Number(parsed.protein);
        const carbs = Number(parsed.carbs);
        const fat = Number(parsed.fat);

        // Strict validation: must have non-empty name and finite non-negative numbers
        if (
          name.length > 0 &&
          Number.isFinite(calories) && calories >= 0 &&
          Number.isFinite(protein) && protein >= 0 &&
          Number.isFinite(carbs) && carbs >= 0 &&
          Number.isFinite(fat) && fat >= 0
        ) {
          parsedMeal = {
            name,
            mealType: ['breakfast', 'lunch', 'dinner', 'snack'].includes(parsed.mealType) ? parsed.mealType : 'snack',
            calories: Math.round(calories),
            protein: Math.round(protein),
            carbs: Math.round(carbs),
            fat: Math.round(fat),
          };
        }
      } catch (aiErr: any) {
        console.error('[processTelegramMealLog AI parsing error]:', aiErr.message);
      }

      // If analysis failed or returned invalid numbers, do NOT save a meal with fabricated values!
      if (!parsedMeal) {
        return {
          success: false,
          replyMessage: photo?.base64
            ? `Sorry, I couldn't clearly identify the meal in that photo. Could you try sending another photo or a quick text description?`
            : `Sorry, I couldn't estimate the nutrition for that. Could you describe what you ate with a bit more detail?`,
        };
      }

      // 3. Persist meal using existing saveMealToDb (atomic transaction & idempotency check)
      const userTz = inferTimezoneFromPhone(user.phone_number);
      const savedMeal = await saveMealToDb(user.id, {
        name: parsedMeal.name,
        mealType: parsedMeal.mealType || 'snack',
        calories: parsedMeal.calories,
        protein: parsedMeal.protein,
        carbs: parsedMeal.carbs,
        fat: parsedMeal.fat,
        loggedVia: photo?.loggedVia || 'telegram_text',
        description: rawMealText.slice(0, 500) || undefined,
        idempotencyKey,
      }, userTz);

      const replyMessage = savedMeal
        ? `✅ Logged: ${savedMeal.name} (${savedMeal.calories} kcal)\n📊 P: ${savedMeal.protein}g | C: ${savedMeal.carbs}g | F: ${savedMeal.fat}g`
        : `Sorry, we couldn't record your meal right now. Please try again!`;

      // Return replyMessage to caller without sending duplicate message directly
      return {
        success: !!savedMeal,
        replyMessage,
        meal: savedMeal,
      };
    } catch (err: any) {
      console.error('[processTelegramMealLog error]:', err.message);
      return {
        success: false,
        replyMessage: `Something went wrong while logging your meal. Please try again!`,
      };
    } finally {
      setTimeout(() => {
        inFlightMealLogs.delete(idempotencyKey);
      }, 30000);
    }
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

  // Telegraf meal message handlers (Text & Photo)
  bot.on('text', async (ctx) => {
    const text = ctx.message?.text?.trim() || '';
    if (text.startsWith('/start')) return;

    const chatId = ctx.chat?.id;
    const fromId = ctx.from?.id;
    const messageId = ctx.message?.message_id;

    if (!chatId || !fromId) return;

    const result = await processTelegramMealLog(chatId, fromId, messageId, text);
    if (result.replyMessage) {
      try {
        await ctx.reply(result.replyMessage);
      } catch (err: any) {
        console.error('[Telegram text reply error]:', err.message);
      }
    }
  });

  bot.on('photo', async (ctx) => {
    const caption = ctx.message?.caption?.trim() || '';
    const chatId = ctx.chat?.id;
    const fromId = ctx.from?.id;
    const messageId = ctx.message?.message_id;

    if (!chatId || !fromId) return;

    const photos = ctx.message?.photo;
    if (!photos || photos.length === 0) {
      await ctx.reply(`No photo was received. Please try sending your meal photo again.`);
      return;
    }

    // Select the highest resolution photo (Telegraf orders sizes ascending)
    const highestResPhoto = photos[photos.length - 1];

    let photoBase64: string | undefined;
    let photoMimeType = 'image/jpeg';

    try {
      const fileLink = await ctx.telegram.getFileLink(highestResPhoto.file_id);
      const fileRes = await fetch(fileLink.href);
      if (fileRes.ok) {
        const arrayBuffer = await fileRes.arrayBuffer();
        photoBase64 = Buffer.from(arrayBuffer).toString('base64');
        const contentType = fileRes.headers.get('content-type');
        if (contentType && contentType.startsWith('image/')) {
          photoMimeType = contentType;
        }
      } else {
        console.error('[Telegram photo download]: HTTP', fileRes.status);
      }
    } catch (fetchErr: any) {
      console.error('[Telegram photo download error]:', fetchErr.message);
    }

    if (!photoBase64) {
      await ctx.reply(`Sorry, I couldn't download your meal photo from Telegram. Please try sending it again!`);
      return;
    }

    const result = await processTelegramMealLog(chatId, fromId, messageId, caption, {
      base64: photoBase64,
      mimeType: photoMimeType,
      loggedVia: 'telegram_photo',
    });

    if (result.replyMessage) {
      try {
        await ctx.reply(result.replyMessage);
      } catch (err: any) {
        console.error('[Telegram photo reply error]:', err.message);
      }
    }
  });

  // 2. Telegram Webhook - Supports deep-linking payloads in the format /start FirstName_LastName_Code
  // and real-time fast-acknowledged meal logging
  const handleTelegramWebhook = async (req: Request, res: Response) => {
    try {
      // 1. Process via Telegraf bot if valid Telegraf Update
      if (req.body && req.body.update_id !== undefined) {
        try {
          await bot.handleUpdate(req.body);
        } catch (botErr: any) {
          console.error('Telegraf handleUpdate error:', botErr.message);
        }
        return res.status(200).json({ ok: true });
      }

      const message = req.body?.message || req.body?.channel_post || req.body?.edited_message;
      const text = (message?.text || message?.caption || req.body?.text || '').trim();
      const chatId = message?.chat?.id || req.body?.chat_id;
      const fromId = message?.from?.id || req.body?.from_id;
      const messageId = message?.message_id || req.body?.message_id || Date.now();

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

      // Fallback for non-Telegraf raw payloads without update_id
      processTelegramMealLog(chatId, fromId, messageId, text).then(result => {
        if (result.replyMessage && chatId && process.env.TELEGRAM_BOT_TOKEN && !process.env.TELEGRAM_BOT_TOKEN.includes('PLACEHOLDER')) {
          bot.telegram.sendMessage(chatId, result.replyMessage).catch(() => {});
        }
      }).catch(err => {
        console.error('[handleTelegramWebhook Meal Log Error]:', err.message);
      });

      // Immediately return 200 OK so Telegram server does not time out or retry
      return res.status(200).json({
        ok: true,
        chat_id: chatId,
        from_id: fromId,
        status: 'accepted',
      });

    } catch (err: any) {
      console.error('Telegram webhook error:', err.message);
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
      const { phone, phoneNumber, name, channel, otp_channel, ...profileData } = req.body || {};
      const rawPhone = (phone || phoneNumber || profileData?.phone || profileData?.phoneNumber || '').trim();
      const cleanPhone = rawPhone.replace(/\s+/g, '');
      const userName = (name || profileData?.name || 'Member').trim();
      const requestedChannel = (channel || otp_channel || '').toString().toLowerCase().trim();
      const selectedChannel = requestedChannel === 'telegram' ? 'telegram' : requestedChannel === 'whatsapp' ? 'whatsapp' : null;

      if (!cleanPhone) {
        return res.status(400).json({
          success: false,
          error: 'Phone number is required',
          detail: 'Phone number is required',
        });
      }

      // Generate dynamic random 4-digit verification code (secure, no static code in DB)
      const verificationCode = generateVerificationCode();
      const codeHash = hashOtpCode(verificationCode);
      const otpExpiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes validity
      const now = new Date();
      const trialEndsAt = new Date();
      trialEndsAt.setDate(now.getDate() + 5);

      // Check if user already exists to preserve their verification status and name
      const existingUser = await prisma.user.findUnique({ where: { phone_number: cleanPhone } });
      const targetPhone = existingUser ? existingUser.phone_number : normalizePhoneToE164(cleanPhone);

      // CRITICAL: NEVER overwrite an existing user's authoritative name with a different name entered during re-registration
      const authoritativeName = (existingUser && existingUser.name && existingUser.name !== 'Member')
        ? existingUser.name
        : (userName && userName !== 'Member' ? userName : 'Member');

      const user = await prisma.user.upsert({
        where: { phone_number: targetPhone },
        update: {
          name: authoritativeName,
          verification_code: verificationCode,
          otp_code_hash: codeHash,
          otp_expires_at: otpExpiresAt,
          otp_attempts: 0,
          is_verified: existingUser ? existingUser.is_verified : false,
        },
        create: {
          name: authoritativeName,
          phone_number: targetPhone,
          created_at: now,
          trial_ends_at: trialEndsAt,
          status: 'trial',
          verification_code: verificationCode,
          otp_code_hash: codeHash,
          otp_expires_at: otpExpiresAt,
          otp_attempts: 0,
          is_verified: false,
          subscription_started_at: null,
        },
      });

      if (selectedChannel) {
        await query('UPDATE users SET otp_channel = $1 WHERE id = $2', [selectedChannel, user.id]).catch(() => {});
        user.otp_channel = selectedChannel;
      }

      usersStore.set(user.phone_number, {
        id: user.id,
        name: user.name,
        phone_number: user.phone_number,
        created_at: existingUser ? existingUser.created_at : now,
        trial_ends_at: existingUser ? existingUser.trial_ends_at : trialEndsAt,
        status: existingUser ? existingUser.status : 'trial',
        subscription_started_at: existingUser ? existingUser.subscription_started_at : null,
        verification_code: verificationCode,
        otp_code_hash: codeHash,
        otp_expires_at: otpExpiresAt,
        otp_attempts: 0,
        is_verified: user.is_verified,
      });

      // Standardized Telegram / WhatsApp link
      const cleanPhoneNumber = cleanPhone.trim().replace(/[^0-9]/g, '');
      const deepLinkUrl = `https://t.me/fitbymacro_bot?start=auth_${encodeURIComponent(cleanPhoneNumber)}`;

      const isProd = process.env.NODE_ENV === 'production';
      const isAlreadyVerified = Boolean(existingUser && existingUser.is_verified);
      return res.status(200).json({
        success: true,
        deepLinkUrl,
        message: 'One-time verification code generated successfully',
        isExistingUser: isAlreadyVerified,
        registeredName: isAlreadyVerified ? existingUser?.name : undefined,
        ...(isProd ? {} : { devCode: verificationCode }),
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
  app.post('/auth/start', handleRequestOtp);
  app.post('/api/auth/start', handleRequestOtp);

  /**
   * 3. Code Verification & Account Creation Endpoint
   * Supports: /api/auth/verify-code, /auth/verify-otp, /api/verify-otp, /api/auth/verify-otp
   */
  const handleVerifyCode = async (req: Request, res: Response) => {
    try {
      const { phone, phoneNumber, code, otpCode, channel, otp_channel, profile } = req.body || {};
      const rawPhone = (phone || phoneNumber || profile?.phone || profile?.phoneNumber || '').trim();
      const cleanPhone = rawPhone.replace(/\s+/g, '');
      const normalizedDigits = cleanPhone.replace(/\D/g, '');
      const enteredCode = (code || otpCode || '').trim();

      if (!cleanPhone || !enteredCode) {
        return res.status(400).json({
          success: false,
          error: 'Phone number and verification code are required',
          message: 'Phone number and verification code are required',
        });
      }

      // Check if user exists in database using safe exact & E.164 normalization (no wildcard collisions)
      const existingUser = await prisma.user.findUnique({
        where: { phone_number: cleanPhone },
      });

      // Check attempt limit (brute force protection)
      if (existingUser && existingUser.otp_attempts !== null && existingUser.otp_attempts >= 5) {
        return res.status(429).json({
          success: false,
          error: 'Too many failed verification attempts. Please request a new verification code.',
          message: 'Too many attempts',
        });
      }

      // Check OTP expiration
      if (existingUser?.otp_expires_at && new Date() > new Date(existingUser.otp_expires_at)) {
        return res.status(400).json({
          success: false,
          error: 'Verification code has expired. Please request a new verification code.',
          message: 'Code expired',
        });
      }

      const isHashMatch = verifyOtpCode(enteredCode, existingUser?.otp_code_hash);
      const isDemoAccount = normalizedDigits === '15552345678';
      const isDemoBypass = isDemoAccount && (enteredCode === '1234' || enteredCode === '0000');

      const isValidCode = Boolean(isHashMatch || isDemoBypass);

      if (!isValidCode) {
        if (existingUser) {
          const updRes = await query<{ otp_attempts: number }>(
            `UPDATE users SET otp_attempts = otp_attempts + 1, updated_at = NOW() WHERE id = $1 RETURNING otp_attempts`,
            [existingUser.id]
          ).catch(() => ({ rows: [] }));
          const currentAttempts = updRes.rows[0]?.otp_attempts ?? ((existingUser.otp_attempts || 0) + 1);
          if (currentAttempts >= 5) {
            return res.status(429).json({
              success: false,
              error: 'Too many failed verification attempts. Please request a new verification code.',
              message: 'Too many attempts',
            });
          }
        }
        return res.status(400).json({
          success: false,
          error: 'Invalid verification code. Please check your code or request a new one.',
          message: 'Invalid verification code',
        });
      }

      // Explicit demo token handling (isolated strictly to official demo account)
      let matchedToken: string | null = null;
      if (isDemoAccount) {
        matchedToken = 'demo_user';
      }

      const now = new Date();
      const trialEndsAt = new Date();
      trialEndsAt.setDate(now.getDate() + 5);

      const isAlreadyVerified = Boolean(existingUser && existingUser.is_verified);

      const authoritativeName = (isAlreadyVerified && existingUser.name && existingUser.name !== 'Member')
        ? existingUser.name
        : (profile?.name || existingUser?.name || 'Member').trim();
      const firstName = authoritativeName.split(' ')[0] || authoritativeName;

      // Update user verification status in PostgreSQL database
      // CRITICAL: Clear otp_code_hash, otp_expires_at, and verification_code to prevent OTP reuse!
      // CRITICAL: NEVER overwrite status or trial_ends_at for returning users!
      const targetPhone = existingUser ? existingUser.phone_number : normalizePhoneToE164(cleanPhone);
      const user = await prisma.user.upsert({
        where: { phone_number: targetPhone },
        update: {
          name: authoritativeName,
          verification_code: null,
          is_verified: true,
          otp_code_hash: null,
          otp_expires_at: null,
          otp_attempts: 0,
          ...(isAlreadyVerified ? {} : { created_at: now, trial_ends_at: trialEndsAt, status: 'trial' }),
        },
        create: {
          name: authoritativeName,
          phone_number: targetPhone,
          created_at: now,
          trial_ends_at: trialEndsAt,
          status: 'trial',
          verification_code: null,
          is_verified: true,
          subscription_started_at: null,
          otp_code_hash: null,
          otp_expires_at: null,
          otp_attempts: 0,
        },
      });

      const verifyChannel = (channel || otp_channel || '').toString().toLowerCase().trim();
      const validVerifyChannel = verifyChannel === 'telegram' ? 'telegram' : verifyChannel === 'whatsapp' ? 'whatsapp' : null;
      if (validVerifyChannel) {
        await query('UPDATE users SET otp_channel = $1 WHERE id = $2', [validVerifyChannel, user.id]).catch(() => {});
        user.otp_channel = validVerifyChannel;
      }

      // Persist chosen subscription plan (monthly vs yearly) on account
      const planCandidate = profile?.subscriptionPlan || req.body?.subscriptionPlan || req.body?.plan;
      const validSubscriptionPlan: 'monthly' | 'yearly' = planCandidate === 'yearly' ? 'yearly' : 'monthly';
      await query('UPDATE users SET subscription_plan = $1 WHERE id = $2', [validSubscriptionPlan, user.id]).catch(() => {});
      user.subscription_plan = validSubscriptionPlan;

      // Synchronize in usersStore without resetting trial for returning users
      const existingInStore = usersStore.get(targetPhone) || (existingUser ? usersStore.get(existingUser.phone_number) : undefined);
      usersStore.set(user.phone_number, {
        id: user.id,
        name: user.name,
        phone_number: user.phone_number,
        created_at: isAlreadyVerified ? existingUser.created_at : now,
        trial_ends_at: isAlreadyVerified ? existingUser.trial_ends_at : trialEndsAt,
        status: isAlreadyVerified ? existingUser.status : 'trial',
        subscription_started_at: isAlreadyVerified ? existingUser.subscription_started_at : null,
        subscription_plan: validSubscriptionPlan,
        verification_code: undefined,
        is_verified: true,
        telegram_chat_id: existingInStore?.telegram_chat_id || undefined,
        telegram_from_id: existingInStore?.telegram_from_id || undefined,
      });

      let tokenSlug = matchedToken || '';
      if (!tokenSlug) {
        tokenSlug = 'tok_' + crypto.randomBytes(24).toString('hex');
      }

      // Persist cryptographically secure session token in PostgreSQL sessions table
      // CRITICAL: NEVER store plain phone numbers as session tokens
      await saveUserSession(
        user.id,
        tokenSlug,
        req.headers['user-agent'] as string | undefined,
        (req.headers['x-forwarded-for'] || req.socket.remoteAddress) as string | undefined
      ).catch(() => {});

      const userTz = resolveRequestTimezone(req, user.phone_number);
      let userDashboard = tokenDatabase[tokenSlug] || (await getDashboardDataFromDb(user.id, userTz));

      // ONLY save nutrition profile if explicitly passed in request (e.g. from onboarding questionnaire)
      // AND only if the user does NOT already have an established profile in PostgreSQL.
      // NEVER overwrite an existing user's saved nutrition targets during registration/login.
      const hasOnboardingProfile = Boolean(
        profile && (profile.dailyGoal || profile.targetDailyCalories || profile.targetProtein || profile.goal)
      );

      if (hasOnboardingProfile) {
        let alreadyHasProfile = false;
        try {
          const existingProfileRes = await query<{ id: string }>(
            'SELECT id FROM nutrition_profiles WHERE user_id = $1 LIMIT 1',
            [user.id]
          );
          alreadyHasProfile = existingProfileRes.rows.length > 0;
        } catch (pErr) {
          console.warn('[handleVerifyCode Profile Check Warn]:', pErr);
        }

        if (!alreadyHasProfile) {
          const targetCalories = Number(profile?.targetDailyCalories || profile?.dailyGoal) || 2100;
          const targetProtein = Number(profile?.targetProteinGrams || profile?.targetProtein) || 155;
          const targetCarbs =
            Number(profile?.targetCarbsGrams || profile?.targetCarbs) ||
            Math.max(50, Math.round((targetCalories * 0.45) / 4));
          const targetFat =
            Number(profile?.targetFatsGrams || profile?.targetFat) ||
            Math.max(25, Math.round((targetCalories * 0.25) / 9));

          await saveNutritionProfileToDb(user.id, {
            targetCalories,
            targetProtein,
            targetCarbs,
            targetFat,
            goalPace: profile?.weightLossPace || profile?.goalPace || '1.0 lb / week',
            goal: (profile?.goal as any) || 'lose_weight',
            activityLevel: (profile?.activityLevel as any) || 'moderate',
            age: profile?.age ? Number(profile.age) : undefined,
            heightCm: profile?.heightCm ? Number(profile.heightCm) : undefined,
            weightKg: profile?.weightKg ? Number(profile.weightKg) : undefined,
            sex: profile?.sex,
            targetWeightKg: profile?.targetWeightKg ? Number(profile.targetWeightKg) : undefined,
            progressRateKgPerWeek: profile?.progressRateKgPerWeek ? Number(profile.progressRateKgPerWeek) : undefined,
          }).catch(() => {});
        }

        userDashboard = await getDashboardDataFromDb(user.id, userTz);
      }

      if (!userDashboard) {
        const targetCalories = Number(profile?.targetDailyCalories || profile?.dailyGoal) || 2100;
        const targetProtein = Number(profile?.targetProteinGrams || profile?.targetProtein) || 155;
        const targetCarbs = Number(profile?.targetCarbsGrams || profile?.targetCarbs) || Math.round((targetCalories * 0.45) / 4);
        const targetFat = Number(profile?.targetFatsGrams || profile?.targetFat) || Math.round((targetCalories * 0.25) / 9);

        userDashboard = {
          user: {
            id: user.id,
            firstName,
            name: authoritativeName,
            phoneNumber: cleanPhone,
            goalPace: profile?.goalPace || '1.0 lb / week',
            joinedDate: 'Today',
            goal: profile?.goal || 'lose_weight',
            connectedPlatform: 'whatsapp',
            status: user.status,
            trialEndsAt: user.trial_ends_at ? (typeof user.trial_ends_at === 'string' ? user.trial_ends_at : user.trial_ends_at.toISOString()) : trialEndsAt.toISOString(),
          },
          nutritionTargets: {
            calories: targetCalories,
            protein: targetProtein,
            carbs: targetCarbs,
            fat: targetFat,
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
          today: {
            date: `Today, ${now.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`,
            consumed: { calories: 0, protein: 0, carbs: 0, fat: 0 },
            remaining: { calories: targetCalories, protein: targetProtein, carbs: targetCarbs, fat: targetFat },
            percentage: 0,
            meals: [],
          },
          meals: [],
          history: [],
          lastSyncedAt: 'Just now',
        };
      }

      if (userDashboard) {
        tokenDatabase[tokenSlug] = userDashboard;
      }

      const userPayload = userDashboard;

      return res.status(200).json({
        success: true,
        message: 'Account verified successfully',
        token: tokenSlug,
        isExistingUser: isAlreadyVerified,
        user: {
          id: user.id,
          firstName: userPayload?.user.firstName || firstName,
          name: authoritativeName,
          phoneNumber: cleanPhone,
        },
        data: userPayload,
      });
    } catch (error) {
      console.error('Verification error:', error);
      return res.status(500).json({ success: false, error: 'Internal server error' });
    }
  };

  app.post('/api/auth/verify-code', handleVerifyCode);
  app.post('/auth/verify-otp', handleVerifyCode);
  app.post('/api/verify-otp', handleVerifyCode);
  app.post('/api/auth/verify-otp', handleVerifyCode);

  // 2. WhatsApp Webhook - Validates the code and manages the 5-day trial for Fitbymacro
  const handleWhatsAppWebhook = async (req: Request, res: Response) => {
    try {
      let incomingPhone = (req.body.phone || req.body.phone_number || req.body.from) as string | undefined; // Sender's phone number from WhatsApp
      const messageText = (req.body.text || req.body.message || req.body.body || '') as string; // The message sent by the user

      // Fallback: If phone is omitted but messageText contains a code matching an unverified user
      if (!incomingPhone && messageText) {
        const potentialCodes = messageText.match(/\b\d{4}\b/g) || [];
        for (const code of potentialCodes) {
          const codeHash = hashOtpCode(code);
          const userRes = await query<DbUserRow>(
            `SELECT * FROM users WHERE otp_code_hash = $1 LIMIT 1`,
            [codeHash]
          ).catch(() => ({ rows: [] }));
          if (userRes.rows.length > 0) {
            incomingPhone = userRes.rows[0].phone_number;
            break;
          }
        }
        if (!incomingPhone) {
          for (const u of usersStore.values()) {
            if (u.verification_code && messageText.includes(u.verification_code)) {
              incomingPhone = u.phone_number;
              break;
            }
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
        const potentialCodes = messageText.match(/\b\d{4}\b/g) || [];
        const isMatched =
          (user.otp_code_hash && potentialCodes.some(c => verifyOtpCode(c, user.otp_code_hash))) ||
          (user.verification_code && messageText.includes(user.verification_code));

        if (isMatched) {
          await prisma.user.update({
            where: { phone_number: incomingPhone },
            data: { is_verified: true, otp_code_hash: null, otp_expires_at: null, otp_attempts: 0 }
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
    const sanitized = users.map((u) => ({
      id: u.id,
      name: u.name,
      phone_number: u.phone_number,
      status: u.status,
      is_verified: u.is_verified,
      trial_ends_at: u.trial_ends_at,
      subscription_started_at: u.subscription_started_at,
      telegram_chat_id: u.telegram_chat_id,
      telegram_from_id: u.telegram_from_id,
      created_at: u.created_at,
      updated_at: u.updated_at,
    }));
    res.json({ success: true, count: sanitized.length, users: sanitized });
  });

  // Health check - checks database connectivity without exposing connection string or secrets
  app.get('/api/health', async (_req: Request, res: Response) => {
    try {
      await query('SELECT 1');
      res.json({ status: 'ok', db: 'connected', time: new Date().toISOString() });
    } catch {
      res.status(503).json({ status: 'degraded', db: 'disconnected', time: new Date().toISOString() });
    }
  });

  /**
   * GET /api/dashboard and GET /api/dashboard/me
   * The backend verifies the token/session strictly:
   * Returns authenticated user profile, nutrition targets, today's totals, and previous days.
   * Crucially: Phone numbers alone or unauthenticated requests are rejected and never fall back to demo accounts.
   */
  const handleGetDashboard = async (req: Request, res: Response) => {
    const rawToken =
      (req.headers.authorization?.replace(/^Bearer\s+/i, '') as string | undefined)?.trim() ||
      (req.query.token as string | undefined)?.trim();

    if (!rawToken) {
      res.status(401).json({
        success: false,
        error: 'Missing access token. Please access your personal dashboard via your private link or log in.',
        code: 'TOKEN_MISSING',
      });
      return;
    }

    // Security check: Phone number alone cannot be used as an authentication token
    const digitsOnly = rawToken.replace(/\D/g, '');
    if ((rawToken.startsWith('+') && digitsOnly.length >= 8) || (digitsOnly.length >= 9 && digitsOnly === rawToken)) {
      res.status(401).json({
        success: false,
        error: 'Phone number alone cannot be used to access the dashboard. Please verify via OTP.',
        code: 'TOKEN_INVALID',
      });
      return;
    }

    // 1. Resolve user strictly from PostgreSQL sessions table
    const resolvedUserId = await resolveUserIdFromSessionToken(rawToken);
    if (resolvedUserId) {
      const userTz = resolveRequestTimezone(req);
      const dbDashboard = await getDashboardDataFromDb(resolvedUserId, userTz);
      if (dbDashboard) {
        tokenDatabase[rawToken] = dbDashboard;
        return res.json({
          success: true,
          data: dbDashboard,
        });
      } else if (tokenDatabase[rawToken]) {
        return res.json({
          success: true,
          data: tokenDatabase[rawToken],
        });
      }
    }

    // Explicit demo token handling (isolated strictly to demo tokens)
    let userData: DashboardUserPayload | null = null;
    if (rawToken === 'demo_user' || rawToken === 'demo') {
      userData = tokenDatabase['demo_user'] || (await getDashboardDataFromDb('usr_demo_01'));
    }

    if (!userData) {
      res.status(401).json({
        success: false,
        error: 'Invalid or expired dashboard session. Please log in with your phone number and verification code.',
        code: 'TOKEN_INVALID',
      });
      return;
    }

    return res.json({
      success: true,
      data: userData,
    });
  };

  app.get('/api/dashboard', handleGetDashboard);
  app.get('/api/dashboard/', handleGetDashboard);
  app.get('/api/dashboard/me', handleGetDashboard);

  /**
   * GET /api/auth/me & /auth/me
   * Validates active session token and returns authenticated user details.
   */
  const handleAuthMe = async (req: Request, res: Response) => {
    try {
      const authHeader = req.headers['authorization'];
      let rawToken: string | undefined;

      if (authHeader && authHeader.startsWith('Bearer ')) {
        rawToken = authHeader.substring(7).trim();
      } else if (req.query.token && typeof req.query.token === 'string') {
        rawToken = req.query.token.trim();
      }

      if (!rawToken) {
        return res.status(401).json({
          success: false,
          authenticated: false,
          error: 'No token provided',
        });
      }

      // Explicit demo token handling
      if (rawToken === 'demo_user' || rawToken === 'demo') {
        return res.status(200).json({
          success: true,
          authenticated: true,
          user: {
            id: 'usr_demo_01',
            name: 'Alex Morgan',
            phone: '+1 (555) 234-5678',
            status: 'trial',
            trialEndsAt: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
            timezone: 'America/New_York',
          },
          entitlement: {
            allowed: true,
            reason: 'trial_active',
            status: 'trial',
          },
        });
      }

      // Check PostgreSQL sessions table
      const resolvedUserId = await resolveUserIdFromSessionToken(rawToken);
      if (!resolvedUserId) {
        return res.status(401).json({
          success: false,
          authenticated: false,
          error: 'Session expired or invalid',
        });
      }

      // Load user details
      let user: DatabaseUser | null = null;
      try {
        const dbRes = await query<DbUserRow>('SELECT * FROM users WHERE id = $1 LIMIT 1', [resolvedUserId]);
        if (dbRes.rows.length > 0) {
          user = mapDbRowToUser(dbRes.rows[0]);
        }
      } catch (err: any) {
        console.error('[handleAuthMe User DB Error]:', err.message);
      }

      if (!user) {
        for (const u of usersStore.values()) {
          if (u.id === resolvedUserId) {
            user = u;
            break;
          }
        }
      }

      if (!user && tokenDatabase[rawToken]?.user) {
        const u = tokenDatabase[rawToken].user;
        user = {
          id: u.id,
          name: u.name,
          phone_number: u.phoneNumber,
          status: (u.status as any) || 'trial',
          trial_ends_at: u.trialEndsAt ? new Date(u.trialEndsAt) : null,
          subscription_started_at: null,
          created_at: new Date(),
          is_verified: true,
        };
      }

      if (!user) {
        return res.status(401).json({
          success: false,
          authenticated: false,
          error: 'User not found for session',
        });
      }

      const isSubscribed = user.status === 'active';
      const trialEndsAtMs = user.trial_ends_at ? new Date(user.trial_ends_at).getTime() : 0;
      const isTrialActive = user.status === 'trial' && trialEndsAtMs > Date.now();
      const allowed = isSubscribed || isTrialActive;

      return res.status(200).json({
        success: true,
        authenticated: true,
        user: {
          id: user.id,
          name: user.name,
          phone: user.phone_number,
          status: user.status,
          subscriptionPlan: user.subscription_plan || 'monthly',
          trialEndsAt: user.trial_ends_at ? (typeof user.trial_ends_at === 'string' ? user.trial_ends_at : user.trial_ends_at.toISOString()) : null,
          timezone: user.timezone || null,
        },
        entitlement: {
          allowed,
          reason: isSubscribed ? 'subscription_active' : (isTrialActive ? 'trial_active' : 'trial_expired'),
          status: user.status,
          plan: user.subscription_plan || 'monthly',
        },
      });
    } catch (err: any) {
      console.error('[handleAuthMe Error]:', err.message);
      return res.status(500).json({
        success: false,
        authenticated: false,
        error: 'Internal server error',
      });
    }
  };

  /**
   * POST /api/auth/logout & /auth/logout
   * Revokes session token in database and in-memory cache.
   */
  const handleLogout = async (req: Request, res: Response) => {
    try {
      const authHeader = req.headers['authorization'];
      let rawToken: string | undefined;
      if (authHeader && authHeader.startsWith('Bearer ')) {
        rawToken = authHeader.substring(7).trim();
      } else if (req.body?.token) {
        rawToken = String(req.body.token).trim();
      }

      if (rawToken) {
        delete tokenDatabase[rawToken];
        const tokenHash = hashSessionToken(rawToken);
        inMemorySessions.delete(tokenHash);
        await query('UPDATE sessions SET revoked_at = NOW() WHERE token_hash = $1', [tokenHash]).catch(() => {});
      }

      return res.status(200).json({ success: true, message: 'Logged out successfully' });
    } catch (err: any) {
      return res.status(200).json({ success: true });
    }
  };

  app.get('/auth/me', handleAuthMe);
  app.get('/api/auth/me', handleAuthMe);
  app.post('/auth/logout', handleLogout);
  app.post('/api/auth/logout', handleLogout);

  /**
   * POST /api/dashboard/register-token
   * Allows registering or updating a customized plan from the onboarding flow
   */
  app.post('/api/dashboard/register-token', async (req: Request, res: Response) => {
    const { name, phoneNumber, dailyGoal, targetProtein, targetCarbs, targetFat, goalPace, goal, activityLevel } = req.body || {};

    const cleanName = (name as string)?.trim() || 'User';
    const firstName = cleanName.split(' ')[0] || cleanName;
    const cleanPhone = (phoneNumber as string)?.trim() || '+1 (555) 019-8420';
    // Generate a clean slug token
    const tokenSlug = 'tok_' + crypto.randomBytes(24).toString('hex');
    const goalCalories = Number(dailyGoal) || 2000;
    const proteinTarget = Number(targetProtein) || 150;
    const carbsTarget = Number(targetCarbs) || Math.round((goalCalories * 0.45) / 4);
    const fatTarget = Number(targetFat) || Math.round((goalCalories * 0.25) / 9);

    // Upsert user in Neon PostgreSQL
    let userId = `usr_${Date.now()}`;
    try {
      const now = new Date();
      const trialEndsAt = new Date();
      trialEndsAt.setDate(now.getDate() + 5);

      const user = await prisma.user.upsert({
        where: { phone_number: cleanPhone },
        update: {
          name: cleanName,
          is_verified: true,
        },
        create: {
          name: cleanName,
          phone_number: cleanPhone,
          is_verified: true,
          status: 'trial',
          created_at: now,
          trial_ends_at: trialEndsAt,
          subscription_started_at: null,
        },
      });
      userId = user.id;

      // Save subscription plan selection to user record
      const selectedPlan = (req.body?.subscriptionPlan === 'yearly' || req.body?.plan === 'yearly') ? 'yearly' : 'monthly';
      await query('UPDATE users SET subscription_plan = $1 WHERE id = $2', [selectedPlan, userId]).catch(() => {});
      if (usersStore.has(cleanPhone)) {
        const u = usersStore.get(cleanPhone)!;
        u.subscription_plan = selectedPlan;
      }

      // Save nutrition profile to Neon PostgreSQL
      await saveNutritionProfileToDb(userId, {
        targetCalories: goalCalories,
        targetProtein: proteinTarget,
        targetCarbs: carbsTarget,
        targetFat: fatTarget,
        goalPace: (goalPace as string)?.trim() || '1.0 lb / week',
        goal: (goal as string) || 'lose_weight',
        activityLevel: (activityLevel as string) || 'moderate',
      });

      // Save session strictly in Neon PostgreSQL sessions table (token only, NEVER phone)
      await saveUserSession(
        userId,
        tokenSlug,
        req.headers['user-agent'] as string | undefined,
        (req.headers['x-forwarded-for'] || req.socket.remoteAddress) as string | undefined
      );
    } catch (dbErr: any) {
      console.error('[register-token DB Error]: Failed to persist in database');
      return res.status(500).json({ success: false, error: 'Database persistence error. Please try again.' });
    }

    const newPayload: DashboardUserPayload = {
      user: {
        id: userId,
        firstName,
        name: cleanName,
        phoneNumber: cleanPhone,
        goalPace: (goalPace as string)?.trim() || '1.0 lb / week',
        joinedDate: 'Today',
      },
      nutritionTargets: {
        calories: goalCalories,
        protein: proteinTarget,
        carbs: carbsTarget,
        fat: fatTarget,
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
      today: {
        date: `Today, ${new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`,
        consumed: { calories: 820, protein: 68, carbs: 82, fat: 28 },
        remaining: {
          calories: Math.max(0, goalCalories - 820),
          protein: Math.max(0, proteinTarget - 68),
          carbs: Math.max(0, carbsTarget - 82),
          fat: Math.max(0, fatTarget - 28),
        },
        percentage: Math.min(100, Math.round((820 / goalCalories) * 100)),
        meals: [],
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
      history: [],
      lastSyncedAt: 'Just now via WhatsApp',
    };
    newPayload.today.meals = newPayload.meals;

    // Save initial demo meals for this user into meals table
    for (const m of newPayload.meals) {
      await saveMealToDb(userId, m).catch(() => {});
    }

    tokenDatabase[tokenSlug] = newPayload;

    res.json({
      success: true,
      token: tokenSlug,
      data: newPayload,
    });
  });

  /**
   * POST /api/billing/create-checkout-session
   * Handles recurring subscription checkout setup for Monthly ($5/mo) and Yearly ($54/yr)
   */
  app.post('/api/billing/create-checkout-session', async (req: Request, res: Response) => {
    const { planId, plan: requestedPlan, phone: billingPhone } = req.body || {};
    const isYearly = planId === 'yearly_54' || planId === 'yearly' || requestedPlan === 'yearly';
    const amount = isYearly ? 54 : 5;
    const interval = isYearly ? 'year' : 'month';

    const stripeLink = (process.env.VITE_STRIPE_PAYMENT_LINK || process.env.STRIPE_PAYMENT_LINK || '').trim();
    if (stripeLink) {
      try {
        const url = new URL(stripeLink);
        if (billingPhone) url.searchParams.set('prefilled_phone_number', billingPhone);
        url.searchParams.set('interval', interval);
        return res.status(200).json({ success: true, checkoutUrl: url.toString() });
      } catch {
        // fallback
      }
    }

    return res.status(200).json({
      success: true,
      amount,
      interval,
      plan: isYearly ? 'yearly' : 'monthly',
      trialDays: 5,
      message: `Automatic ${interval}ly subscription plan ($${amount}/${interval}) selected. Recurring billing initiates automatically after your 5-day free trial.`,
    });
  });

  /**
   * POST /api/dashboard/meal and POST /api/dashboard/log-meal
   * Adds a meal in real time to the authenticated user's dashboard.
   * Requires strict session authentication, validates food_items, and supports idempotency_key.
   */
  const handleAddMeal = async (req: Request, res: Response) => {
    const rawToken =
      (req.headers.authorization?.replace(/^Bearer\s+/i, '') as string | undefined)?.trim() ||
      (req.body.token as string | undefined)?.trim() ||
      (req.query.token as string | undefined)?.trim();

    if (!rawToken) {
      return res.status(401).json({ success: false, error: 'Unauthorized: Missing session token' });
    }

    // Resolve user strictly from session
    const resolvedUserId = await resolveUserIdFromSessionToken(rawToken);
    if (!resolvedUserId) {
      return res.status(401).json({ success: false, error: 'Unauthorized: Invalid or expired session token' });
    }

    // Verify subscription status on the server and restrict protected API actions for expired, unsubscribed users
    let userRecord: DatabaseUser | null = null;
    try {
      const uRes = await query<DbUserRow>('SELECT * FROM users WHERE id = $1 LIMIT 1', [resolvedUserId]);
      if (uRes.rows.length > 0) {
        userRecord = mapDbRowToUser(uRes.rows[0]);
      }
    } catch (e: any) {
      console.error('[handleAddMeal user query error]:', e.message);
    }
    if (!userRecord) {
      for (const u of usersStore.values()) {
        if (u.id === resolvedUserId) {
          userRecord = u;
          break;
        }
      }
    }
    if (userRecord) {
      const now = new Date();
      const trialEnd = userRecord.trial_ends_at ? new Date(userRecord.trial_ends_at) : null;
      const isTrialExpired = userRecord.status === 'trial' && trialEnd ? now > trialEnd : false;
      const isUnsubscribedOrExpired =
        userRecord.status === 'expired' ||
        userRecord.status === 'pending_payment' ||
        userRecord.status === 'canceled' ||
        isTrialExpired;

      if (userRecord.status !== 'active' && isUnsubscribedOrExpired) {
        return res.status(403).json({
          success: false,
          error: 'Subscription required: Your 5-day free trial has expired. Please subscribe for $5/month to continue.',
          code: 'SUBSCRIPTION_REQUIRED',
        });
      }
    }

    const {
      name,
      mealType,
      calories,
      protein,
      carbs,
      fat,
      loggedVia,
      description,
      photoUrl,
      idempotency_key,
      idempotencyKey,
      food_items,
      foodItems,
      items,
    } = req.body || {};

    const cals = Number(calories) || 0;
    const p = Number(protein) || 0;
    const c = Number(carbs) || 0;
    const f = Number(fat) || 0;
    const finalIdempotencyKey = (idempotency_key || idempotencyKey || (req.headers['idempotency-key'] as string) || '')?.trim();
    const finalFoodItems = food_items || foodItems || items;

    const newMealData = {
      name: (name as string)?.trim() || 'Logged Meal',
      mealType: mealType || 'snack',
      calories: cals,
      protein: p,
      carbs: c,
      fat: f,
      loggedVia: loggedVia || 'whatsapp_photo',
      description: description || undefined,
      photoUrl: photoUrl || undefined,
      idempotencyKey: finalIdempotencyKey || undefined,
      foodItems: Array.isArray(finalFoodItems) ? finalFoodItems : undefined,
    };

    const userTz = resolveRequestTimezone(req);

    // Persist to Neon PostgreSQL
    const savedMeal = await saveMealToDb(resolvedUserId, newMealData, userTz);
    if (!savedMeal) {
      return res.status(500).json({
        success: false,
        error: 'Failed to persist meal to database. Please check connection and try again.',
      });
    }

    // Load fresh dashboard data after database write
    const freshDbDashboard = await getDashboardDataFromDb(resolvedUserId, userTz);

    if (freshDbDashboard) {
      tokenDatabase[rawToken] = freshDbDashboard;
    }

    return res.json({
      success: true,
      meal: savedMeal,
      data: freshDbDashboard,
    });
  };

  app.post('/api/dashboard/meal', handleAddMeal);
  app.post('/api/dashboard/meal/', handleAddMeal);
  app.post('/api/dashboard/log-meal', handleAddMeal);

  /**
   * DELETE /api/dashboard/meal/:id
   * Deletes a meal owned by the authenticated user from Neon PostgreSQL.
   */
  const handleDeleteMeal = async (req: Request, res: Response) => {
    const rawToken =
      (req.headers.authorization?.replace(/^Bearer\s+/i, '') as string | undefined)?.trim() ||
      (req.query.token as string | undefined)?.trim();

    if (!rawToken) {
      return res.status(401).json({ success: false, error: 'Unauthorized: Missing session token' });
    }

    const resolvedUserId = await resolveUserIdFromSessionToken(rawToken);
    if (!resolvedUserId) {
      return res.status(401).json({ success: false, error: 'Unauthorized: Invalid or expired session' });
    }

    // Verify subscription status on the server and restrict protected API actions for expired, unsubscribed users
    let deleteUserRecord: DatabaseUser | null = null;
    try {
      const uRes = await query<DbUserRow>('SELECT * FROM users WHERE id = $1 LIMIT 1', [resolvedUserId]);
      if (uRes.rows.length > 0) {
        deleteUserRecord = mapDbRowToUser(uRes.rows[0]);
      }
    } catch (e: any) {
      console.error('[handleDeleteMeal user query error]:', e.message);
    }
    if (!deleteUserRecord) {
      for (const u of usersStore.values()) {
        if (u.id === resolvedUserId) {
          deleteUserRecord = u;
          break;
        }
      }
    }
    if (deleteUserRecord) {
      const now = new Date();
      const trialEnd = deleteUserRecord.trial_ends_at ? new Date(deleteUserRecord.trial_ends_at) : null;
      const isTrialExpired = deleteUserRecord.status === 'trial' && trialEnd ? now > trialEnd : false;
      const isUnsubscribedOrExpired =
        deleteUserRecord.status === 'expired' ||
        deleteUserRecord.status === 'pending_payment' ||
        deleteUserRecord.status === 'canceled' ||
        isTrialExpired;

      if (deleteUserRecord.status !== 'active' && isUnsubscribedOrExpired) {
        return res.status(403).json({
          success: false,
          error: 'Subscription required: Your 5-day free trial has expired. Please subscribe for $5/month to manage meals.',
          code: 'SUBSCRIPTION_REQUIRED',
        });
      }
    }

    const mealId = (req.params.id || req.body?.id || (req.query.id as string))?.trim();
    if (!mealId) {
      return res.status(400).json({ success: false, error: 'Meal id is required' });
    }

    try {
      const delRes = await query('DELETE FROM meals WHERE id = $1 AND user_id = $2 RETURNING id', [mealId, resolvedUserId]);
      if (delRes.rows.length === 0) {
        return res.status(404).json({ success: false, error: 'Meal not found or not owned by authenticated user' });
      }

      if (tokenDatabase[rawToken]) {
        tokenDatabase[rawToken].meals = tokenDatabase[rawToken].meals.filter(m => m.id !== mealId);
        if (tokenDatabase[rawToken].today) {
          tokenDatabase[rawToken].today.meals = tokenDatabase[rawToken].today.meals.filter(m => m.id !== mealId);
        }
      }

      const userTz = resolveRequestTimezone(req);
      const updatedDashboard = await getDashboardDataFromDb(resolvedUserId, userTz);
      return res.json({ success: true, message: 'Meal deleted successfully', data: updatedDashboard });
    } catch (err: any) {
      console.error('[handleDeleteMeal Error]: Database deletion failed');
      return res.status(500).json({ success: false, error: 'Failed to delete meal from database' });
    }
  };

  app.delete('/api/dashboard/meal/:id', handleDeleteMeal);
  app.delete('/api/dashboard/meal', handleDeleteMeal);
  app.delete('/api/dashboard/meal/', handleDeleteMeal);

  // Vite middleware for dev / static build for production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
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
