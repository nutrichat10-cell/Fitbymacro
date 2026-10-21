import React, { useState, useEffect, useRef, useId } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Phone,
  ShieldCheck,
  RefreshCw,
  AlertCircle,
  LogOut,
  Utensils,
  Plus,
  Flame,
  Check,
  ChevronDown,
  ChevronUp,
  Camera,
  MessageSquare,
  Mic,
  Clock,
  Sparkles,
  Lock,
  Send,
  Target,
} from 'lucide-react';
import BrandLogo from './BrandLogo';
import {
  buildApiUrl,
  getStoredToken,
  setStoredToken,
  clearStoredToken,
  handleLegacyUrlToken,
  startAuth,
  verifyOtp,
  getAuthMe,
  logout,
} from '../services/authApi';
import {
  COUNTRIES,
  findCountryByIso,
  formatAuthPhoneNumber,
  detectCountryFromInternationalPhone,
} from '../data/countries';
import { formatMealTimestamp } from '../utils/dateTime';

// =========================================================================
// DATA CONTRACTS (Supplied by the Backend)
// =========================================================================

export interface MealItem {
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

export interface UserDashboardData {
  user: {
    id: string;
    firstName?: string;
    lastName?: string;
    name?: string;
    phoneNumber?: string;
    goalPace?: string;
    joinedDate?: string;
    goal?: string;
    plan?: string;
    nutritionPlan?: string;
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
    burned?: number;
  };
  macros: {
    protein: { consumed: number; target: number; unit: string };
    carbs: { consumed: number; target: number; unit: string };
    fat: { consumed: number; target: number; unit: string };
  };
  today: {
    date: string;
    consumed: { calories: number; protein: number; carbs: number; fat: number };
    remaining: { calories: number; protein: number; carbs: number; fat: number };
    percentage: number;
    meals: MealItem[];
  };
  meals: MealItem[];
  history: DayHistoryItem[];
  lastSyncedAt?: string;
}

interface PersonalDashboardProps {
  initialToken?: string;
  initialPhone?: string;
  onBackToLanding: () => void;
  initialView?: 'login' | 'dashboard';
}


// =========================================================================
// CIRCULAR PROGRESS RING COMPONENT
// =========================================================================

interface CircularProgressRingProps {
  value: number;
  target: number;
  size?: number;
  strokeWidth?: number;
  strokeColor?: string;
  trackColor?: string;
  children?: React.ReactNode;
}

const CircularProgressRing: React.FC<CircularProgressRingProps> = ({
  value,
  target,
  size = 120,
  strokeWidth = 10,
  strokeColor = '#1B3E09',
  trackColor = '#E7EFE8',
  children,
}) => {
  const gradientId = useId();
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const percentage = target > 0 ? Math.min(100, Math.max(0, (value / target) * 100)) : 0;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="transform -rotate-90">
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={strokeColor} />
            <stop offset="100%" stopColor={strokeColor} stopOpacity="0.8" />
          </linearGradient>
        </defs>
        {/* Track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={trackColor}
          strokeWidth={strokeWidth}
        />
        {/* Progress */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          className="transition-all duration-700 ease-out"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-2">
        {children}
      </div>
    </div>
  );
};

// =========================================================================
// MAIN PERSONAL DASHBOARD COMPONENT
// =========================================================================

export const PersonalDashboard: React.FC<PersonalDashboardProps> = ({
  initialToken,
  initialPhone,
  onBackToLanding,
  initialView,
}) => {
  // Authentication states: 'login' | 'otp' | 'authenticated'
  const [authState, setAuthState] = useState<'login' | 'otp' | 'authenticated'>('login');
  const [activeToken, setActiveToken] = useState<string>('');
  const [isVerifyingSession, setIsVerifyingSession] = useState<boolean>(true);

  // Login form state
  const initialCountryFromPhone = initialPhone?.startsWith('+')
    ? detectCountryFromInternationalPhone(initialPhone)?.country
    : undefined;
  const [phoneCountryIso, setPhoneCountryIso] = useState<string>(
    initialCountryFromPhone ? initialCountryFromPhone.iso : 'US'
  );
  const [phoneCountryCode, setPhoneCountryCode] = useState<string>(
    initialCountryFromPhone ? initialCountryFromPhone.dialCode : '+1'
  );
  const [phoneNumberInput, setPhoneNumberInput] = useState<string>(initialPhone || '');
  const [submittedPhone, setSubmittedPhone] = useState<string>('');
  const [submittedCountry, setSubmittedCountry] = useState<string>('US');
  const [otpCodeInput, setOtpCodeInput] = useState<string>('');
  const [authLoading, setAuthLoading] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string>('');
  const [telegramDeepLinkUrl, setTelegramDeepLinkUrl] = useState<string>('');

  // Dashboard data & state
  const [dashboardData, setDashboardData] = useState<UserDashboardData | null>(null);
  const [dataLoading, setDataLoading] = useState<boolean>(true);
  const [dataError, setDataError] = useState<string>('');
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  // Quick WhatsApp Meal Log Simulation Modal
  const [mealModalOpen, setMealModalOpen] = useState<boolean>(false);
  const [mealName, setMealName] = useState<string>('');
  const [mealCalories, setMealCalories] = useState<string>('');
  const [mealProtein, setMealProtein] = useState<string>('');
  const [mealCarbs, setMealCarbs] = useState<string>('');
  const [mealFat, setMealFat] = useState<string>('');
  const [mealType, setMealType] = useState<'breakfast' | 'lunch' | 'dinner' | 'snack'>('lunch');
  const [mealLoggedVia, setMealLoggedVia] = useState<'whatsapp_photo' | 'whatsapp_text' | 'whatsapp_voice'>('whatsapp_photo');
  const [isLoggingMeal, setIsLoggingMeal] = useState<boolean>(false);

  // Expanded history day details
  const [expandedDayIndex, setExpandedDayIndex] = useState<number | null>(null);

  // OTP inputs ref for autofocus
  const otpInputRef = useRef<HTMLInputElement>(null);

  // -----------------------------------------------------------------------
  // 1. FETCH AUTHENTICATED USER DATA FROM BACKEND WITH BEARER TOKEN
  // -----------------------------------------------------------------------
  const fetchDashboardData = async (tokenToUse: string, silent = false) => {
    if (!tokenToUse) {
      setAuthState('login');
      setDataLoading(false);
      return;
    }
    if (!silent) setDataLoading(true);
    setDataError('');

    try {
      const url = buildApiUrl('/api/dashboard');
      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${tokenToUse}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.status === 401 || response.status === 403) {
        clearStoredToken();
        setActiveToken('');
        setAuthState('login');
        setAuthError('Your session has expired. Please sign in again.');
        return;
      }

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || 'Failed to retrieve your dashboard data');
      }

      setDashboardData(result.data);
      setStoredToken(tokenToUse);
    } catch (err: any) {
      console.error('[Dashboard Error]', err);
      setDataError(err.message || 'Unable to connect to the nutrition backend');
    } finally {
      setDataLoading(false);
      setIsRefreshing(false);
    }
  };

  // -----------------------------------------------------------------------
  // SESSION INITIALIZATION & VERIFICATION VIA /api/auth/me
  // -----------------------------------------------------------------------
  useEffect(() => {
    let isMounted = true;

    const verifySession = async () => {
      handleLegacyUrlToken();
      const token = initialToken || getStoredToken();

      if (!token) {
        if (isMounted) {
          setActiveToken('');
          setAuthState('login');
          setIsVerifyingSession(false);
          setDataLoading(false);
        }
        return;
      }

      if (initialView === 'login') {
        if (isMounted) {
          setActiveToken(token);
          setAuthState('login');
          setIsVerifyingSession(false);
          setDataLoading(false);
        }
        return;
      }

      try {
        const me = await getAuthMe(token);
        if (!isMounted) return;

        if (me.success && me.authenticated !== false) {
          setActiveToken(token);
          setStoredToken(token);
          setAuthState('authenticated');
          await fetchDashboardData(token);
        } else {
          // Invalid or expired token: clear and return to login
          clearStoredToken();
          setActiveToken('');
          setAuthState('login');
          setAuthError('Your session has expired. Please log in again.');
          setDataLoading(false);
        }
      } catch (err: any) {
        if (!isMounted) return;
        clearStoredToken();
        setActiveToken('');
        setAuthState('login');
        setDataLoading(false);
      } finally {
        if (isMounted) {
          setIsVerifyingSession(false);
        }
      }
    };

    verifySession();

    return () => {
      isMounted = false;
    };
  }, [initialToken, initialView]);

  // -----------------------------------------------------------------------
  // 2. REQUEST OTP (LOGIN SCREEN) VIA POST /api/auth/start
  // -----------------------------------------------------------------------
  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const formatted = formatAuthPhoneNumber(phoneNumberInput, phoneCountryIso);
    if (!formatted.isValid) {
      setAuthError('Please enter a valid phone number');
      return;
    }

    setAuthLoading(true);
    setAuthError('');

    setSubmittedPhone(formatted.fullPhone);
    setSubmittedCountry(formatted.countryIso);

    try {
      const data = await startAuth({
        phone: formatted.fullPhone,
        channel: 'telegram',
        country: formatted.countryIso,
      });

      if (!data.deepLinkUrl) {
        throw new Error('Backend did not return a valid Telegram challenge link. Please try again.');
      }

      setTelegramDeepLinkUrl(data.deepLinkUrl);
      window.open(data.deepLinkUrl, '_blank');

      setAuthState('otp');
      setTimeout(() => {
        otpInputRef.current?.focus();
      }, 100);
    } catch (err: any) {
      setAuthError(err.message || 'Error generating Telegram verification code');
    } finally {
      setAuthLoading(false);
    }
  };

  // -----------------------------------------------------------------------
  // 3. VERIFY OTP CODE (OTP SCREEN) VIA POST /api/auth/verify-otp
  // -----------------------------------------------------------------------
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const phoneToVerify =
      submittedPhone || formatAuthPhoneNumber(phoneNumberInput, phoneCountryIso).fullPhone;
    const countryToVerify = submittedCountry || phoneCountryIso;
    const code = otpCodeInput.trim();

    if (!code || code.length !== 4) {
      setAuthError('Please enter the 4-digit verification code');
      return;
    }

    setAuthLoading(true);
    setAuthError('');

    try {
      const data = await verifyOtp({
        phone: phoneToVerify,
        code,
        country: countryToVerify,
      });

      const receivedToken = data.token || data.sessionToken;
      if (!receivedToken) {
        throw new Error('Verification succeeded on backend but no session token was provided.');
      }

      setActiveToken(receivedToken);
      setStoredToken(receivedToken);
      setAuthState('authenticated');
      await fetchDashboardData(receivedToken);
    } catch (err: any) {
      setAuthError(err.message || 'Invalid or expired verification code');
    } finally {
      setAuthLoading(false);
    }
  };

  // -----------------------------------------------------------------------
  // 4. LOGOUT ACTION VIA POST /api/auth/logout
  // -----------------------------------------------------------------------
  const handleLogout = async () => {
    try {
      if (activeToken) {
        await logout(activeToken);
      } else {
        clearStoredToken();
      }
    } catch (err) {
      console.warn('[Logout Error]', err);
    } finally {
      clearStoredToken();
      setActiveToken('');
      setTelegramDeepLinkUrl('');
      setDashboardData(null);
      setPhoneNumberInput('');
      setOtpCodeInput('');
      setAuthState('login');
    }
  };

  // -----------------------------------------------------------------------
  // 5. SIMULATE WHATSAPP MEAL LOG (Adds meal to backend with Bearer token)
  // -----------------------------------------------------------------------
  const handleSimulateLogMeal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mealName.trim() || !mealCalories || !activeToken) return;

    setIsLoggingMeal(true);
    try {
      const url = buildApiUrl('/api/dashboard/meal');
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${activeToken}`,
        },
        body: JSON.stringify({
          name: mealName.trim(),
          mealType,
          calories: Number(mealCalories) || 0,
          protein: Number(mealProtein) || 0,
          carbs: Number(mealCarbs) || 0,
          fat: Number(mealFat) || 0,
          loggedVia: mealLoggedVia,
          description: `Logged via WhatsApp ${mealLoggedVia === 'whatsapp_photo' ? 'Photo' : mealLoggedVia === 'whatsapp_voice' ? 'Voice Note' : 'Text'}.`,
        }),
      });
      const result = await res.json();
      if (result.success && result.data) {
        setDashboardData(result.data);
        setMealModalOpen(false);
        setMealName('');
        setMealCalories('');
        setMealProtein('');
        setMealCarbs('');
        setMealFat('');
      }
    } catch (err) {
      console.error('[Meal Log Error]', err);
    } finally {
      setIsLoggingMeal(false);
    }
  };

  // Session verification skeleton while checking stored token via GET /api/auth/me
  if (isVerifyingSession && (initialToken || (typeof window !== 'undefined' && getStoredToken()))) {
    return (
      <div className="min-h-screen bg-[#F9FBF9] text-[#1B3E09] p-4 sm:p-6 lg:p-8">
        <div className="max-w-5xl mx-auto space-y-6 animate-pulse">
          <div className="h-14 bg-white rounded-2xl border border-[#1B3E09]/10" />
          <div className="h-24 bg-white rounded-3xl border border-[#1B3E09]/10" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="h-64 bg-white rounded-3xl border border-[#1B3E09]/10" />
            <div className="h-64 bg-white rounded-3xl border border-[#1B3E09]/10" />
          </div>
          <div className="h-48 bg-white rounded-3xl border border-[#1B3E09]/10" />
        </div>
      </div>
    );
  }

  // =======================================================================
  // VIEW A: LOGIN SCREEN (User enters phone number)
  // =======================================================================
  if (authState === 'login') {
    return (
      <div className="min-h-screen bg-[#F9FBF9] text-[#1B3E09] flex flex-col justify-between p-4 sm:p-6 selection:bg-[#1B3E09] selection:text-[#EBF3EC]">
        {/* Top Header */}
        <header className="max-w-md w-full mx-auto flex items-center justify-between pt-2 pb-6">
          <button
            type="button"
            onClick={onBackToLanding}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1B3E09]/70 hover:text-[#1B3E09] transition-colors cursor-pointer min-h-[44px] min-w-[44px]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to site</span>
          </button>
          <div className="flex items-center gap-2">
            <BrandLogo size="xs" />
            <span className="text-sm font-black text-[#1B3E09] tracking-tight">Fitbymacro</span>
          </div>
        </header>

        {/* Login Card */}
        <div className="max-w-md w-full mx-auto bg-white border border-[#1B3E09]/10 rounded-3xl p-6 sm:p-8 shadow-[0_16px_40px_-15px_rgba(27,62,9,0.08)] my-auto space-y-6">
          <div className="text-center space-y-1.5">
            <div className="w-12 h-12 rounded-2xl bg-[#EBF3EC] text-[#1B3E09] flex items-center justify-center mx-auto mb-3 shadow-2xs">
              <Phone className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-black text-[#1B3E09] tracking-tight">Personal Dashboard</h1>
            <p className="text-xs sm:text-sm text-[#1B3E09]/70 leading-relaxed max-w-xs mx-auto">
              Sign in with your phone to view your personalized daily calorie & macro targets.
            </p>
          </div>

          {authError && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-center gap-2 animate-shake">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleRequestOtp} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="phone-input" className="text-xs font-bold uppercase tracking-wider text-[#1B3E09]/80 block">
                Phone Number
              </label>
              <div className="flex gap-2">
                <select
                  value={phoneCountryIso}
                  onChange={(e) => {
                    const newIso = e.target.value;
                    setPhoneCountryIso(newIso);
                    const c = findCountryByIso(newIso);
                    setPhoneCountryCode(c.dialCode);
                  }}
                  className="py-3 px-3 rounded-xl border border-[#1B3E09]/15 bg-[#F9FBF9] text-xs font-bold text-[#1B3E09] shrink-0 focus:outline-hidden focus:border-[#1B3E09] cursor-pointer min-h-[44px]"
                >
                  {COUNTRIES.map((c) => (
                    <option key={c.iso} value={c.iso}>
                      {c.flag} {c.dialCode} ({c.iso})
                    </option>
                  ))}
                </select>
                <div className="relative flex-1">
                  <input
                    id="phone-input"
                    type="tel"
                    inputMode="tel"
                    placeholder={phoneCountryIso === 'US' ? '(555) 000-0000' : '050 000 0000'}
                    value={phoneNumberInput}
                    onChange={(e) => {
                      const val = e.target.value;
                      setPhoneNumberInput(val);
                      if (val.trim().startsWith('+')) {
                        const detected = detectCountryFromInternationalPhone(val);
                        if (detected) {
                          setPhoneCountryIso(detected.country.iso);
                          setPhoneCountryCode(detected.country.dialCode);
                        }
                      }
                    }}
                    className="w-full px-4 py-3 rounded-xl border border-[#1B3E09]/15 bg-white text-sm font-semibold text-[#1B3E09] focus:outline-hidden focus:border-[#1B3E09] min-h-[44px]"
                    autoFocus
                  />
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-3.5 px-4 rounded-xl bg-[#1B3E09] hover:bg-[#2A5C14] text-white font-black text-sm flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-98 shadow-md disabled:opacity-50 min-h-[44px]"
            >
              {authLoading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Sending one-time code...</span>
                </>
              ) : (
                <>
                  <span>Send One-Time Code</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Security Notice */}
          <div className="pt-2 border-t border-[#1B3E09]/[0.08] text-center">
            <div className="inline-flex items-center gap-1.5 text-xs text-[#1B3E09]/70 font-medium">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
              <span>Secure one-time code authentication</span>
            </div>
          </div>
        </div>

        {/* Footer info */}
        <footer className="text-center text-xs text-[#1B3E09]/50 py-3">
          Protected by Fitbymacro Verification & Auth
        </footer>
      </div>
    );
  }

  // =======================================================================
  // VIEW B: OTP SCREEN (User receives & enters code)
  // =======================================================================
  if (authState === 'otp') {
    const fullPhone = submittedPhone || `${phoneCountryCode} ${phoneNumberInput}`;
    return (
      <div className="min-h-screen bg-[#F9FBF9] text-[#1B3E09] flex flex-col justify-between p-4 sm:p-6 selection:bg-[#1B3E09] selection:text-[#EBF3EC]">
        {/* Top Header */}
        <header className="max-w-md w-full mx-auto flex items-center justify-between pt-2 pb-6">
          <button
            type="button"
            onClick={() => setAuthState('login')}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1B3E09]/70 hover:text-[#1B3E09] transition-colors cursor-pointer min-h-[44px] min-w-[44px]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Change phone</span>
          </button>
          <div className="flex items-center gap-2">
            <BrandLogo size="xs" />
            <span className="text-sm font-black text-[#1B3E09] tracking-tight">Fitbymacro</span>
          </div>
        </header>

        {/* OTP Card */}
        <div className="max-w-md w-full mx-auto bg-white border border-[#1B3E09]/10 rounded-3xl p-6 sm:p-8 shadow-[0_16px_40px_-15px_rgba(27,62,9,0.08)] my-auto space-y-6">
          <div className="text-center space-y-1.5">
            <div className="w-12 h-12 rounded-2xl bg-[#EBF3EC] text-[#1B3E09] flex items-center justify-center mx-auto mb-3 shadow-2xs">
              <ShieldCheck className="w-6 h-6 text-emerald-800" />
            </div>
            <h1 className="text-2xl font-black text-[#1B3E09] tracking-tight">Enter OTP Code</h1>
            <p className="text-xs sm:text-sm text-[#1B3E09]/70 leading-relaxed max-w-xs mx-auto">
              We generated your Telegram challenge. Open <strong className="text-[#1B3E09]">@fitbymacro_bot</strong>, press Start, share contact when prompted, and enter the 4-digit code sent to <span className="font-bold text-[#1B3E09]">{fullPhone}</span>.
            </p>
          </div>

          {authError && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="otp-input" className="text-xs font-bold uppercase tracking-wider text-[#1B3E09]/80 block text-center">
                4-Digit Verification Code
              </label>
              <div className="relative">
                <input
                  id="otp-input"
                  ref={otpInputRef}
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  placeholder="• • • •"
                  value={otpCodeInput}
                  onChange={(e) => {
                    const val = e.target.value.replace(/\D/g, '').slice(0, 4);
                    setOtpCodeInput(val);
                  }}
                  className="w-full text-center tracking-[0.6em] text-2xl font-black py-3.5 rounded-xl border border-[#1B3E09]/20 bg-[#F9FBF9] text-[#1B3E09] focus:outline-hidden focus:border-[#1B3E09] focus:bg-white min-h-[50px]"
                  autoFocus
                />
              </div>

              {/* Re-open Telegram Bot challenge link */}
              {telegramDeepLinkUrl ? (
                <div className="flex items-center justify-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => window.open(telegramDeepLinkUrl, '_blank')}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#229ED9] bg-[#229ED9]/10 hover:bg-[#229ED9]/20 border border-[#229ED9]/30 px-3 py-1.5 rounded-xl cursor-pointer transition-colors"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Re-open @fitbymacro_bot on Telegram</span>
                  </button>
                </div>
              ) : null}
            </div>

            <button
              type="submit"
              disabled={authLoading || otpCodeInput.length !== 4}
              className="w-full py-3.5 px-4 rounded-xl bg-[#1B3E09] hover:bg-[#2A5C14] text-white font-black text-sm flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-98 shadow-md disabled:opacity-40 min-h-[44px]"
            >
              {authLoading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Verifying code...</span>
                </>
              ) : (
                <>
                  <span>Verify & Access Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="text-center pt-2">
            <button
              type="button"
              onClick={() => {
                setOtpCodeInput('');
                setAuthError('');
                setAuthState('login');
              }}
              className="text-xs font-bold text-[#1B3E09]/70 hover:text-[#1B3E09] cursor-pointer"
            >
              Didn't receive a code? Click here to change phone number
            </button>
          </div>
        </div>

        <footer className="text-center text-xs text-[#1B3E09]/50 py-3">
          Encrypted Authentication Session
        </footer>
      </div>
    );
  }

  // =======================================================================
  // VIEW C: AUTHENTICATED DASHBOARD
  // =======================================================================

  // 1. Loading State
  if (dataLoading) {
    return (
      <div className="min-h-screen bg-[#F9FBF9] text-[#1B3E09] p-4 sm:p-6 lg:p-8">
        <div className="max-w-5xl mx-auto space-y-6 animate-pulse">
          <div className="h-14 bg-white rounded-2xl border border-[#1B3E09]/10" />
          <div className="h-24 bg-white rounded-3xl border border-[#1B3E09]/10" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="h-64 bg-white rounded-3xl border border-[#1B3E09]/10" />
            <div className="h-64 bg-white rounded-3xl border border-[#1B3E09]/10" />
          </div>
          <div className="h-48 bg-white rounded-3xl border border-[#1B3E09]/10" />
        </div>
      </div>
    );
  }

  // 2. Error State
  if (dataError || !dashboardData) {
    return (
      <div className="min-h-screen bg-[#F9FBF9] text-[#1B3E09] flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white border border-red-200 rounded-3xl p-6 sm:p-8 text-center space-y-4 shadow-md">
          <div className="w-12 h-12 rounded-2xl bg-red-100 text-red-800 flex items-center justify-center mx-auto">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-black text-red-950">Unable to Load Dashboard</h2>
          <p className="text-xs sm:text-sm text-[#1B3E09]/70">
            {dataError || 'Your session expired or the server could not be reached.'}
          </p>
          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={() => fetchDashboardData(activeToken)}
              className="flex-1 py-3 px-4 rounded-xl bg-[#1B3E09] text-white font-bold text-xs cursor-pointer hover:bg-[#2A5C14] transition-all"
            >
              Try Again
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="py-3 px-4 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-[#1B3E09] font-bold text-xs cursor-pointer transition-all"
            >
              Log in with Phone
            </button>
          </div>
        </div>
      </div>
    );
  }

  // User identity handling: safely handle firstName, name, and fallback without hardcoding demo names
  const user = dashboardData.user;
  const displayName =
    user?.firstName?.trim() ||
    user?.name?.trim()?.split(/\s+/)[0] ||
    user?.name?.trim() ||
    'Member';

  // Nutrition plan handling: read authenticated server-backed user plan/goal
  // Supports confirmed plan types: 'weight_loss' | 'lose_weight', 'muscle_gain' | 'build_muscle', 'maintenance' | 'maintain'
  // If absent or unavailable, subtle fallback "Plan not set" is shown rather than guessing or inferring.
  const rawPlan =
    user?.plan ||
    user?.goal ||
    (user as any)?.nutritionPlan ||
    (dashboardData as any)?.plan ||
    (dashboardData as any)?.goal;

  const formatNutritionPlan = (val?: string | null): string | null => {
    if (!val || typeof val !== 'string') return null;
    const normalized = val.trim().toLowerCase().replace(/[-_]/g, ' ');
    if (normalized === 'weight loss' || normalized === 'lose weight') {
      return 'Weight Loss';
    }
    if (normalized === 'muscle gain' || normalized === 'build muscle') {
      return 'Muscle Gain';
    }
    if (normalized === 'maintenance' || normalized === 'maintain' || normalized === 'weight maintenance') {
      return 'Weight Maintenance';
    }
    if (['weight loss', 'muscle gain', 'maintenance', 'weight maintenance'].includes(normalized)) {
      return val
        .split(' ')
        .map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
        .join(' ');
    }
    return null;
  };

  const userPlan = formatNutritionPlan(rawPlan);

  // Explicit nutrition target handling:
  // Server returns targets in dashboardData.nutritionTargets or dashboardData.summary.
  // Explicitly distinguish between positive targets and missing/zero targets.
  // Do NOT silently replace 0 with hardcoded default targets (e.g. 2050, 160).
  const rawCaloriesTarget = dashboardData.nutritionTargets?.calories ?? dashboardData.summary?.dailyGoal;
  const hasCalorieTarget = typeof rawCaloriesTarget === 'number' && rawCaloriesTarget > 0;
  const caloriesTarget = hasCalorieTarget ? rawCaloriesTarget : 0;
  const caloriesConsumed = dashboardData.summary?.consumed ?? 0;
  const caloriesRemaining = hasCalorieTarget ? Math.max(0, caloriesTarget - caloriesConsumed) : 0;
  const caloriesPercent = hasCalorieTarget
    ? Math.min(100, Math.round((caloriesConsumed / caloriesTarget) * 100))
    : 0;

  const rawProteinTarget = dashboardData.nutritionTargets?.protein ?? dashboardData.macros?.protein?.target;
  const hasProteinTarget = typeof rawProteinTarget === 'number' && rawProteinTarget > 0;
  const proteinTarget = hasProteinTarget ? rawProteinTarget : 0;
  const proteinConsumed = dashboardData.macros?.protein?.consumed ?? 0;
  const proteinRemaining = hasProteinTarget ? Math.max(0, proteinTarget - proteinConsumed) : 0;

  const rawCarbsTarget = dashboardData.nutritionTargets?.carbs ?? dashboardData.macros?.carbs?.target;
  const hasCarbsTarget = typeof rawCarbsTarget === 'number' && rawCarbsTarget > 0;
  const carbsTarget = hasCarbsTarget ? rawCarbsTarget : 0;
  const carbsConsumed = dashboardData.macros?.carbs?.consumed ?? 0;
  const carbsRemaining = hasCarbsTarget ? Math.max(0, carbsTarget - carbsConsumed) : 0;

  const rawFatTarget = dashboardData.nutritionTargets?.fat ?? dashboardData.macros?.fat?.target;
  const hasFatTarget = typeof rawFatTarget === 'number' && rawFatTarget > 0;
  const fatTarget = hasFatTarget ? rawFatTarget : 0;
  const fatConsumed = dashboardData.macros?.fat?.consumed ?? 0;
  const fatRemaining = hasFatTarget ? Math.max(0, fatTarget - fatConsumed) : 0;

  const meals = dashboardData.meals || [];
  const history = dashboardData.history || [];

  return (
    <div className="min-h-screen bg-[#F9FBF9] text-[#1B3E09] flex flex-col selection:bg-[#1B3E09] selection:text-[#EBF3EC]">
      {/* ========================================================= */}
      {/* TOP COMPACT NAVIGATION BAR                                 */}
      {/* ========================================================= */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#1B3E09]/[0.08] px-4 sm:px-6 py-2.5">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBackToLanding}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1B3E09]/70 hover:text-[#1B3E09] transition-colors cursor-pointer min-h-[44px] min-w-[44px]"
              title="Return to public site"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Landing Page</span>
            </button>
            <div className="h-4 w-px bg-[#1B3E09]/15 hidden sm:block" />
            <div className="flex items-center gap-2">
              <BrandLogo size="xs" />
              <span className="text-base font-black tracking-tight text-[#1B3E09]">Fitbymacro</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setIsRefreshing(true);
                fetchDashboardData(activeToken, true);
              }}
              disabled={isRefreshing}
              className="p-2.5 rounded-xl border border-[#1B3E09]/10 bg-[#F9FBF9] text-[#1B3E09] hover:bg-[#EBF3EC] cursor-pointer transition-all min-h-[44px] min-w-[44px] flex items-center justify-center"
              title="Refresh dashboard from backend"
            >
              <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#1B3E09]/10 bg-[#F9FBF9] hover:bg-red-50 hover:text-red-800 hover:border-red-200 text-xs font-bold text-[#1B3E09]/80 cursor-pointer transition-all min-h-[44px]"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Log out</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-5xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        {/* ========================================================= */}
        {/* HEADER: PERSONAL GREETING (Strictly adheres to brief)      */}
        {/* "Good to see you, {user.firstName}"                       */}
        {/* "Here’s your nutrition for today."                        */}
        {/* ========================================================= */}
        <section className="bg-white border border-[#1B3E09]/[0.08] rounded-3xl p-6 sm:p-7 shadow-[0_4px_20px_rgba(27,62,9,0.04)]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#1B3E09]/50 block mb-1">
                Personal Dashboard
              </span>
              <h1 className="text-2xl sm:text-3xl font-black text-[#1B3E09] tracking-tight">
                Good to see you, {displayName}
              </h1>
              <p className="text-sm sm:text-base text-[#1B3E09]/75 mt-0.5 font-medium">
                Here’s your nutrition for today.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
              {/* Authenticated Nutrition Plan */}
              <div className="flex items-center gap-2 bg-[#F9FBF9] border border-[#1B3E09]/10 px-3.5 py-2 rounded-2xl text-xs font-bold text-[#1B3E09]">
                <Target className="w-3.5 h-3.5 text-[#1B3E09]/60 shrink-0" />
                <span className="text-[#1B3E09]/60 font-semibold">Plan:</span>
                <span className={userPlan ? 'text-[#1B3E09]' : 'text-[#1B3E09]/50 font-normal italic'}>
                  {userPlan || 'Plan not set'}
                </span>
              </div>

              {/* WhatsApp Sync Indicator */}
              <div className="flex items-center gap-2.5 bg-[#F9FBF9] border border-[#1B3E09]/10 px-3.5 py-2 rounded-2xl text-xs font-bold text-[#1B3E09]">
                <div className="w-2 h-2 rounded-full bg-[#25D366] animate-pulse" />
                <span>Synced via WhatsApp</span>
              </div>
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* HERO SECTION: CALORIES RING & MACRO RINGS                  */}
        {/* ========================================================= */}
        <section className="grid grid-cols-1 md:grid-cols-12 gap-5">
          {/* 1. CALORIES HERO RING (md:col-span-6) */}
          <div className="md:col-span-6 bg-white border border-[#1B3E09]/[0.08] rounded-3xl p-6 sm:p-7 shadow-[0_4px_20px_rgba(27,62,9,0.04)] flex flex-col justify-between">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-[#EBF3EC] text-[#1B3E09] flex items-center justify-center">
                  <Flame className="w-4 h-4 text-[#1B3E09]" />
                </div>
                <div>
                  <h2 className="text-base font-black text-[#1B3E09]">Calories Ring</h2>
                  <span className="text-[11px] text-[#1B3E09]/60 font-medium">Daily energy budget</span>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-[#EBF3EC] text-[#1B3E09] text-[11px] font-black tracking-wide">
                {hasCalorieTarget ? `${caloriesPercent}%` : 'No Target'}
              </span>
            </div>

            {/* Central Ring Presentation */}
            <div className="flex flex-col sm:flex-row items-center justify-around gap-6 my-2">
              <CircularProgressRing
                value={caloriesConsumed}
                target={caloriesTarget}
                size={160}
                strokeWidth={14}
                strokeColor="#1B3E09"
                trackColor="#EBF3EC"
              >
                <span className="text-3xl font-black text-[#1B3E09] tracking-tight leading-none">
                  {hasCalorieTarget ? caloriesRemaining.toLocaleString() : '—'}
                </span>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#1B3E09]/60 mt-1">
                  {hasCalorieTarget ? 'kcal remaining' : 'No target set'}
                </span>
              </CircularProgressRing>

              {/* Calorie Stats Breakdown */}
              <div className="space-y-3 text-center sm:text-left">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#1B3E09]/60 block">
                    Consumed Today
                  </span>
                  <div className="text-2xl font-black text-[#1B3E09] font-mono">
                    {caloriesConsumed.toLocaleString()}{' '}
                    <span className="text-xs font-normal text-[#1B3E09]/60">kcal</span>
                  </div>
                </div>

                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#1B3E09]/60 block">
                    Daily Goal (Target)
                  </span>
                  <div className="text-base font-bold text-[#1B3E09]/80 font-mono">
                    {hasCalorieTarget ? `${caloriesTarget.toLocaleString()} kcal` : 'Not configured'}
                  </div>
                </div>

                <div className="inline-block px-3 py-1 rounded-xl bg-[#EBF3EC] text-[11px] font-black text-[#1B3E09]">
                  {!hasCalorieTarget
                    ? 'No daily calorie target set'
                    : caloriesRemaining > 0
                    ? `${caloriesRemaining.toLocaleString()} kcal left for dinner/snack`
                    : 'Calorie target reached!'}
                </div>
              </div>
            </div>
          </div>

          {/* 2. MACRONUTRIENT RINGS (PROTEIN, CARBS, FAT) (md:col-span-6) */}
          <div className="md:col-span-6 bg-white border border-[#1B3E09]/[0.08] rounded-3xl p-6 sm:p-7 shadow-[0_4px_20px_rgba(27,62,9,0.04)] flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-[#EBF3EC] text-[#1B3E09] flex items-center justify-center">
                    <Sparkles className="w-4 h-4 text-[#1B3E09]" />
                  </div>
                  <div>
                    <h2 className="text-base font-black text-[#1B3E09]">Macro Targets</h2>
                    <span className="text-[11px] text-[#1B3E09]/60 font-medium">Protein, Carbs & Fat breakdown</span>
                  </div>
                </div>
              </div>

              {/* 3 Macro Rings side by side */}
              <div className="grid grid-cols-3 gap-2.5 sm:gap-4 my-2">
                {/* Protein Ring */}
                <div className="flex flex-col items-center text-center p-3 rounded-2xl bg-[#F9FBF9] border border-[#1B3E09]/[0.06]">
                  <CircularProgressRing
                    value={proteinConsumed}
                    target={proteinTarget}
                    size={84}
                    strokeWidth={8}
                    strokeColor="#2E6B18"
                    trackColor="#EBF3EC"
                  >
                    <span className="text-xs font-black text-[#1B3E09]">{proteinConsumed}g</span>
                  </CircularProgressRing>
                  <span className="text-xs font-black text-[#1B3E09] mt-2 block">Protein</span>
                  <span className="text-[10px] text-[#1B3E09]/60 font-medium font-mono">
                    {proteinConsumed} / {hasProteinTarget ? `${proteinTarget}g` : '—'}
                  </span>
                  <span className="text-[9px] font-bold text-emerald-800 bg-emerald-100/70 px-1.5 py-0.5 rounded-md mt-1">
                    {hasProteinTarget ? `${proteinRemaining}g left` : 'No target'}
                  </span>
                </div>

                {/* Carbs Ring */}
                <div className="flex flex-col items-center text-center p-3 rounded-2xl bg-[#F9FBF9] border border-[#1B3E09]/[0.06]">
                  <CircularProgressRing
                    value={carbsConsumed}
                    target={carbsTarget}
                    size={84}
                    strokeWidth={8}
                    strokeColor="#8A6500"
                    trackColor="#FFF4D6"
                  >
                    <span className="text-xs font-black text-[#8A6500]">{carbsConsumed}g</span>
                  </CircularProgressRing>
                  <span className="text-xs font-black text-[#1B3E09] mt-2 block">Carbs</span>
                  <span className="text-[10px] text-[#1B3E09]/60 font-medium font-mono">
                    {carbsConsumed} / {hasCarbsTarget ? `${carbsTarget}g` : '—'}
                  </span>
                  <span className="text-[9px] font-bold text-amber-900 bg-amber-100/70 px-1.5 py-0.5 rounded-md mt-1">
                    {hasCarbsTarget ? `${carbsRemaining}g left` : 'No target'}
                  </span>
                </div>

                {/* Fat Ring */}
                <div className="flex flex-col items-center text-center p-3 rounded-2xl bg-[#F9FBF9] border border-[#1B3E09]/[0.06]">
                  <CircularProgressRing
                    value={fatConsumed}
                    target={fatTarget}
                    size={84}
                    strokeWidth={8}
                    strokeColor="#1F4E5B"
                    trackColor="#E1F1F5"
                  >
                    <span className="text-xs font-black text-[#1F4E5B]">{fatConsumed}g</span>
                  </CircularProgressRing>
                  <span className="text-xs font-black text-[#1B3E09] mt-2 block">Fat</span>
                  <span className="text-[10px] text-[#1B3E09]/60 font-medium font-mono">
                    {fatConsumed} / {hasFatTarget ? `${fatTarget}g` : '—'}
                  </span>
                  <span className="text-[9px] font-bold text-cyan-950 bg-cyan-100/70 px-1.5 py-0.5 rounded-md mt-1">
                    {hasFatTarget ? `${fatRemaining}g left` : 'No target'}
                  </span>
                </div>
              </div>
            </div>

            <div className="text-[11px] text-[#1B3E09]/65 bg-[#EBF3EC]/50 p-2.5 rounded-xl border border-[#1B3E09]/[0.06] text-center mt-2">
              Calculated specifically for your body and deficit goals.
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* TODAY'S LOGGED MEALS & EMPTY STATE                         */}
        {/* ========================================================= */}
        <section className="bg-white border border-[#1B3E09]/[0.08] rounded-3xl p-6 sm:p-7 shadow-[0_4px_20px_rgba(27,62,9,0.04)] space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#1B3E09]/[0.08] pb-4">
            <div>
              <h2 className="text-lg font-black text-[#1B3E09] tracking-tight">Today's Logged Meals</h2>
              <p className="text-xs text-[#1B3E09]/70">
                Meals and snacks automatically analyzed from your WhatsApp photos and voice messages.
              </p>
            </div>

            {/* Simulate WhatsApp Meal Button */}
            <button
              type="button"
              onClick={() => setMealModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1B3E09] hover:bg-[#2A5C14] text-white font-bold text-xs cursor-pointer transition-all active:scale-95 shadow-xs shrink-0 min-h-[44px]"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Simulate WhatsApp Log</span>
            </button>
          </div>

          {/* Meals List OR Empty State */}
          {meals && meals.length > 0 ? (
            <div className="grid grid-cols-1 gap-3 pt-1">
              {meals.map((meal) => (
                <div
                  key={meal.id}
                  className="p-4 rounded-2xl border border-[#1B3E09]/[0.08] bg-[#F9FBF9] hover:bg-[#EBF3EC]/30 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-[#1B3E09] text-white">
                        {meal.mealType}
                      </span>
                      <h3 className="text-sm font-bold text-[#1B3E09]">{meal.name}</h3>
                      <span className="text-xs text-[#1B3E09]/50 font-medium flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {formatMealTimestamp(meal.time)}
                      </span>
                    </div>
                    {meal.description && (
                      <p className="text-xs text-[#1B3E09]/70 leading-relaxed max-w-xl">
                        {meal.description}
                      </p>
                    )}
                    <div className="flex items-center gap-1.5 text-[11px] text-[#1B3E09]/60 pt-0.5">
                      {meal.loggedVia === 'whatsapp_photo' && (
                        <span className="inline-flex items-center gap-1 text-emerald-800 font-medium">
                          <Camera className="w-3 h-3" /> WhatsApp Photo Verified
                        </span>
                      )}
                      {meal.loggedVia === 'whatsapp_voice' && (
                        <span className="inline-flex items-center gap-1 text-emerald-800 font-medium">
                          <Mic className="w-3 h-3" /> WhatsApp Voice Note
                        </span>
                      )}
                      {meal.loggedVia === 'whatsapp_text' && (
                        <span className="inline-flex items-center gap-1 text-emerald-800 font-medium">
                          <MessageSquare className="w-3 h-3" /> WhatsApp Chat
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Meal Macro Pills */}
                  <div className="flex items-center gap-2 self-start sm:self-auto shrink-0 font-mono text-xs">
                    <span className="px-2.5 py-1 rounded-xl bg-white border border-[#1B3E09]/10 font-bold text-[#1B3E09]">
                      {meal.calories} kcal
                    </span>
                    <span className="px-2 py-1 rounded-lg bg-emerald-50 text-emerald-900 border border-emerald-100 text-[11px] font-bold">
                      P: {meal.protein}g
                    </span>
                    <span className="px-2 py-1 rounded-lg bg-amber-50 text-amber-900 border border-amber-100 text-[11px] font-bold">
                      C: {meal.carbs}g
                    </span>
                    <span className="px-2 py-1 rounded-lg bg-cyan-50 text-cyan-900 border border-cyan-100 text-[11px] font-bold">
                      F: {meal.fat}g
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            /* EMPTY STATE */
            <div className="py-12 px-4 text-center space-y-3 rounded-2xl border-2 border-dashed border-[#1B3E09]/15 bg-[#F9FBF9]">
              <div className="w-12 h-12 rounded-2xl bg-[#EBF3EC] text-[#1B3E09] flex items-center justify-center mx-auto">
                <Utensils className="w-6 h-6" />
              </div>
              <h3 className="text-base font-black text-[#1B3E09]">No meals logged yet today</h3>
              <p className="text-xs sm:text-sm text-[#1B3E09]/70 max-w-md mx-auto">
                Snap a meal photo or send a quick voice message via WhatsApp. Your calories and macros will appear here automatically.
              </p>
              <button
                type="button"
                onClick={() => setMealModalOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#1B3E09] hover:bg-[#2A5C14] text-white font-bold text-xs cursor-pointer shadow-xs min-h-[44px]"
              >
                <Plus className="w-4 h-4" />
                <span>Simulate your first meal</span>
              </button>
            </div>
          )}
        </section>

        {/* ========================================================= */}
        {/* PREVIOUS-DAY DATA & HISTORY                                */}
        {/* ========================================================= */}
        <section className="bg-white border border-[#1B3E09]/[0.08] rounded-3xl p-6 sm:p-7 shadow-[0_4px_20px_rgba(27,62,9,0.04)] space-y-4">
          <div>
            <h2 className="text-lg font-black text-[#1B3E09] tracking-tight">History & Previous Days</h2>
            <p className="text-xs text-[#1B3E09]/70">
              Track your day-to-day macronutrient consistency and calorie compliance.
            </p>
          </div>

          {history && history.length > 0 ? (
            <div className="space-y-2.5">
              {history.map((day, idx) => {
                const isExpanded = expandedDayIndex === idx;
                const percent =
                  day.calories.target > 0
                    ? Math.min(100, Math.round((day.calories.consumed / day.calories.target) * 100))
                    : 0;
                return (
                  <div
                    key={day.date}
                    className="rounded-2xl border border-[#1B3E09]/[0.08] bg-[#F9FBF9] overflow-hidden transition-all"
                  >
                    <button
                      type="button"
                      onClick={() => setExpandedDayIndex(isExpanded ? null : idx)}
                      className="w-full p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left cursor-pointer hover:bg-[#EBF3EC]/30 min-h-[44px]"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[#EBF3EC] flex flex-col items-center justify-center font-bold text-[#1B3E09] text-xs">
                          <span>{day.dayLabel.split(' ')[0].slice(0, 3)}</span>
                        </div>
                        <div>
                          <div className="font-bold text-sm text-[#1B3E09]">{day.dayLabel}</div>
                          <span className="text-[11px] text-[#1B3E09]/60 font-mono">{day.date}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 flex-wrap">
                        <div className="font-mono text-xs">
                          <span className="font-black text-[#1B3E09]">{day.calories.consumed}</span>
                          <span className="text-[#1B3E09]/50"> / {day.calories.target > 0 ? `${day.calories.target} kcal` : '—'}</span>
                        </div>

                        <div className="hidden sm:flex items-center gap-1.5 text-[11px] font-mono">
                          <span className="text-emerald-800 font-bold">P: {day.macros.protein.consumed}g</span>
                          <span className="text-[#1B3E09]/30">•</span>
                          <span className="text-amber-800 font-bold">C: {day.macros.carbs.consumed}g</span>
                          <span className="text-[#1B3E09]/30">•</span>
                          <span className="text-cyan-800 font-bold">F: {day.macros.fat.consumed}g</span>
                        </div>

                        <span className="px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider bg-emerald-100 text-emerald-900">
                          {day.calories.target > 0 ? `${percent}% Target Met` : 'No Target'}
                        </span>

                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4 text-[#1B3E09]/50" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-[#1B3E09]/50" />
                        )}
                      </div>
                    </button>

                    {/* Expanded details */}
                    {isExpanded && (
                      <div className="px-4 pb-4 pt-2 border-t border-[#1B3E09]/[0.06] bg-white text-xs space-y-2">
                        <div className="grid grid-cols-3 gap-2 text-center py-2">
                          <div className="p-2 rounded-xl bg-[#F9FBF9] border border-[#1B3E09]/10">
                            <span className="text-[10px] uppercase font-bold text-[#1B3E09]/60 block">Protein</span>
                            <span className="font-black text-sm text-[#1B3E09]">
                              {day.macros.protein.consumed} / {day.macros.protein.target > 0 ? `${day.macros.protein.target}g` : '—'}
                            </span>
                          </div>
                          <div className="p-2 rounded-xl bg-[#F9FBF9] border border-[#1B3E09]/10">
                            <span className="text-[10px] uppercase font-bold text-[#1B3E09]/60 block">Carbs</span>
                            <span className="font-black text-sm text-[#1B3E09]">
                              {day.macros.carbs.consumed} / {day.macros.carbs.target > 0 ? `${day.macros.carbs.target}g` : '—'}
                            </span>
                          </div>
                          <div className="p-2 rounded-xl bg-[#F9FBF9] border border-[#1B3E09]/10">
                            <span className="text-[10px] uppercase font-bold text-[#1B3E09]/60 block">Fat</span>
                            <span className="font-black text-sm text-[#1B3E09]">
                              {day.macros.fat.consumed} / {day.macros.fat.target > 0 ? `${day.macros.fat.target}g` : '—'}
                            </span>
                          </div>
                        </div>
                        <div className="text-[11px] text-[#1B3E09]/70 text-center font-medium">
                          {day.mealsCount} meals logged • Verified via WhatsApp history
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-6 text-center text-xs text-[#1B3E09]/60 bg-[#F9FBF9] rounded-2xl">
              No historical logs available yet. Future days will appear here.
            </div>
          )}
        </section>
      </main>

      {/* ========================================================= */}
      {/* SIMULATE WHATSAPP MEAL MODAL                               */}
      {/* ========================================================= */}
      {mealModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 border border-[#1B3E09]/15 shadow-xl animate-fade-in">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-[#25D366] text-white flex items-center justify-center">
                  <Camera className="w-4 h-4" />
                </div>
                <h3 className="text-base font-black text-[#1B3E09]">Simulate WhatsApp Meal</h3>
              </div>
              <button
                type="button"
                onClick={() => setMealModalOpen(false)}
                className="text-xs font-bold text-[#1B3E09]/60 hover:text-[#1B3E09] p-2"
              >
                Cancel
              </button>
            </div>

            <p className="text-xs text-[#1B3E09]/70 leading-relaxed">
              Test adding a meal to your authenticated backend profile. The rings and remaining calories will update immediately.
            </p>

            <form onSubmit={handleSimulateLogMeal} className="space-y-3">
              <div className="space-y-1">
                <label className="text-[11px] font-bold uppercase tracking-wider text-[#1B3E09]/80 block">
                  Meal Name
                </label>
                <input
                  type="text"
                  placeholder="e.g. Grilled Chicken Breast Bowl"
                  value={mealName}
                  onChange={(e) => setMealName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#1B3E09]/15 text-xs text-[#1B3E09] font-medium"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-[#1B3E09]/80 block">
                    Meal Type
                  </label>
                  <select
                    value={mealType}
                    onChange={(e: any) => setMealType(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#1B3E09]/15 text-xs text-[#1B3E09] font-bold bg-[#F9FBF9]"
                  >
                    <option value="breakfast">Breakfast</option>
                    <option value="lunch">Lunch</option>
                    <option value="dinner">Dinner</option>
                    <option value="snack">Snack</option>
                  </select>
                </div>

                <div>
                  <label className="text-[11px] font-bold uppercase tracking-wider text-[#1B3E09]/80 block">
                    Logged Via
                  </label>
                  <select
                    value={mealLoggedVia}
                    onChange={(e: any) => setMealLoggedVia(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-[#1B3E09]/15 text-xs text-[#1B3E09] font-bold bg-[#F9FBF9]"
                  >
                    <option value="whatsapp_photo">WhatsApp Photo</option>
                    <option value="whatsapp_voice">WhatsApp Voice Note</option>
                    <option value="whatsapp_text">WhatsApp Text</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2">
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-[#1B3E09]/70 block">
                    Calories
                  </label>
                  <input
                    type="number"
                    placeholder="450"
                    value={mealCalories}
                    onChange={(e) => setMealCalories(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl border border-[#1B3E09]/15 text-xs font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-[#1B3E09]/70 block">
                    Protein (g)
                  </label>
                  <input
                    type="number"
                    placeholder="38"
                    value={mealProtein}
                    onChange={(e) => setMealProtein(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl border border-[#1B3E09]/15 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-[#1B3E09]/70 block">
                    Carbs (g)
                  </label>
                  <input
                    type="number"
                    placeholder="45"
                    value={mealCarbs}
                    onChange={(e) => setMealCarbs(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl border border-[#1B3E09]/15 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold uppercase tracking-wider text-[#1B3E09]/70 block">
                    Fat (g)
                  </label>
                  <input
                    type="number"
                    placeholder="12"
                    value={mealFat}
                    onChange={(e) => setMealFat(e.target.value)}
                    className="w-full px-2.5 py-2 rounded-xl border border-[#1B3E09]/15 text-xs font-mono"
                  />
                </div>
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  type="submit"
                  disabled={isLoggingMeal}
                  className="flex-1 py-3 rounded-xl bg-[#1B3E09] hover:bg-[#2A5C14] text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {isLoggingMeal ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Plus className="w-3.5 h-3.5" />
                  )}
                  <span>Log Meal & Update Rings</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PersonalDashboard;
