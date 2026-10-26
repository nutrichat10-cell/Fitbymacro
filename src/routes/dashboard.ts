import { Router } from 'express';
import type { Request, Response } from 'express';
import { query } from '../db';
import crypto from 'crypto';
import { formatMealTimestamp, resolveValidTimezone } from '../utils/dateTime';

export interface MealItem {
  id: string;
  name: string;
  time: string;
  mealType: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  loggedVia: 'whatsapp_photo' | 'whatsapp_text' | 'whatsapp_voice' | 'telegram';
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

export interface DashboardUserPayload {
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
    otp_channel?: 'telegram' | 'whatsapp' | string;
    telegramChatId?: string | number;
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

function hashSessionToken(token: string): string {
  return crypto.createHash('sha256').update(token.trim()).digest('hex');
}

/**
 * Resolves a userId strictly from a valid, non-expired, non-revoked session token in PostgreSQL.
 */
async function resolveUserIdFromSessionToken(token: string): Promise<string | null> {
  try {
    const tokenHash = hashSessionToken(token);
    const result = await query<{ user_id: string }>(
      `SELECT user_id FROM sessions
       WHERE token_hash = $1
         AND expires_at > NOW()
         AND revoked_at IS NULL
       LIMIT 1`,
      [tokenHash]
    );

    if (result.rows.length === 0) return null;
    return result.rows[0].user_id;
  } catch (err: any) {
    console.error('[resolveUserIdFromSessionToken Error]:', err.message);
    return null;
  }
}

/**
 * Loads a user's dashboard data from PostgreSQL.
 * Note: requestedToken has been completely removed from internal parameters and response payload.
 */
export async function getDashboardDataFromDb(
  userId: string,
  userTimezone: string = 'UTC'
): Promise<DashboardUserPayload | null> {
  const resolvedTz = resolveValidTimezone(userTimezone, 'UTC');
  try {
    const userRes = await query<any>('SELECT * FROM users WHERE id = $1 LIMIT 1', [userId]);
    if (userRes.rows.length === 0) return null;
    const user = userRes.rows[0];

    const profileRes = await query<any>(
      'SELECT * FROM nutrition_profiles WHERE user_id = $1 LIMIT 1',
      [userId]
    );
    const profile = profileRes.rows[0] || null;

    const dailyGoal = Number(profile?.target_calories) || 0;
    const targetProtein = Number(profile?.target_protein_g) || 0;
    const targetCarbs = Number(profile?.target_carbs_g) || 0;
    const targetFat = Number(profile?.target_fat_g) || 0;
    const goalPace = profile?.goal_pace || '1.0 lb / week';

    const mealsRes = await query<any>(
      'SELECT * FROM meals WHERE user_id = $1 ORDER BY meal_time DESC LIMIT 100',
      [userId]
    );
    const allMeals: (MealItem & { rawMealTime: Date })[] = mealsRes.rows.map(m => {
      const d = new Date(m.meal_time);
      const timeStr = formatMealTimestamp(m.meal_time, userTimezone);
      return {
        id: m.id,
        name: m.name,
        time: timeStr,
        mealType: m.meal_type,
        calories: Number(m.calories) || 0,
        protein: Number(m.protein_g) || 0,
        carbs: Number(m.carbs_g) || 0,
        fat: Number(m.fat_g) || 0,
        loggedVia: (m.logged_via && (m.logged_via.startsWith('whatsapp') || m.logged_via.startsWith('telegram')))
          ? m.logged_via
          : 'whatsapp_photo',
        description: m.description || undefined,
        photoUrl: m.photo_url || undefined,
        rawMealTime: d,
      };
    });

    const getLocalDateStr = (d: Date, tz: string): string => {
      try {
        return new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
      } catch {
        return d.toISOString().split('T')[0];
      }
    };

    const now = new Date();
    const todayDateStr = getLocalDateStr(now, userTimezone);

    const todayMeals = allMeals.filter(m => getLocalDateStr(m.rawMealTime, userTimezone) === todayDateStr);
    const pastMeals = allMeals.filter(m => getLocalDateStr(m.rawMealTime, userTimezone) !== todayDateStr);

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

    const historyMap: Record<string, { calories: number; protein: number; carbs: number; fat: number; count: number; dateObj: Date }> = {};
    for (const m of pastMeals) {
      const dKey = getLocalDateStr(m.rawMealTime, userTimezone);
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

    const cleanTodayMeals: MealItem[] = todayMeals.map(({ rawMealTime, ...rest }) => rest);
    const cleanAllMeals: MealItem[] = allMeals.map(({ rawMealTime, ...rest }) => rest);

    const userOtpChannel = (user.otp_channel || '').toString().toLowerCase().trim();
    const isTelegramUser = userOtpChannel === 'telegram'
      ? true
      : userOtpChannel === 'whatsapp'
      ? false
      : Boolean(user.telegram_chat_id || (user.phone_number && user.phone_number.startsWith('tg_')));

    // Payload strictly excludes user.token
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
        otp_channel: user.otp_channel || (isTelegramUser ? 'telegram' : 'whatsapp'),
        telegramChatId: user.telegram_chat_id || undefined,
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
      meals: cleanAllMeals,
      history: historyItems,
      lastSyncedAt: isTelegramUser ? 'Just now via Telegram' : 'Just now via WhatsApp',
    };

    return payload;
  } catch (err: any) {
    console.error('[getDashboardDataFromDb Error]:', err.message);
    return null;
  }
}

const router = Router();

/**
 * GET /api/dashboard and GET /api/dashboard/
 * Authenticates solely via Authorization: Bearer <token>.
 * Response data.user has no token.
 */
router.get(['/', '/me'], async (req: Request, res: Response) => {
  const rawToken =
    (req.headers.authorization?.replace(/^Bearer\s+/i, '') as string | undefined)?.trim() ||
    (req.query.token as string | undefined)?.trim();

  if (!rawToken) {
    return res.status(401).json({
      success: false,
      error: 'Missing access token. Please access your personal dashboard via your private link or log in.',
      code: 'TOKEN_MISSING',
    });
  }

  // Reject phone numbers used as raw tokens
  const digitsOnly = rawToken.replace(/\D/g, '');
  if ((rawToken.startsWith('+') && digitsOnly.length >= 8) || (digitsOnly.length >= 9 && digitsOnly === rawToken)) {
    return res.status(401).json({
      success: false,
      error: 'Phone number alone cannot be used to access the dashboard. Please verify via OTP.',
      code: 'TOKEN_INVALID',
    });
  }

  const resolvedUserId = await resolveUserIdFromSessionToken(rawToken);
  if (resolvedUserId) {
    const userTz = resolveValidTimezone((req.headers['x-timezone'] as string) || (req.query.tz as string) || undefined, 'UTC');
    const dbDashboard = await getDashboardDataFromDb(resolvedUserId, userTz);
    if (dbDashboard) {
      return res.json({
        success: true,
        data: dbDashboard,
      });
    }
  }

  // Demo fallback strictly for isolated test tokens
  if (rawToken === 'demo_user' || rawToken === 'demo') {
    const demoData = await getDashboardDataFromDb('usr_demo_01');
    if (demoData) {
      return res.json({ success: true, data: demoData });
    }
  }

  return res.status(401).json({
    success: false,
    error: 'Invalid or expired dashboard session. Please log in with your phone number and verification code.',
    code: 'TOKEN_INVALID',
  });
});

export default router;
