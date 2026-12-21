import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Phone,
  User,
  ShieldCheck,
  MessageSquare,
  Send,
  Scale,
  Sparkles,
  Lock,
  Unlock,
  Clock,
  AlertCircle,
  RefreshCw,
  CreditCard,
  Flame,
  Target,
  Activity,
  Zap,
  Check,
  Info,
} from 'lucide-react';
import { OnboardingData, ServicePlatform, Sex } from '../types';
import {
  calculateMifflinStJeorBMR,
  calculateTDEE,
  calculateBMI,
  calculateGoalCalories,
  getMinimumSafeWeightKg,
  MIN_SAFE_BMI,
} from '../utils/nutritionCalculators';
import { BrandLogo } from './BrandLogo';
import { SubscriptionCheckoutModal } from './SubscriptionCheckoutModal';
import { startAuth, verifyOtp, setStoredToken, getStoredToken, getAuthMe } from '../services/authApi';
import {
  COUNTRIES,
  findCountryByIso,
  formatAuthPhoneNumber,
  detectCountryFromInternationalPhone,
} from '../data/countries';

export type AccountAccessState = 'loading' | 'active_trial' | 'expired_locked' | 'subscribed' | 'unknown_locked';

interface UserAccountStatusResult {
  accessState: AccountAccessState;
  trialDaysRemaining: number | null;
  trialDayNumber: number | null;
  trialEndsAt: Date | null;
  status: string | null;
}

/**
 * Verifies the session and account access using the authoritative /api/auth/me response.
 * A trial is allowed only when the server supplies a valid future trialEndsAt date.
 */
async function fetchUserAccountStatus(
  token: string
): Promise<UserAccountStatusResult> {
  try {
    const authMe = await getAuthMe(token);
    if (!authMe.success || !authMe.authenticated) {
      return {
        accessState: 'unknown_locked',
        trialDaysRemaining: null,
        trialDayNumber: null,
        trialEndsAt: null,
        status: null,
      };
    }

    const userStatus = authMe.user?.status;

    // Authoritative server-side entitlement from /api/auth/me is the source of truth
    if (typeof authMe.entitlement?.allowed === 'boolean') {
      if (authMe.entitlement.allowed) {
        const isSubscribed = userStatus === 'active' || authMe.entitlement.status === 'active';
        const rawTrialEndsAt = authMe.user?.trialEndsAt;
        const trialEndsAt = rawTrialEndsAt ? new Date(rawTrialEndsAt) : null;
        let trialDaysRemaining: number | null = null;
        let trialDayNumber: number | null = null;

        if (!isSubscribed && trialEndsAt && Number.isFinite(trialEndsAt.getTime())) {
          const remainingMs = trialEndsAt.getTime() - Date.now();
          if (remainingMs > 0) {
            trialDaysRemaining = Math.ceil(remainingMs / (24 * 60 * 60 * 1000));
            trialDayNumber = Math.min(5, Math.max(1, 6 - trialDaysRemaining));
          } else {
            trialDaysRemaining = 1;
            trialDayNumber = 5;
          }
        }

        return {
          accessState: isSubscribed ? 'subscribed' : 'active_trial',
          trialDaysRemaining,
          trialDayNumber,
          trialEndsAt,
          status: userStatus || (isSubscribed ? 'active' : 'trial'),
        };
      } else {
        const rawTrialEndsAt = authMe.user?.trialEndsAt;
        const trialEndsAt = rawTrialEndsAt ? new Date(rawTrialEndsAt) : null;
        return {
          accessState: 'expired_locked',
          trialDaysRemaining: 0,
          trialDayNumber: 5,
          trialEndsAt,
          status: userStatus || 'expired',
        };
      }
    }

    // Active subscription verified by server response.
    if (userStatus === 'active') {
      return {
        accessState: 'subscribed',
        trialDaysRemaining: null,
        trialDayNumber: null,
        trialEndsAt: null,
        status: 'active',
      };
    }

    if (userStatus === 'trial') {
      const rawTrialEndsAt = authMe.user?.trialEndsAt;
      const trialEndsAt = rawTrialEndsAt ? new Date(rawTrialEndsAt) : null;
      const trialEndMs = trialEndsAt?.getTime();

      // Missing or invalid dates cannot establish trial eligibility.
      if (trialEndMs === undefined || !Number.isFinite(trialEndMs)) {
        return {
          accessState: 'unknown_locked',
          trialDaysRemaining: null,
          trialDayNumber: null,
          trialEndsAt: null,
          status: userStatus,
        };
      }

      const remainingMs = trialEndMs - Date.now();
      if (remainingMs <= 0) {
        return {
          accessState: 'expired_locked',
          trialDaysRemaining: 0,
          trialDayNumber: 5,
          trialEndsAt,
          status: userStatus,
        };
      }

      const trialDaysRemaining = Math.ceil(remainingMs / (24 * 60 * 60 * 1000));
      const trialDayNumber = Math.min(5, Math.max(1, 6 - trialDaysRemaining));
      return {
        accessState: 'active_trial',
        trialDaysRemaining,
        trialDayNumber,
        trialEndsAt,
        status: userStatus,
      };
    }

    return {
      accessState: 'unknown_locked',
      trialDaysRemaining: null,
      trialDayNumber: null,
      trialEndsAt: null,
      status: userStatus || null,
    };
  } catch (err) {
    console.error('[fetchUserAccountStatus Error]:', err);
    return {
      accessState: 'unknown_locked',
      trialDaysRemaining: null,
      trialDayNumber: null,
      trialEndsAt: null,
      status: null,
    };
  }
}

// Defined range constants
const AGE_RANGE = { min: 14, max: 100 };
const HEIGHT_CM_RANGE = { min: 100, max: 250 };
const WEIGHT_KG_RANGE = { min: 35, max: 300 };

interface OnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onJumpToDemo?: () => void;
  initialData?: Partial<OnboardingData> | null;
  onOpenDashboardWithToken?: (token: string) => void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  isOpen,
  onClose,
  initialData,
  onOpenDashboardWithToken,
}) => {
  // Step 1 to 8 state
  const [step, setStep] = useState<number>(1);
  const [unitSystem, setUnitSystem] = useState<'metric' | 'imperial'>('metric');

  // Step 1: Personal Details
  const [age, setAge] = useState<number>(28);
  const [heightCm, setHeightCm] = useState<number>(178);
  const [weightKg, setWeightKg] = useState<number>(78);
  const [sex, setSex] = useState<Sex>('male');
  const [showMifflinExplanation, setShowMifflinExplanation] = useState<boolean>(false);

  // Imperial unit state
  const [heightFeet, setHeightFeet] = useState<number>(5);
  const [heightInches, setHeightInches] = useState<number>(10);
  const [weightLbs, setWeightLbs] = useState<number>(172);

  // Step 2: Goal (Only one can be selected)
  // 'weight_loss' | 'muscle_gain' | 'maintenance'
  const [goal, setGoal] = useState<'weight_loss' | 'muscle_gain' | 'maintenance'>('weight_loss');
  const [targetWeightKg, setTargetWeightKg] = useState<number>(72);
  const [progressRateKgPerWeek, setProgressRateKgPerWeek] = useState<number>(0.5);

  // Step 3: Activity Level (Defined options only)
  // 'low' | 'light' | 'moderate' | 'high' | 'very_high'
  const [activityLevel, setActivityLevel] = useState<'low' | 'light' | 'moderate' | 'high' | 'very_high'>('moderate');

  // Step 4: Service Platform (Telegram vs WhatsApp)
  const [servicePlatform, setServicePlatform] = useState<ServicePlatform>('telegram');

  // Step 5: Name + Contact
  const [name, setName] = useState<string>('');
  const [phoneCountryIso, setPhoneCountryIso] = useState<string>('US');
  const [phoneCountryCode, setPhoneCountryCode] = useState<string>('+1');
  const [phoneNumber, setPhoneNumber] = useState<string>('');
  const [submittedPhone, setSubmittedPhone] = useState<string>('');
  const [submittedCountry, setSubmittedCountry] = useState<string>('US');

  // Step 6: Authentication states
  const [otpCode, setOtpCode] = useState<string>('');
  const [isStartingAuth, setIsStartingAuth] = useState<boolean>(false);
  const [telegramDeepLinkUrl, setTelegramDeepLinkUrl] = useState<string>('');
  const [isVerifyingOtp, setIsVerifyingOtp] = useState<boolean>(false);
  const [otpError, setOtpError] = useState<string>('');
  const [authSuccess, setAuthSuccess] = useState<boolean>(false);

  // Step 7: Account Creation Pipeline Animation
  const [creationStep, setCreationStep] = useState<number>(0);
  // 0 = starting, 1 = create user, 2 = create profile, 3 = create platform connection, 4 = start 5-day trial, 5 = done

  // Step 8: Real Server Account Access & Trial State
  const [accountAccessState, setAccountAccessState] = useState<AccountAccessState>('loading');
  const [realTrialDaysRemaining, setRealTrialDaysRemaining] = useState<number | null>(null);
  const [realTrialDayNumber, setRealTrialDayNumber] = useState<number | null>(null);
  const [realTrialEndsAt, setRealTrialEndsAt] = useState<Date | null>(null);

  // Generated user token for session/dashboard
  const [userToken, setUserToken] = useState<string>('');
  const [isExistingAccount, setIsExistingAccount] = useState<boolean>(false);
  const [authoritativeRegisteredName, setAuthoritativeRegisteredName] = useState<string>('');
  const [checkoutModalOpen, setCheckoutModalOpen] = useState<boolean>(false);

  // Subscription Plan Selection: 'monthly' ($5/mo) vs 'yearly' ($54/yr)
  const [subscriptionPlan, setSubscriptionPlan] = useState<'monthly' | 'yearly'>('monthly');

  // Dedicated input refs for instant typing & accessibility
  const ageInputRef = useRef<HTMLInputElement>(null);
  const heightInputRef = useRef<HTMLInputElement>(null);
  const weightInputRef = useRef<HTMLInputElement>(null);
  const targetWeightInputRef = useRef<HTMLInputElement>(null);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const phoneInputRef = useRef<HTMLInputElement>(null);
  const otpInputRef = useRef<HTMLInputElement>(null);

  // Prepopulate or sync initial data
  const prevIsOpenRef = useRef(false);
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      if (!prevIsOpenRef.current) {
        setStep(1);
        setShowMifflinExplanation(false);
        setOtpCode('');
        setOtpError('');
        setAuthSuccess(false);
        setCreationStep(0);
        setAccountAccessState('loading');
        setRealTrialDaysRemaining(null);
        setRealTrialDayNumber(null);
        setRealTrialEndsAt(null);

        if (initialData && typeof initialData === 'object') {
          if (initialData.age && initialData.age >= AGE_RANGE.min && initialData.age <= AGE_RANGE.max) {
            setAge(initialData.age);
          }
          if (initialData.heightCm && initialData.heightCm >= HEIGHT_CM_RANGE.min && initialData.heightCm <= HEIGHT_CM_RANGE.max) {
            setHeightCm(initialData.heightCm);
            const totalInches = Math.round(initialData.heightCm / 2.54);
            setHeightFeet(Math.floor(totalInches / 12));
            setHeightInches(totalInches % 12);
          }
          if (initialData.weightKg && initialData.weightKg >= WEIGHT_KG_RANGE.min && initialData.weightKg <= WEIGHT_KG_RANGE.max) {
            setWeightKg(initialData.weightKg);
            setWeightLbs(Math.round(initialData.weightKg * 2.20462));
          }
          if (initialData.name) {
            setName(initialData.name);
          }
          if (initialData.phoneNumber) {
            setPhoneNumber(initialData.phoneNumber);
            if (initialData.phoneNumber.startsWith('+')) {
              const detected = detectCountryFromInternationalPhone(initialData.phoneNumber);
              if (detected) {
                setPhoneCountryIso(detected.country.iso);
                setPhoneCountryCode(detected.country.dialCode);
              }
            }
          }
          if (initialData.phoneCountryCode) {
            setPhoneCountryCode(initialData.phoneCountryCode);
            const found = COUNTRIES.find((c) => c.dialCode === initialData.phoneCountryCode);
            if (found) setPhoneCountryIso(found.iso);
          }
          if (initialData.subscriptionPlan === 'yearly' || initialData.subscriptionPlan === 'monthly') {
            setSubscriptionPlan(initialData.subscriptionPlan);
          }
        }
      }
    } else {
      document.body.style.overflow = '';
    }
    prevIsOpenRef.current = isOpen;
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen, initialData]);

  // Dynamic Validation for Target Weight:
  // Weight loss → targetWeight < currentWeight (strictly bounded to max = currentWeight - 1)
  // Muscle gain → targetWeight > currentWeight (strictly bounded to min = currentWeight + 1)
  useEffect(() => {
    if (goal === 'weight_loss') {
      const maxAllowed = weightKg - 1;
      const minSafe = Math.max(35, Math.round(getMinimumSafeWeightKg(heightCm)));
      setTargetWeightKg((prev) => {
        if (prev >= weightKg) return Math.max(minSafe, weightKg - 4);
        if (prev < minSafe) return minSafe;
        return prev;
      });
    } else if (goal === 'muscle_gain') {
      const minAllowed = weightKg + 1;
      const maxAllowed = weightKg + 35;
      setTargetWeightKg((prev) => {
        if (prev <= weightKg) return Math.min(maxAllowed, weightKg + 4);
        if (prev > maxAllowed) return maxAllowed;
        return prev;
      });
    }
  }, [goal, weightKg, heightCm]);

  // Sync metric & imperial values
  const handleUnitSystemChange = (system: 'metric' | 'imperial') => {
    setUnitSystem(system);
    if (system === 'metric') {
      const totalInches = heightFeet * 12 + heightInches;
      const calculatedCm = Math.round(totalInches * 2.54);
      setHeightCm(Math.max(HEIGHT_CM_RANGE.min, Math.min(HEIGHT_CM_RANGE.max, calculatedCm)));
      const calculatedKg = Math.round(weightLbs / 2.20462);
      setWeightKg(Math.max(WEIGHT_KG_RANGE.min, Math.min(WEIGHT_KG_RANGE.max, calculatedKg)));
    } else {
      const totalInches = Math.round(heightCm / 2.54);
      setHeightFeet(Math.floor(totalInches / 12));
      setHeightInches(totalInches % 12);
      setWeightLbs(Math.round(weightKg * 2.20462));
    }
  };

  // Safe input helpers that block non-numeric characters on keydown
  const handleNumericKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (
      ['Backspace', 'Delete', 'Tab', 'Escape', 'Enter', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(
        e.key
      )
    ) {
      return;
    }
    // Block any non-digit
    if (!/^[0-9]$/.test(e.key)) {
      e.preventDefault();
    }
  };

  // Target weight dynamic boundaries
  const minSafeTargetKg = Math.max(35, Math.round(getMinimumSafeWeightKg(heightCm)));
  const maxWeightLossTargetKg = Math.max(minSafeTargetKg, weightKg - 1);
  const minMuscleGainTargetKg = weightKg + 1;
  const maxMuscleGainTargetKg = weightKg + 30;

  // Validation Checks for progressive single-data-item steps
  const isSexValid = Boolean(sex);
  const isAgeValid = age >= AGE_RANGE.min && age <= AGE_RANGE.max;
  const isHeightValid = heightCm >= HEIGHT_CM_RANGE.min && heightCm <= HEIGHT_CM_RANGE.max;
  const isWeightValid = weightKg >= WEIGHT_KG_RANGE.min && weightKg <= WEIGHT_KG_RANGE.max;

  const isTargetWeightValid =
    goal === 'maintenance'
      ? true
      : goal === 'weight_loss'
      ? targetWeightKg < weightKg && targetWeightKg >= minSafeTargetKg
      : targetWeightKg > weightKg && targetWeightKg <= maxMuscleGainTargetKg;

  const isStep5Valid = isTargetWeightValid && (goal === 'maintenance' || progressRateKgPerWeek > 0);
  const isStep6Valid = Boolean(activityLevel);
  const isStep7Valid = Boolean(servicePlatform);

  const formattedPhone = formatAuthPhoneNumber(phoneNumber, phoneCountryIso);
  const isNameValid = name.trim().length >= 2;
  const isPhoneValid = formattedPhone.isValid;

  const isCurrentStepValid =
    step === 1 ? isSexValid :
    step === 2 ? isAgeValid :
    step === 3 ? isHeightValid :
    step === 4 ? isWeightValid :
    step === 5 ? isStep5Valid :
    step === 6 ? isStep6Valid :
    step === 7 ? isStep7Valid :
    step === 8 ? isNameValid :
    step === 9 ? isPhoneValid : true;

  // Real Calculated Nutritional Profile
  const bmr = calculateMifflinStJeorBMR(sex, weightKg, heightCm, age);
  const tdee = calculateTDEE(bmr, activityLevel);
  const bmi = calculateBMI(weightKg, heightCm);

  // Calculate customized daily calories based on goal and pace
  const targetCalories =
    goal === 'maintenance'
      ? tdee
      : goal === 'weight_loss'
      ? Math.max(1200, Math.round(tdee - progressRateKgPerWeek * 1100))
      : Math.round(tdee + progressRateKgPerWeek * 750);

  // Protein, Carbs, Fats calculation
  const targetProteinGrams = Math.round(weightKg * (goal === 'muscle_gain' ? 2.2 : 2.0));
  const targetFatsGrams = Math.round((targetCalories * 0.25) / 9);
  const targetCarbsGrams = Math.max(
    50,
    Math.round((targetCalories - targetProteinGrams * 4 - targetFatsGrams * 9) / 4)
  );

  // Step 6: Authentication handling with real backend verification
  const handleVerifyOtp = async (codeToVerify?: string) => {
    const code = (codeToVerify ?? otpCode).trim();
    if (code.length !== 4) {
      setOtpError('Please enter the 4-digit verification code.');
      return;
    }
    if (isVerifyingOtp) return;

    const phoneToVerify = submittedPhone || formatAuthPhoneNumber(phoneNumber, phoneCountryIso).fullPhone;
    const countryToVerify = submittedCountry || phoneCountryIso;

    setIsVerifyingOtp(true);
    setOtpError('');

    try {
      const data = await verifyOtp({
        phone: phoneToVerify,
        code,
        country: countryToVerify,
        profile: {
          name: name.trim(),
          phone: phoneToVerify,
          phoneNumber: phoneToVerify,
          country: countryToVerify,
          age,
          heightCm,
          weightKg,
          sex,
          goal,
          targetWeightKg,
          activityLevel,
          // Exact field names expected across backend endpoints and nutrition calculators
          dailyGoal: targetCalories,
          targetDailyCalories: targetCalories,
          targetCalories,
          targetProtein: targetProteinGrams,
          targetProteinGrams,
          targetCarbs: targetCarbsGrams,
          targetCarbsGrams,
          targetFat: targetFatsGrams,
          targetFatsGrams,
          progressRateKgPerWeek,
          weightLossPace: `${progressRateKgPerWeek} kg/week`,
          goalPace: `${progressRateKgPerWeek} kg/week`,
          subscriptionPlan,
        },
      });

      const token = data.token || data.sessionToken;
      if (!token) {
        throw new Error('Verification succeeded on backend but no session token was provided.');
      }

      const verifiedAuthoritativeName = data.user?.name || authoritativeRegisteredName || name.trim() || 'Member';
      setAuthoritativeRegisteredName(verifiedAuthoritativeName);
      if (data.isExistingUser) {
        setIsExistingAccount(true);
      }

      setStoredToken(token);
      setUserToken(token);
      try {
        localStorage.setItem('fitbymacro_user_subscription_plan', subscriptionPlan);
      } catch {
        // storage fallback
      }
      setAuthSuccess(true);

      // Account verified and confirmed by real backend
      setStep(11);
      setCreationStep(5);

      // Retrieve authoritative account status & trial dates from real server data
      try {
        const accountData = await fetchUserAccountStatus(token);
        setAccountAccessState(accountData.accessState);
        setRealTrialDaysRemaining(accountData.trialDaysRemaining);
        setRealTrialDayNumber(accountData.trialDayNumber);
        setRealTrialEndsAt(accountData.trialEndsAt);
      } catch (statusErr) {
        console.error('Failed to verify account status with server:', statusErr);
        // Never grant access if status cannot be authoritatively determined
        setAccountAccessState('unknown_locked');
      }

      setTimeout(() => {
        setStep(12);
      }, 700);
    } catch (err: any) {
      setOtpError(err.message || 'Invalid or expired 4-digit code. Please check your messages and try again.');
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  // Real Telegram/WhatsApp challenge flow: POST /api/auth/start and open backend deepLinkUrl
  const handleStartPlatformAuth = async () => {
    if (isStartingAuth) return;
    const formatted = formatAuthPhoneNumber(phoneNumber, phoneCountryIso);
    if (!formatted.isValid) {
      setOtpError('Please enter a valid phone number');
      return;
    }

    const fullNumber = formatted.fullPhone;
    const countryToUse = formatted.countryIso;

    setSubmittedPhone(fullNumber);
    setSubmittedCountry(countryToUse);
    setIsStartingAuth(true);
    setOtpError('');

    try {
      const channel = servicePlatform === 'whatsapp' ? 'whatsapp' : 'telegram';
      const data = await startAuth({
        name: name.trim(),
        phone: fullNumber,
        channel,
        country: countryToUse,
      });

      if (data.isExistingUser) {
        setIsExistingAccount(true);
        if (data.registeredName) {
          setAuthoritativeRegisteredName(data.registeredName);
        }
      } else {
        setIsExistingAccount(false);
      }

      const linkToOpen = data.deepLinkUrl || (channel === 'whatsapp' ? data.whatsapp_link : data.telegram_link);
      if (!linkToOpen && channel === 'telegram') {
        throw new Error('Backend did not return a valid Telegram challenge link. Please try again.');
      }

      if (linkToOpen) {
        setTelegramDeepLinkUrl(linkToOpen);
        window.open(linkToOpen, '_blank');
      }
    } catch (err: any) {
      setOtpError(err.message || 'Failed to connect to authentication bot. Please try again.');
    } finally {
      setIsStartingAuth(false);
    }
  };

  // Re-open bot or open bot chat directly
  const openPlatformBot = () => {
    if (servicePlatform === 'whatsapp') {
      if (telegramDeepLinkUrl && telegramDeepLinkUrl.includes('wa.me')) {
        window.open(telegramDeepLinkUrl, '_blank');
      } else {
        const text = encodeURIComponent(`Hey, my name is ${name.trim() || 'Member'}. Let's begin my Fit & Nutrition journey!`);
        window.open(`https://wa.me/15550199?text=${text}`, '_blank');
      }
    } else {
      if (telegramDeepLinkUrl && !telegramDeepLinkUrl.includes('wa.me')) {
        window.open(telegramDeepLinkUrl, '_blank');
      } else {
        window.open('https://t.me/fitbymacro_bot', '_blank');
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-black/60 backdrop-blur-sm overflow-y-auto"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white border border-[#1B3E09]/10 rounded-2xl sm:rounded-3xl w-full max-w-xl shadow-2xl overflow-hidden flex flex-col max-h-[92dvh] sm:max-h-[90vh] transition-all">
        {/* ========================================================= */}
        {/* TOP BAR: BRAND LOGO + PROGRESS INDICATOR + CLOSE BUTTON   */}
        {/* ========================================================= */}
        <div className="px-4 sm:px-6 py-3 sm:py-3.5 border-b border-[#1B3E09]/[0.08] flex items-center justify-between gap-3 bg-white shrink-0">
          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
            <BrandLogo size="xs" className="shrink-0 flex items-center" />
            <span
              className={`inline-flex items-center justify-center font-bold px-2.5 py-0.5 sm:py-1 rounded-full text-[10px] sm:text-[11px] tracking-tight leading-normal shrink-0 whitespace-nowrap border ${
                accountAccessState === 'expired_locked' || accountAccessState === 'unknown_locked'
                  ? 'bg-amber-100 text-amber-950 border-amber-300'
                  : 'bg-[#EBF3EC] text-[#1B3E09] border-[#1B3E09]/10'
              }`}
            >
              {step <= 9
                ? `Step ${step} of 9`
                : step === 10
                ? 'Authentication'
                : step === 11
                ? 'Creating Account'
                : accountAccessState === 'subscribed'
                ? 'Active Member'
                : accountAccessState === 'expired_locked' || accountAccessState === 'unknown_locked'
                ? 'Subscription Required'
                : realTrialDaysRemaining !== null
                ? `${realTrialDaysRemaining} Days Left`
                : 'Account Verified'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {step < 11 && (
              <button
                type="button"
                onClick={onClose}
                className="w-9 h-9 min-w-[36px] min-h-[36px] rounded-xl text-[#1B3E09]/60 hover:text-[#1B3E09] hover:bg-[#1B3E09]/5 flex items-center justify-center cursor-pointer transition-all active:scale-95"
                title="Close"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Visual Progress Bar (Steps 1-12) */}
        <div className="w-full bg-[#EBF3EC]/60 h-1.5 shrink-0">
          <div
            className="bg-[#1B3E09] h-full transition-all duration-500 ease-out"
            style={{ width: `${(Math.min(step, 12) / 12) * 100}%` }}
          />
        </div>

        {/* ========================================================= */}
        {/* SCROLLABLE STEP BODY                                      */}
        {/* ========================================================= */}
        <div className="p-4 sm:p-6 overflow-y-auto flex-1 space-y-5 text-[#1B3E09]">
          {/* ========================================================= */}
          {/* STEP 1: PERSONAL DETAILS (BIOLOGICAL PROFILE)              */}
          {/* ========================================================= */}
          {step === 1 && (
            <div className="space-y-4 animate-fade-in">
              <div>
                <h2 className="text-xl sm:text-2xl font-black tracking-tight text-[#1B3E09]">
                  Biological Profile
                </h2>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mt-1 text-xs sm:text-sm text-[#1B3E09]/75">
                  <span>Used to estimate your daily energy needs.</span>
                  <button
                    type="button"
                    onClick={() => setShowMifflinExplanation((prev) => !prev)}
                    className="inline-flex items-center gap-1 text-[#1B3E09] font-bold underline decoration-[#1B3E09]/30 hover:decoration-[#1B3E09] hover:text-[#2A5C14] cursor-pointer text-xs transition-colors"
                  >
                    <span>How it works</span>
                    <Info className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Expandable Explanation for Mifflin-St Jeor formula */}
              {showMifflinExplanation && (
                <div className="bg-[#EBF3EC] border border-[#1B3E09]/15 rounded-2xl p-3.5 text-xs text-[#1B3E09] space-y-1 animate-fade-in">
                  <div className="font-bold flex items-center gap-1.5">
                    <Info className="w-4 h-4 text-[#1B3E09] shrink-0" />
                    <span>Mifflin-St Jeor Formula</span>
                  </div>
                  <p className="text-[#1B3E09]/80 leading-relaxed text-[11px] sm:text-xs">
                    Biological sex accounts for natural variations in baseline lean mass. Fit by Macro applies this clinically validated formula to establish your accurate Basal Metabolic Rate (BMR) before customizing calories and macros.
                  </p>
                </div>
              )}

              {/* Sex selection with unambiguous functional states & radio check indicators */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  role="radio"
                  aria-checked={sex === 'male'}
                  onClick={() => setSex('male')}
                  className={`min-h-[64px] p-4 rounded-2xl border-2 transition-all cursor-pointer flex items-center justify-between text-left ${
                    sex === 'male'
                      ? 'bg-[#1B3E09] text-white border-[#1B3E09] shadow-sm ring-2 ring-[#1B3E09]/20'
                      : 'bg-[#F9FBF9] text-[#1B3E09] border-[#1B3E09]/10 hover:border-[#1B3E09]/30 hover:bg-[#EBF3EC]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0 ${
                        sex === 'male' ? 'bg-white/15' : 'bg-[#EBF3EC]'
                      }`}
                    >
                      👨
                    </div>
                    <div>
                      <div className="font-black text-sm sm:text-base leading-tight">Male</div>
                      <div className={`text-[11px] mt-0.5 ${sex === 'male' ? 'text-white/80' : 'text-[#1B3E09]/60'}`}>
                        Metabolic baseline
                      </div>
                    </div>
                  </div>

                  <div
                    className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                      sex === 'male' ? 'border-white bg-white text-[#1B3E09]' : 'border-[#1B3E09]/30 bg-white'
                    }`}
                  >
                    {sex === 'male' && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </div>
                </button>

                <button
                  type="button"
                  role="radio"
                  aria-checked={sex === 'female'}
                  onClick={() => setSex('female')}
                  className={`min-h-[64px] p-4 rounded-2xl border-2 transition-all cursor-pointer flex items-center justify-between text-left ${
                    sex === 'female'
                      ? 'bg-[#1B3E09] text-white border-[#1B3E09] shadow-sm ring-2 ring-[#1B3E09]/20'
                      : 'bg-[#F9FBF9] text-[#1B3E09] border-[#1B3E09]/10 hover:border-[#1B3E09]/30 hover:bg-[#EBF3EC]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0 ${
                        sex === 'female' ? 'bg-white/15' : 'bg-[#EBF3EC]'
                      }`}
                    >
                      👩
                    </div>
                    <div>
                      <div className="font-black text-sm sm:text-base leading-tight">Female</div>
                      <div className={`text-[11px] mt-0.5 ${sex === 'female' ? 'text-white/80' : 'text-[#1B3E09]/60'}`}>
                        Metabolic baseline
                      </div>
                    </div>
                  </div>

                  <div
                    className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                      sex === 'female' ? 'border-white bg-white text-[#1B3E09]' : 'border-[#1B3E09]/30 bg-white'
                    }`}
                  >
                    {sex === 'female' && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </div>
                </button>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* STEP 2: AGE                                               */}
          {/* ========================================================= */}
          {step === 2 && (
            <div className="space-y-5 animate-fade-in">
              <div>
                <h2 className="text-xl sm:text-2xl font-black tracking-tight text-[#1B3E09]">
                  How old are you?
                </h2>
                <p className="text-xs sm:text-sm text-[#1B3E09]/70 mt-0.5">
                  Age determines baseline metabolic burn and muscle protein synthesis rate.
                </p>
              </div>

              {/* Age Input (Numeric only, bounded 14-100) */}
              <div className="bg-[#F9FBF9] border border-[#1B3E09]/[0.08] rounded-2xl p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <label htmlFor="input-age" className="text-xs font-bold uppercase tracking-wider text-[#1B3E09]/80">
                    Age (Years)
                  </label>
                  <span className="text-[11px] font-semibold text-[#1B3E09]/60">
                    Range: 14 – 100
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setAge((a) => Math.max(AGE_RANGE.min, a - 1))}
                    disabled={age <= AGE_RANGE.min}
                    className="w-10 h-10 min-w-[40px] rounded-xl border border-[#1B3E09]/15 bg-white text-[#1B3E09] hover:bg-[#EBF3EC] disabled:opacity-30 flex items-center justify-center font-bold text-lg cursor-pointer"
                    aria-label="Decrease age"
                  >
                    –
                  </button>
                  <input
                    id="input-age"
                    ref={ageInputRef}
                    type="number"
                    inputMode="numeric"
                    min={AGE_RANGE.min}
                    max={AGE_RANGE.max}
                    value={age || ''}
                    onKeyDown={handleNumericKeyDown}
                    onChange={(e) => {
                      const val = parseInt(e.target.value, 10);
                      if (isNaN(val)) {
                        setAge(0);
                      } else {
                        // Clamp to maximum 100
                        setAge(Math.min(AGE_RANGE.max, val));
                      }
                    }}
                    className="flex-1 py-2 px-3 rounded-xl border border-[#1B3E09]/15 bg-white font-mono text-center font-black text-lg text-[#1B3E09] focus:outline-hidden focus:border-[#1B3E09]"
                  />
                  <button
                    type="button"
                    onClick={() => setAge((a) => Math.min(AGE_RANGE.max, a + 1))}
                    disabled={age >= AGE_RANGE.max}
                    className="w-10 h-10 min-w-[40px] rounded-xl border border-[#1B3E09]/15 bg-white text-[#1B3E09] hover:bg-[#EBF3EC] disabled:opacity-30 flex items-center justify-center font-bold text-lg cursor-pointer"
                    aria-label="Increase age"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* STEP 3: HEIGHT                                            */}
          {/* ========================================================= */}
          {step === 3 && (
            <div className="space-y-5 animate-fade-in">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-xl sm:text-2xl font-black tracking-tight text-[#1B3E09]">
                    What is your height?
                  </h2>
                  <p className="text-xs sm:text-sm text-[#1B3E09]/70 mt-0.5">
                    Essential for calculating lean body mass and calorie maintenance.
                  </p>
                </div>

                {/* Metric / Imperial toggle */}
                <div className="inline-flex p-0.5 bg-[#F4F7F4] rounded-xl border border-[#1B3E09]/[0.08] text-xs font-bold shrink-0">
                  <button
                    type="button"
                    onClick={() => handleUnitSystemChange('metric')}
                    className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                      unitSystem === 'metric' ? 'bg-[#1B3E09] text-white shadow-2xs' : 'text-[#1B3E09]/60'
                    }`}
                  >
                    cm
                  </button>
                  <button
                    type="button"
                    onClick={() => handleUnitSystemChange('imperial')}
                    className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                      unitSystem === 'imperial' ? 'bg-[#1B3E09] text-white shadow-2xs' : 'text-[#1B3E09]/60'
                    }`}
                  >
                    ft / in
                  </button>
                </div>
              </div>

              {/* Height Input (Numeric only, bounded 100-250 cm / 3'4" - 8'2") */}
              <div className="bg-[#F9FBF9] border border-[#1B3E09]/[0.08] rounded-2xl p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <label htmlFor="input-height" className="text-xs font-bold uppercase tracking-wider text-[#1B3E09]/80">
                    Height {unitSystem === 'metric' ? '(cm)' : '(ft / in)'}
                  </label>
                  <span className="text-[11px] font-semibold text-[#1B3E09]/60">
                    {unitSystem === 'metric' ? 'Range: 100 – 250 cm' : 'Range: 3 ft 4 in – 8 ft 2 in'}
                  </span>
                </div>

                {unitSystem === 'metric' ? (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setHeightCm((h) => Math.max(HEIGHT_CM_RANGE.min, h - 1))}
                      disabled={heightCm <= HEIGHT_CM_RANGE.min}
                      className="w-10 h-10 min-w-[40px] rounded-xl border border-[#1B3E09]/15 bg-white text-[#1B3E09] hover:bg-[#EBF3EC] disabled:opacity-30 flex items-center justify-center font-bold text-lg cursor-pointer"
                      aria-label="Decrease height"
                    >
                      –
                    </button>
                    <input
                      id="input-height"
                      ref={heightInputRef}
                      type="number"
                      inputMode="numeric"
                      min={HEIGHT_CM_RANGE.min}
                      max={HEIGHT_CM_RANGE.max}
                      value={heightCm || ''}
                      onKeyDown={handleNumericKeyDown}
                      onChange={(e) => {
                        const val = parseInt(e.target.value, 10);
                        if (isNaN(val)) {
                          setHeightCm(0);
                        } else {
                          setHeightCm(Math.min(HEIGHT_CM_RANGE.max, val));
                        }
                      }}
                      className="flex-1 py-2 px-3 rounded-xl border border-[#1B3E09]/15 bg-white font-mono text-center font-black text-lg text-[#1B3E09] focus:outline-hidden focus:border-[#1B3E09]"
                    />
                    <button
                      type="button"
                      onClick={() => setHeightCm((h) => Math.min(HEIGHT_CM_RANGE.max, h + 1))}
                      disabled={heightCm >= HEIGHT_CM_RANGE.max}
                      className="w-10 h-10 min-w-[40px] rounded-xl border border-[#1B3E09]/15 bg-white text-[#1B3E09] hover:bg-[#EBF3EC] disabled:opacity-30 flex items-center justify-center font-bold text-lg cursor-pointer"
                      aria-label="Increase height"
                    >
                      +
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-[#1B3E09]/70 shrink-0">Feet</span>
                      <input
                        type="number"
                        inputMode="numeric"
                        min={3}
                        max={8}
                        value={heightFeet || ''}
                        onKeyDown={handleNumericKeyDown}
                        onChange={(e) => {
                          const val = parseInt(e.target.value, 10) || 0;
                          setHeightFeet(Math.max(3, Math.min(8, val)));
                          const totalInches = Math.max(3, Math.min(8, val)) * 12 + heightInches;
                          setHeightCm(Math.round(totalInches * 2.54));
                        }}
                        className="w-full py-2 px-3 rounded-xl border border-[#1B3E09]/15 bg-white font-mono text-center font-bold text-base text-[#1B3E09]"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-[#1B3E09]/70 shrink-0">Inches</span>
                      <input
                        type="number"
                        inputMode="numeric"
                        min={0}
                        max={11}
                        value={heightInches || ''}
                        onKeyDown={handleNumericKeyDown}
                        onChange={(e) => {
                          const val = parseInt(e.target.value, 10) || 0;
                          const clampedInches = Math.max(0, Math.min(11, val));
                          setHeightInches(clampedInches);
                          const totalInches = heightFeet * 12 + clampedInches;
                          setHeightCm(Math.round(totalInches * 2.54));
                        }}
                        className="w-full py-2 px-3 rounded-xl border border-[#1B3E09]/15 bg-white font-mono text-center font-bold text-base text-[#1B3E09]"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* STEP 4: CURRENT WEIGHT                                    */}
          {/* ========================================================= */}
          {step === 4 && (
            <div className="space-y-5 animate-fade-in">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-xl sm:text-2xl font-black tracking-tight text-[#1B3E09]">
                    What is your current weight?
                  </h2>
                  <p className="text-xs sm:text-sm text-[#1B3E09]/70 mt-0.5">
                    Used to calculate your Basal Metabolic Rate (BMR) and daily energy expenditure.
                  </p>
                </div>

                {/* Metric / Imperial toggle */}
                <div className="inline-flex p-0.5 bg-[#F4F7F4] rounded-xl border border-[#1B3E09]/[0.08] text-xs font-bold shrink-0">
                  <button
                    type="button"
                    onClick={() => handleUnitSystemChange('metric')}
                    className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                      unitSystem === 'metric' ? 'bg-[#1B3E09] text-white shadow-2xs' : 'text-[#1B3E09]/60'
                    }`}
                  >
                    kg
                  </button>
                  <button
                    type="button"
                    onClick={() => handleUnitSystemChange('imperial')}
                    className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                      unitSystem === 'imperial' ? 'bg-[#1B3E09] text-white shadow-2xs' : 'text-[#1B3E09]/60'
                    }`}
                  >
                    lbs
                  </button>
                </div>
              </div>

              {/* Current Weight Input (Numeric only, bounded 35-300 kg / 77-660 lbs) */}
              <div className="bg-[#F9FBF9] border border-[#1B3E09]/[0.08] rounded-2xl p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <label htmlFor="input-weight" className="text-xs font-bold uppercase tracking-wider text-[#1B3E09]/80">
                    Current Weight {unitSystem === 'metric' ? '(kg)' : '(lbs)'}
                  </label>
                  <span className="text-[11px] font-semibold text-[#1B3E09]/60">
                    {unitSystem === 'metric' ? 'Range: 35 – 300 kg' : 'Range: 77 – 660 lbs'}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (unitSystem === 'metric') {
                        setWeightKg((w) => Math.max(WEIGHT_KG_RANGE.min, w - 1));
                        setWeightLbs(Math.round((weightKg - 1) * 2.20462));
                      } else {
                        setWeightLbs((w) => Math.max(77, w - 1));
                        setWeightKg(Math.round((weightLbs - 1) / 2.20462));
                      }
                    }}
                    disabled={unitSystem === 'metric' ? weightKg <= WEIGHT_KG_RANGE.min : weightLbs <= 77}
                    className="w-10 h-10 min-w-[40px] rounded-xl border border-[#1B3E09]/15 bg-white text-[#1B3E09] hover:bg-[#EBF3EC] disabled:opacity-30 flex items-center justify-center font-bold text-lg cursor-pointer"
                    aria-label="Decrease weight"
                  >
                    –
                  </button>
                  <input
                    id="input-weight"
                    ref={weightInputRef}
                    type="number"
                    inputMode="numeric"
                    min={unitSystem === 'metric' ? WEIGHT_KG_RANGE.min : 77}
                    max={unitSystem === 'metric' ? WEIGHT_KG_RANGE.max : 660}
                    value={unitSystem === 'metric' ? weightKg || '' : weightLbs || ''}
                    onKeyDown={handleNumericKeyDown}
                    onChange={(e) => {
                      const val = parseInt(e.target.value, 10);
                      if (isNaN(val)) {
                        if (unitSystem === 'metric') setWeightKg(0);
                        else setWeightLbs(0);
                      } else {
                        if (unitSystem === 'metric') {
                          const clamped = Math.min(WEIGHT_KG_RANGE.max, val);
                          setWeightKg(clamped);
                          setWeightLbs(Math.round(clamped * 2.20462));
                        } else {
                          const clamped = Math.min(660, val);
                          setWeightLbs(clamped);
                          setWeightKg(Math.round(clamped / 2.20462));
                        }
                      }
                    }}
                    className="flex-1 py-2 px-3 rounded-xl border border-[#1B3E09]/15 bg-white font-mono text-center font-black text-lg text-[#1B3E09] focus:outline-hidden focus:border-[#1B3E09]"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (unitSystem === 'metric') {
                        setWeightKg((w) => Math.min(WEIGHT_KG_RANGE.max, w + 1));
                        setWeightLbs(Math.round((weightKg + 1) * 2.20462));
                      } else {
                        setWeightLbs((w) => Math.min(660, w + 1));
                        setWeightKg(Math.round((weightLbs + 1) / 2.20462));
                      }
                    }}
                    disabled={unitSystem === 'metric' ? weightKg >= WEIGHT_KG_RANGE.max : weightLbs >= 660}
                    className="w-10 h-10 min-w-[40px] rounded-xl border border-[#1B3E09]/15 bg-white text-[#1B3E09] hover:bg-[#EBF3EC] disabled:opacity-30 flex items-center justify-center font-bold text-lg cursor-pointer"
                    aria-label="Increase weight"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Real-time calculated BMI indicator */}
              <div className="bg-[#EBF3EC] rounded-2xl p-3 flex items-center justify-between text-xs font-bold text-[#1B3E09]">
                <div className="flex items-center gap-2">
                  <Scale className="w-4 h-4 text-[#1B3E09]" />
                  <span>Calculated Body Mass Index (BMI):</span>
                </div>
                <span className="font-mono font-black text-sm bg-white px-2.5 py-0.5 rounded-lg border border-[#1B3E09]/10">
                  {bmi > 0 ? bmi : '—'}
                </span>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* STEP 5: GOAL (Weight loss, Muscle gain, Maintenance)       */}
          {/* ========================================================= */}
          {step === 5 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-xl sm:text-2xl font-black tracking-tight text-[#1B3E09]">
                  Primary Goal
                </h2>
                <p className="text-xs sm:text-sm text-[#1B3E09]/70 mt-0.5">
                  Choose one goal. The system dynamically validates your target weight and weekly pace.
                </p>
              </div>

              {/* Goal Select (Only ONE selectable) */}
              <div className="space-y-2.5">
                {[
                  {
                    id: 'weight_loss' as const,
                    title: 'Weight Loss',
                    desc: 'Burn body fat while preserving lean muscle mass.',
                    icon: Flame,
                  },
                  {
                    id: 'muscle_gain' as const,
                    title: 'Muscle Gain',
                    desc: 'Build lean muscle hypertrophy with structured surplus.',
                    icon: Zap,
                  },
                  {
                    id: 'maintenance' as const,
                    title: 'Maintenance / Balance',
                    desc: 'Maintain current body weight and optimize metabolic energy.',
                    icon: Activity,
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  const isSelected = goal === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setGoal(item.id)}
                      className={`w-full text-left p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                        isSelected
                          ? 'bg-[#1B3E09] text-white border-[#1B3E09] shadow-sm'
                          : 'bg-[#F9FBF9] text-[#1B3E09] border-[#1B3E09]/[0.08] hover:bg-[#EBF3EC]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                            isSelected ? 'bg-white/15 text-white' : 'bg-[#EBF3EC] text-[#1B3E09]'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="font-black text-sm">{item.title}</div>
                          <div className={`text-xs mt-0.5 ${isSelected ? 'text-white/80' : 'text-[#1B3E09]/60'}`}>
                            {item.desc}
                          </div>
                        </div>
                      </div>

                      <div
                        className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                          isSelected ? 'border-white bg-white text-[#1B3E09]' : 'border-[#1B3E09]/30 bg-white'
                        }`}
                      >
                        {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Dynamic Target Weight & Rate Section */}
              {goal === 'weight_loss' && (
                <div className="bg-[#F4F7F4] border border-[#1B3E09]/10 rounded-2xl p-4 space-y-4 animate-fade-in">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-black uppercase tracking-wider text-[#1B3E09]">
                        Target Weight (Must be &lt; {weightKg} kg)
                      </span>
                      <p className="text-[11px] text-[#1B3E09]/70">
                        Safe minimum: {minSafeTargetKg} kg (BMI ≥ {MIN_SAFE_BMI})
                      </p>
                    </div>
                    <span className="font-mono font-black text-base text-[#1B3E09] bg-white px-3 py-1 rounded-xl border border-[#1B3E09]/10">
                      {targetWeightKg} kg
                    </span>
                  </div>

                  {/* Strictly bounded stepper preventing values >= currentWeight */}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setTargetWeightKg((t) => Math.max(minSafeTargetKg, t - 1))}
                      disabled={targetWeightKg <= minSafeTargetKg}
                      className="w-10 h-10 min-w-[40px] rounded-xl border border-[#1B3E09]/15 bg-white text-[#1B3E09] hover:bg-[#EBF3EC] disabled:opacity-30 flex items-center justify-center font-bold text-lg cursor-pointer"
                    >
                      –
                    </button>
                    <input
                      ref={targetWeightInputRef}
                      type="range"
                      min={minSafeTargetKg}
                      max={maxWeightLossTargetKg}
                      step={1}
                      value={targetWeightKg}
                      onChange={(e) => setTargetWeightKg(parseInt(e.target.value, 10))}
                      className="flex-1 accent-[#1B3E09] cursor-pointer"
                    />
                    <button
                      type="button"
                      onClick={() => setTargetWeightKg((t) => Math.min(maxWeightLossTargetKg, t + 1))}
                      disabled={targetWeightKg >= maxWeightLossTargetKg}
                      className="w-10 h-10 min-w-[40px] rounded-xl border border-[#1B3E09]/15 bg-white text-[#1B3E09] hover:bg-[#EBF3EC] disabled:opacity-30 flex items-center justify-center font-bold text-lg cursor-pointer"
                    >
                      +
                    </button>
                  </div>

                  {/* Progress Rate for Weight Loss */}
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-[#1B3E09]/80 block mb-1.5">
                      Weekly Progress Rate
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {[
                        { rate: 0.25, label: '0.25 kg/wk', tag: 'Gentle' },
                        { rate: 0.5, label: '0.50 kg/wk', tag: 'Optimal' },
                        { rate: 0.75, label: '0.75 kg/wk', tag: 'Accelerated' },
                        { rate: 1.0, label: '1.00 kg/wk', tag: 'Max Deficit' },
                      ].map((item) => (
                        <button
                          key={item.rate}
                          type="button"
                          onClick={() => setProgressRateKgPerWeek(item.rate)}
                          className={`py-2 px-2 rounded-xl text-center border cursor-pointer transition-all ${
                            progressRateKgPerWeek === item.rate
                              ? 'bg-[#1B3E09] text-white border-[#1B3E09] shadow-2xs font-extrabold'
                              : 'bg-white text-[#1B3E09] border-[#1B3E09]/10 hover:bg-[#EBF3EC]'
                          }`}
                        >
                          <div className="text-xs font-mono font-bold">{item.label}</div>
                          <div className="text-[10px] opacity-75">{item.tag}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {goal === 'muscle_gain' && (
                <div className="bg-[#F4F7F4] border border-[#1B3E09]/10 rounded-2xl p-4 space-y-4 animate-fade-in">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-black uppercase tracking-wider text-[#1B3E09]">
                        Target Weight (Must be &gt; {weightKg} kg)
                      </span>
                      <p className="text-[11px] text-[#1B3E09]/70">
                        Starting from: {minMuscleGainTargetKg} kg
                      </p>
                    </div>
                    <span className="font-mono font-black text-base text-[#1B3E09] bg-white px-3 py-1 rounded-xl border border-[#1B3E09]/10">
                      {targetWeightKg} kg
                    </span>
                  </div>

                  {/* Strictly bounded stepper preventing values <= currentWeight */}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setTargetWeightKg((t) => Math.max(minMuscleGainTargetKg, t - 1))}
                      disabled={targetWeightKg <= minMuscleGainTargetKg}
                      className="w-10 h-10 min-w-[40px] rounded-xl border border-[#1B3E09]/15 bg-white text-[#1B3E09] hover:bg-[#EBF3EC] disabled:opacity-30 flex items-center justify-center font-bold text-lg cursor-pointer"
                    >
                      –
                    </button>
                    <input
                      ref={targetWeightInputRef}
                      type="range"
                      min={minMuscleGainTargetKg}
                      max={maxMuscleGainTargetKg}
                      step={1}
                      value={targetWeightKg}
                      onChange={(e) => setTargetWeightKg(parseInt(e.target.value, 10))}
                      className="flex-1 accent-[#1B3E09] cursor-pointer"
                    />
                    <button
                      type="button"
                      onClick={() => setTargetWeightKg((t) => Math.min(maxMuscleGainTargetKg, t + 1))}
                      disabled={targetWeightKg >= maxMuscleGainTargetKg}
                      className="w-10 h-10 min-w-[40px] rounded-xl border border-[#1B3E09]/15 bg-white text-[#1B3E09] hover:bg-[#EBF3EC] disabled:opacity-30 flex items-center justify-center font-bold text-lg cursor-pointer"
                    >
                      +
                    </button>
                  </div>

                  {/* Progress Rate for Muscle Gain */}
                  <div>
                    <label className="text-xs font-bold uppercase tracking-wider text-[#1B3E09]/80 block mb-1.5">
                      Weekly Muscle Gain Rate
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { rate: 0.25, label: '0.25 kg/wk (Lean Bulk)', tag: 'Min Fat Gain' },
                        { rate: 0.5, label: '0.50 kg/wk (Athletic Bulk)', tag: 'Max Hypertrophy' },
                      ].map((item) => (
                        <button
                          key={item.rate}
                          type="button"
                          onClick={() => setProgressRateKgPerWeek(item.rate)}
                          className={`py-2 px-3 rounded-xl text-center border cursor-pointer transition-all ${
                            progressRateKgPerWeek === item.rate
                              ? 'bg-[#1B3E09] text-white border-[#1B3E09] shadow-2xs font-extrabold'
                              : 'bg-white text-[#1B3E09] border-[#1B3E09]/10 hover:bg-[#EBF3EC]'
                          }`}
                        >
                          <div className="text-xs font-mono font-bold">{item.label}</div>
                          <div className="text-[10px] opacity-75">{item.tag}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {goal === 'maintenance' && (
                <div className="bg-[#EBF3EC] border border-[#1B3E09]/10 rounded-2xl p-4 flex items-center gap-3 animate-fade-in">
                  <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
                  <div className="text-xs font-medium text-[#1B3E09]">
                    <span className="font-bold">Maintenance active:</span> Your target weight remains steady at{' '}
                    <span className="font-bold font-mono">{weightKg} kg</span> with 0 kg/week caloric surplus or deficit.
                    Target weight input and rate are hidden.
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ========================================================= */}
          {/* STEP 6: ACTIVITY LEVEL (Defined options only)              */}
          {/* ========================================================= */}
          {step === 6 && (
            <div className="space-y-4 animate-fade-in">
              <div>
                <h2 className="text-xl sm:text-2xl font-black tracking-tight text-[#1B3E09]">
                  Activity Level
                </h2>
                <p className="text-xs sm:text-sm text-[#1B3E09]/70 mt-0.5">
                  Choose from the defined options below to calculate your daily energy expenditure.
                </p>
              </div>

              <div className="space-y-2">
                {[
                  {
                    id: 'low' as const,
                    title: 'Low',
                    desc: 'Sedentary, desk work, little or no exercise.',
                  },
                  {
                    id: 'light' as const,
                    title: 'Light',
                    desc: '1–2 light workouts or 5,000–7,000 steps per day.',
                  },
                  {
                    id: 'moderate' as const,
                    title: 'Moderate',
                    desc: '3–4 workouts per week or active on feet during the day.',
                  },
                  {
                    id: 'high' as const,
                    title: 'High',
                    desc: '5–6 intense workouts per week or heavy physical labor.',
                  },
                  {
                    id: 'very_high' as const,
                    title: 'Very High',
                    desc: 'Competitive athlete, 2x/day training or demanding physical job.',
                  },
                ].map((item) => {
                  const isSelected = activityLevel === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActivityLevel(item.id)}
                      className={`w-full text-left p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                        isSelected
                          ? 'bg-[#1B3E09] text-white border-[#1B3E09] shadow-sm'
                          : 'bg-[#F9FBF9] text-[#1B3E09] border-[#1B3E09]/[0.08] hover:bg-[#EBF3EC]'
                      }`}
                    >
                      <div>
                        <div className="font-black text-sm">{item.title}</div>
                        <div className={`text-xs mt-0.5 ${isSelected ? 'text-white/80' : 'text-[#1B3E09]/60'}`}>
                          {item.desc}
                        </div>
                      </div>

                      <div
                        className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                          isSelected ? 'border-white bg-white text-[#1B3E09]' : 'border-[#1B3E09]/30 bg-white'
                        }`}
                      >
                        {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* STEP 7: SERVICE PLATFORM (WhatsApp vs Telegram)           */}
          {/* ========================================================= */}
          {step === 7 && (
            <div className="space-y-4 animate-fade-in">
              <div>
                <h2 className="text-xl sm:text-2xl font-black tracking-tight text-[#1B3E09]">
                  Service Platform
                </h2>
                <p className="text-xs sm:text-sm text-[#1B3E09]/70 mt-0.5">
                  Choose where you want to manage your nutrition and chat with your AI coach.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
                {/* Telegram Option - Most Popular */}
                <button
                  type="button"
                  onClick={() => setServicePlatform('telegram')}
                  className={`p-4 rounded-2xl border text-left transition-all cursor-pointer relative flex flex-col justify-between min-h-[160px] ${
                    servicePlatform === 'telegram'
                      ? 'bg-[#0E2433] text-white border-[#229ED9] shadow-md ring-2 ring-[#229ED9]/40'
                      : 'bg-[#F9FBF9] text-[#1B3E09] border-[#1B3E09]/10 hover:bg-[#EBF3EC]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <div className="w-10 h-10 rounded-xl bg-[#229ED9] text-white flex items-center justify-center shadow-xs">
                        <Send className="w-5 h-5" />
                      </div>
                      <div
                        className={`w-5 h-5 rounded-full border flex items-center justify-center ${
                          servicePlatform === 'telegram' ? 'border-[#229ED9] bg-[#229ED9] text-white' : 'border-[#1B3E09]/30'
                        }`}
                      >
                        {servicePlatform === 'telegram' && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </div>
                    </div>
                    <div className="font-black text-base flex items-center gap-2">
                      <span>Telegram</span>
                    </div>
                    <p className={`text-xs mt-1 leading-relaxed ${servicePlatform === 'telegram' ? 'text-white/80' : 'text-[#1B3E09]/70'}`}>
                      Connect directly to @fitbymacro_bot for ultra-fast food photo logging, commands, and real-time advice.
                    </p>
                  </div>
                  <span className={`inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider mt-3 px-2 py-0.5 rounded-full w-fit ${
                    servicePlatform === 'telegram'
                      ? 'bg-[#229ED9]/30 text-[#60cdff]'
                      : 'bg-[#229ED9]/15 text-[#0088cc]'
                  }`}>
                    ★ Most Popular
                  </span>
                </button>

                {/* WhatsApp Option (Not available yet for OTP release) */}
                <button
                  type="button"
                  disabled={true}
                  className="p-4 rounded-2xl border text-left transition-all relative flex flex-col justify-between min-h-[160px] opacity-60 cursor-not-allowed bg-[#F9FBF9] text-[#1B3E09] border-[#1B3E09]/10"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <div className="w-10 h-10 rounded-xl bg-[#25D366]/60 text-white flex items-center justify-center shadow-xs">
                        <MessageSquare className="w-5 h-5 fill-white/20" />
                      </div>
                      <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
                        Coming Soon
                      </span>
                    </div>
                    <div className="font-black text-base">WhatsApp</div>
                    <p className="text-xs mt-1 leading-relaxed text-[#1B3E09]/70">
                      Snap meal photos, send voice notes, and receive instant macros directly in your WhatsApp chats.
                    </p>
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider mt-3 block text-[#1B3E09]/50">
                    Not available yet • Telegram active
                  </span>
                </button>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* STEP 8: FULL NAME                                         */}
          {/* ========================================================= */}
          {step === 8 && (
            <div className="space-y-4 animate-fade-in">
              <div>
                <h2 className="text-xl sm:text-2xl font-black tracking-tight text-[#1B3E09]">
                  What's your full name?
                </h2>
                <p className="text-xs sm:text-sm text-[#1B3E09]/70 mt-0.5">
                  Your AI nutritionist will address you by name during daily check-ins.
                </p>
              </div>

              {/* Name Input */}
              <div className="space-y-1.5 pt-2">
                <label htmlFor="input-name" className="text-xs font-bold uppercase tracking-wider text-[#1B3E09]/80 block">
                  Full Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#1B3E09]/50 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="input-name"
                    ref={nameInputRef}
                    type="text"
                    autoFocus
                    autoCapitalize="words"
                    autoComplete="name"
                    placeholder="e.g. Alex Morgan"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pl-10 pr-4 py-3.5 rounded-xl border border-[#1B3E09]/15 bg-white text-[16px] sm:text-base text-[#1B3E09] font-medium focus:outline-hidden focus:border-[#1B3E09]"
                  />
                </div>
              </div>

              <div className="bg-[#EBF3EC] rounded-2xl p-3 flex items-center gap-2.5 text-xs text-[#1B3E09]/80">
                <ShieldCheck className="w-4 h-4 text-[#1B3E09] shrink-0" />
                <span>Your profile is confidential and encrypted.</span>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* STEP 9: PHONE NUMBER                                      */}
          {/* ========================================================= */}
          {step === 9 && (
            <div className="space-y-4 animate-fade-in">
              <div>
                <h2 className="text-xl sm:text-2xl font-black tracking-tight text-[#1B3E09]">
                  What's your phone number?
                </h2>
                <p className="text-xs sm:text-sm text-[#1B3E09]/70 mt-0.5">
                  Required to link with your {servicePlatform === 'whatsapp' ? 'WhatsApp' : 'Telegram'} account.
                </p>
              </div>

              {/* Phone Input with Country Code Selector */}
              <div className="space-y-1.5 pt-2">
                <label htmlFor="input-phone" className="text-xs font-bold uppercase tracking-wider text-[#1B3E09]/80 block">
                  Phone Number ({servicePlatform === 'whatsapp' ? 'WhatsApp registered' : 'Telegram account'})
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
                    className="py-3 px-3 rounded-xl border border-[#1B3E09]/15 bg-[#F9FBF9] text-[16px] sm:text-xs font-bold text-[#1B3E09] shrink-0 focus:outline-hidden focus:border-[#1B3E09] cursor-pointer"
                  >
                    {COUNTRIES.map((c) => (
                      <option key={c.iso} value={c.iso}>
                        {c.flag} {c.dialCode} ({c.iso})
                      </option>
                    ))}
                  </select>

                  <div className="relative flex-1">
                    <Phone className="w-4 h-4 text-[#1B3E09]/50 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      id="input-phone"
                      ref={phoneInputRef}
                      type="tel"
                      autoFocus
                      inputMode="tel"
                      placeholder={phoneCountryIso === 'US' ? '(555) 123-4567' : '050 000 0000'}
                      value={phoneNumber}
                      onChange={(e) => {
                        const val = e.target.value;
                        setPhoneNumber(val);
                        if (val.trim().startsWith('+')) {
                          const detected = detectCountryFromInternationalPhone(val);
                          if (detected) {
                            setPhoneCountryIso(detected.country.iso);
                            setPhoneCountryCode(detected.country.dialCode);
                          }
                        }
                      }}
                      className="w-full pl-10 pr-4 py-3.5 rounded-xl border border-[#1B3E09]/15 bg-white text-[16px] sm:text-base text-[#1B3E09] font-mono font-medium focus:outline-hidden focus:border-[#1B3E09]"
                    />
                  </div>
                </div>
              </div>

              {/* Subscription Plan Selection before starting trial */}
              <div className="pt-2 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#1B3E09]/80 block">
                    Choose Your Subscription Plan
                  </span>
                  <span className="text-[11px] font-black uppercase text-[#1B3E09] bg-[#EBF3EC] px-2 py-0.5 rounded-md">
                    5-Day Free Trial
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setSubscriptionPlan('monthly')}
                    className={`p-3 rounded-2xl border-2 text-left transition-all cursor-pointer flex flex-col justify-between ${
                      subscriptionPlan === 'monthly'
                        ? 'border-[#1B3E09] bg-[#EBF3EC]/40 shadow-xs ring-1 ring-[#1B3E09]/20'
                        : 'border-[#1B3E09]/15 bg-white hover:bg-[#F9FBF9]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-[#1B3E09]">Monthly Plan</span>
                      <span className="text-[10px] font-bold text-[#1B3E09]/60">5d Free</span>
                    </div>
                    <div className="mt-1">
                      <div className="text-lg font-black font-mono text-[#1B3E09]">
                        $5<span className="text-[11px] font-normal text-[#1B3E09]/70">/mo</span>
                      </div>
                      <div className="text-[10px] text-[#1B3E09]/70">Recurring monthly</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSubscriptionPlan('yearly')}
                    className={`p-3 rounded-2xl border-2 text-left transition-all cursor-pointer flex flex-col justify-between relative ${
                      subscriptionPlan === 'yearly'
                        ? 'border-[#1B3E09] bg-[#EBF3EC]/40 shadow-xs ring-1 ring-[#1B3E09]/20'
                        : 'border-[#1B3E09]/15 bg-white hover:bg-[#F9FBF9]'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-[#1B3E09]">Yearly Plan</span>
                      <span className="text-[9px] font-black uppercase bg-[#1B3E09] text-[#EBF3EC] px-1.5 py-0.5 rounded">
                        Save 10%
                      </span>
                    </div>
                    <div className="mt-1">
                      <div className="text-lg font-black font-mono text-[#1B3E09]">
                        $54<span className="text-[11px] font-normal text-[#1B3E09]/70">/yr</span>
                      </div>
                      <div className="text-[10px] text-[#1B3E09]/70">$4.50/mo equivalent</div>
                    </div>
                  </button>
                </div>

                <p className="text-[11px] text-[#1B3E09]/70 leading-relaxed bg-[#FAF8F5] p-2.5 rounded-xl border border-[#1B3E09]/10">
                  5-day free trial applies to both options. At the end of your 5-day trial, automatic billing continues according to your selected plan (<strong>{subscriptionPlan === 'monthly' ? '$5/month' : '$54/year'}</strong>) until you cancel. Cancel anytime with 1 tap.
                </p>
              </div>

              <div className="bg-[#EBF3EC] rounded-2xl p-3 flex items-center gap-2.5 text-xs text-[#1B3E09]/80">
                <ShieldCheck className="w-4 h-4 text-[#1B3E09] shrink-0" />
                <span>
                  We'll connect this phone number to your chosen platform ({servicePlatform === 'whatsapp' ? 'WhatsApp' : 'Telegram'}). No spam ever.
                </span>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* STEP 10: AUTHENTICATION                                   */}
          {/* ========================================================= */}
          {step === 10 && (
            <div className="space-y-4 animate-fade-in">
              <div className="text-center space-y-1">
                <div
                  className={`w-12 h-12 mx-auto rounded-2xl flex items-center justify-center text-white mb-2 shadow-sm ${
                    servicePlatform === 'whatsapp' ? 'bg-[#25D366]' : 'bg-[#229ED9]'
                  }`}
                >
                  {servicePlatform === 'whatsapp' ? <MessageSquare className="w-6 h-6 fill-white/20" /> : <Send className="w-6 h-6" />}
                </div>
                <h2 className="text-xl sm:text-2xl font-black tracking-tight text-[#1B3E09]">
                  {servicePlatform === 'whatsapp' ? 'WhatsApp Authentication' : 'Telegram Bot Connection'}
                </h2>
                <p className="text-xs sm:text-sm text-[#1B3E09]/70">
                  Authenticate your account for{' '}
                  <span className="font-mono font-bold text-[#1B3E09]">
                    {submittedPhone || formatAuthPhoneNumber(phoneNumber, phoneCountryIso).fullPhone}
                  </span>
                </p>
              </div>

              {/* Action Button to launch Telegram / WhatsApp Bot challenge */}
              <div className="p-4 rounded-2xl border border-[#1B3E09]/10 bg-[#F9FBF9] space-y-3">
                <button
                  type="button"
                  onClick={handleStartPlatformAuth}
                  disabled={isStartingAuth}
                  className={`w-full py-3.5 px-4 rounded-xl text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer active:scale-98 disabled:opacity-50 min-h-[48px] ${
                    servicePlatform === 'whatsapp'
                      ? 'bg-[#25D366] hover:bg-[#20ba5a]'
                      : 'bg-[#229ED9] hover:bg-[#1c88bc]'
                  }`}
                >
                  {isStartingAuth ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Connecting to {servicePlatform === 'whatsapp' ? 'WhatsApp' : 'Telegram'}...</span>
                    </>
                  ) : (
                    <>
                      {servicePlatform === 'whatsapp' ? (
                        <MessageSquare className="w-4 h-4 fill-white/20" />
                      ) : (
                        <Send className="w-4 h-4" />
                      )}
                      <span>
                        {telegramDeepLinkUrl
                          ? `Re-open ${servicePlatform === 'whatsapp' ? 'WhatsApp' : '@fitbymacro_bot on Telegram'}`
                          : `Connect ${servicePlatform === 'whatsapp' ? 'on WhatsApp' : '@fitbymacro_bot on Telegram'}`}
                      </span>
                    </>
                  )}
                </button>

                {isExistingAccount && authoritativeRegisteredName && (
                  <div className="p-3 bg-emerald-50/90 border border-emerald-200 rounded-xl text-xs text-emerald-950 flex items-start gap-2 text-left">
                    <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold block">Account Found: {authoritativeRegisteredName}</span>
                      <span className="text-emerald-900/80 text-[11px]">
                        This number is already registered. Enter your verification code to access your existing account and dashboard.
                      </span>
                    </div>
                  </div>
                )}

                {/* Clear instructions */}
                <div className="bg-[#EBF3EC] rounded-xl p-3 text-xs text-[#1B3E09]/80 space-y-1.5">
                  <div className="font-bold text-[#1B3E09] flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                    <span>How to receive your code:</span>
                  </div>
                  {servicePlatform === 'whatsapp' ? (
                    <ol className="list-decimal list-inside space-y-0.5 text-[11px] leading-relaxed">
                      <li>Click the button above to open <strong>Fitbymacro</strong> in WhatsApp</li>
                      <li>Send the verification message in WhatsApp</li>
                      <li>Enter the received 4-digit OTP code below</li>
                    </ol>
                  ) : (
                    <ol className="list-decimal list-inside space-y-0.5 text-[11px] leading-relaxed">
                      <li>Click the button above to open <strong>@fitbymacro_bot</strong> in Telegram</li>
                      <li>Press <strong>Start</strong> in the chat</li>
                      <li>Share your phone contact when requested by the bot</li>
                      <li>Enter the received 4-digit OTP code below</li>
                    </ol>
                  )}
                </div>

                <div className="text-center text-[11px] font-semibold text-[#1B3E09]/70 pt-1">
                  Enter your 4-digit verification code:
                </div>

                {/* 4-digit code entry */}
                <div className="flex flex-col items-center gap-2">
                  <input
                    ref={otpInputRef}
                    type="text"
                    inputMode="numeric"
                    maxLength={4}
                    placeholder="• • • •"
                    value={otpCode}
                    disabled={isVerifyingOtp}
                    onKeyDown={handleNumericKeyDown}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/g, '').slice(0, 4);
                      setOtpCode(val);
                      if (val.length === 4) {
                        handleVerifyOtp(val);
                      }
                    }}
                    className="w-44 py-2.5 px-3 rounded-xl border border-[#1B3E09]/20 bg-white font-mono text-center font-black text-2xl tracking-[0.4em] text-[#1B3E09] focus:outline-hidden focus:border-[#1B3E09] disabled:opacity-50"
                  />
                  {isVerifyingOtp && (
                    <div className="flex items-center gap-1.5 text-xs text-[#1B3E09]/80 font-medium">
                      <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#1B3E09]" />
                      <span>Verifying code with server...</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Error state & Retry / change platform options */}
              {otpError && (
                <div className="bg-red-50 border border-red-200 text-red-700 p-3.5 rounded-xl text-xs space-y-2 animate-shake">
                  <div className="flex items-center gap-2 font-bold">
                    <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                    <span>{otpError}</span>
                  </div>
                  <div className="flex items-center gap-2 pt-1 border-t border-red-200/60">
                    <button
                      type="button"
                      onClick={() => {
                        setOtpCode('');
                        setOtpError('');
                        otpInputRef.current?.focus();
                      }}
                      className="px-2.5 py-1 rounded-lg bg-red-100 hover:bg-red-200 text-red-800 font-bold text-[11px] cursor-pointer"
                    >
                      Try Code Again
                    </button>
                    <button
                      type="button"
                      onClick={() => setStep(9)}
                      className="px-2.5 py-1 rounded-lg bg-white border border-red-200 hover:bg-red-50 text-red-800 font-bold text-[11px] cursor-pointer"
                    >
                      Change Phone Number
                    </button>
                  </div>
                </div>
              )}

              {/* Option to return and change platform if needed */}
              <div className="flex items-center justify-center gap-4 pt-2 text-xs font-semibold text-[#1B3E09]/60">
                <button
                  type="button"
                  onClick={() => setStep(7)}
                  className="hover:text-[#1B3E09] cursor-pointer"
                >
                  ← Pick a different platform
                </button>
                <span>•</span>
                <button
                  type="button"
                  onClick={() => setStep(9)}
                  className="hover:text-[#1B3E09] cursor-pointer"
                >
                  Edit phone number
                </button>
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* STEP 11: ACCOUNT CREATION (Automated Pipeline Animation)  */}
          {/* ========================================================= */}
          {step === 11 && (
            <div className="space-y-5 py-4">
              <div className="text-center space-y-1">
                <div className="w-12 h-12 mx-auto rounded-2xl bg-[#EBF3EC] text-[#1B3E09] flex items-center justify-center mb-2 shadow-xs">
                  <Sparkles className="w-6 h-6 animate-pulse" />
                </div>
                <h2 className="text-xl sm:text-2xl font-black tracking-tight text-[#1B3E09]">
                  Creating Your Account
                </h2>
                <p className="text-xs sm:text-sm text-[#1B3E09]/70">
                  Setting up your profile, personalized macros, and platform link...
                </p>
              </div>

              {/* Pipeline 4-step checklist */}
              <div className="space-y-3 bg-[#F9FBF9] border border-[#1B3E09]/10 rounded-2xl p-4 sm:p-5">
                {[
                  {
                    id: 1,
                    title: 'Create User',
                    desc: `Secure credentials for ${name.trim() || 'Member'} (${phoneCountryCode} ${phoneNumber})`,
                  },
                  {
                    id: 2,
                    title: 'Create Profile',
                    desc: `Calculated BMR (${bmr} kcal), TDEE (${tdee} kcal), Target: ${targetCalories} kcal/day`,
                  },
                  {
                    id: 3,
                    title: 'Create Platform Connection',
                    desc: `Linking webhook and verified assistant to ${servicePlatform === 'whatsapp' ? 'WhatsApp' : 'Telegram'}`,
                  },
                  {
                    id: 4,
                    title: 'Start 5-Day Trial',
                    desc: 'Activating full-access 5-Day VIP Free Trial token',
                  },
                ].map((item) => {
                  const isDone = creationStep >= item.id;
                  const isCurrent = creationStep === item.id;
                  return (
                    <div
                      key={item.id}
                      className={`flex items-start gap-3 p-2.5 rounded-xl transition-all ${
                        isDone ? 'bg-white shadow-2xs' : 'opacity-40'
                      }`}
                    >
                      <div
                        className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                          isDone
                            ? 'bg-[#1B3E09] text-white'
                            : isCurrent
                            ? 'bg-[#1B3E09]/20 text-[#1B3E09] animate-spin'
                            : 'bg-neutral-200 text-neutral-400'
                        }`}
                      >
                        {isDone ? (
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                        ) : isCurrent ? (
                          <RefreshCw className="w-3.5 h-3.5" />
                        ) : (
                          <span className="text-[10px] font-bold">{item.id}</span>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="font-black text-xs sm:text-sm text-[#1B3E09]">{item.title}</div>
                        <div className="text-[11px] text-[#1B3E09]/70 truncate">{item.desc}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ========================================================= */}
          {/* STEP 12: REAL SERVER TRIAL STATUS & SERVICE ACCESS (SUCCESS) */}
          {/* ========================================================= */}
          {step === 12 && (
            <div className="space-y-5">
              {/* LOADING STATE WHILE VERIFYING REAL SERVER STATUS */}
              {accountAccessState === 'loading' && (
                <div className="py-12 text-center space-y-3">
                  <RefreshCw className="w-8 h-8 text-[#1B3E09] animate-spin mx-auto" />
                  <p className="text-sm font-bold text-[#1B3E09]">
                    Verifying your account and trial status with server...
                  </p>
                </div>
              )}

              {/* BRANCH A: ACTIVE TRIAL (DERIVED STRICTLY FROM REAL SERVER DATA) */}
              {accountAccessState === 'active_trial' && (
                <div className="space-y-4 animate-fade-in">
                  {/* Success Card with explicit success messaging */}
                  <div className="bg-[#EBF3EC] border border-[#1B3E09]/15 rounded-3xl p-5 sm:p-6 text-center space-y-3 relative overflow-hidden shadow-xs">
                    {/* Success Icon Badge */}
                    <div className="w-12 h-12 mx-auto rounded-full bg-[#1B3E09] text-[#EBF3EC] flex items-center justify-center shadow-xs">
                      <CheckCircle2 className="w-7 h-7 text-[#EBF3EC]" />
                    </div>

                    <div>
                      <h2
                        className="text-2xl sm:text-3xl font-black text-[#1B3E09] tracking-tight leading-tight"
                        style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
                      >
                        You're all set!
                      </h2>
                      <p className="text-sm sm:text-base font-extrabold text-[#1B3E09] mt-1">
                        Your account has been created successfully.
                      </p>
                    </div>

                    <p className="text-xs sm:text-sm text-[#1B3E09]/80 max-w-md mx-auto leading-relaxed">
                      {isExistingAccount
                        ? `Welcome back, ${authoritativeRegisteredName || name.trim()}! Your session is verified and your meal history is ready.`
                        : `Welcome, ${authoritativeRegisteredName || name.trim() || 'friend'}! Your 5-day free trial is officially underway. Start snapping food photos directly on ${
                            servicePlatform === 'whatsapp' ? 'WhatsApp' : 'Telegram'
                          }.`}
                    </p>

                    {/* Real Server Trial Days Counter */}
                    <div className="pt-2 flex items-center justify-center">
                      <div className="bg-white/90 backdrop-blur-xs px-4 py-2 rounded-2xl border border-[#1B3E09]/10 shadow-xs flex items-center gap-2">
                        <Clock className="w-4 h-4 text-[#1B3E09]" />
                        <span className="font-black text-xs sm:text-sm text-[#1B3E09]">
                          {`Day ${realTrialDayNumber ?? 1} of 5 (${realTrialDaysRemaining ?? 5} Day${realTrialDaysRemaining === 1 ? '' : 's'} Remaining)`}
                        </span>
                      </div>
                    </div>

                    {/* Selected Subscription Plan Confirmation */}
                    <div className="bg-[#FAF8F5] border border-[#1B3E09]/10 rounded-2xl p-3 text-xs text-[#1B3E09] space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-bold uppercase tracking-wider text-[10px] text-[#1B3E09]/70">
                          Selected Plan:
                        </span>
                        <span className="font-black text-[#1B3E09] bg-[#EBF3EC] px-2 py-0.5 rounded-md">
                          {subscriptionPlan === 'yearly' ? 'Yearly Plan ($54/year)' : 'Monthly Plan ($5/month)'}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#1B3E09]/75 leading-relaxed">
                        {subscriptionPlan === 'yearly'
                          ? 'Automatic recurring annual billing ($54/yr) begins after your 5-day free trial. Cancel anytime with 1 tap.'
                          : 'Automatic recurring monthly billing ($5/mo) begins after your 5-day free trial. Cancel anytime with 1 tap.'}
                      </p>
                    </div>
                  </div>

                  {/* Personalized Macro Targets Card */}
                  <div className="bg-white border border-[#1B3E09]/10 rounded-2xl p-4 space-y-3 shadow-2xs">
                    <div className="flex items-center justify-between border-b border-[#1B3E09]/10 pb-2">
                      <span className="text-xs font-black uppercase tracking-wider text-[#1B3E09]">
                        Your Daily Macro Target
                      </span>
                      <span className="text-xs font-mono font-bold text-[#1B3E09]">
                        {targetCalories.toLocaleString()} kcal/day
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div className="bg-[#F9FBF9] p-2 rounded-xl border border-[#1B3E09]/[0.06]">
                        <span className="text-[10px] uppercase font-bold text-[#1B3E09]/60 block">Protein</span>
                        <span className="text-base font-black font-mono text-[#1B3E09]">{targetProteinGrams}g</span>
                      </div>
                      <div className="bg-[#F9FBF9] p-2 rounded-xl border border-[#1B3E09]/[0.06]">
                        <span className="text-[10px] uppercase font-bold text-[#1B3E09]/60 block">Carbs</span>
                        <span className="text-base font-black font-mono text-[#1B3E09]">{targetCarbsGrams}g</span>
                      </div>
                      <div className="bg-[#F9FBF9] p-2 rounded-xl border border-[#1B3E09]/[0.06]">
                        <span className="text-[10px] uppercase font-bold text-[#1B3E09]/60 block">Fats</span>
                        <span className="text-base font-black font-mono text-[#1B3E09]">{targetFatsGrams}g</span>
                      </div>
                    </div>
                  </div>

                  {/* Single Clear Next Action (min-h: 48px) with comfortable secondary spacing */}
                  <div className="space-y-3 pt-2">
                    <button
                      type="button"
                      onClick={openPlatformBot}
                      className={`w-full min-h-[48px] py-3.5 px-6 rounded-2xl text-white font-black text-sm sm:text-base flex items-center justify-center gap-2.5 shadow-md hover:shadow-lg active:scale-[0.98] transition-all cursor-pointer ${
                        servicePlatform === 'whatsapp'
                          ? 'bg-[#25D366] hover:bg-[#20ba5a] shadow-[#25D366]/20'
                          : 'bg-[#229ED9] hover:bg-[#1c88bc] shadow-[#229ED9]/20'
                      }`}
                    >
                      {servicePlatform === 'whatsapp' ? (
                        <>
                          <MessageSquare className="w-5 h-5 fill-white/20 shrink-0" />
                          <span>Start Tracking on WhatsApp</span>
                          <ArrowRight className="w-4 h-4 shrink-0" />
                        </>
                      ) : (
                        <>
                          <Send className="w-5 h-5 shrink-0" />
                          <span>Start Tracking on Telegram</span>
                          <ArrowRight className="w-4 h-4 shrink-0" />
                        </>
                      )}
                    </button>

                    {/* Secondary action: Distinctly separated to avoid accidental taps, with min-h-[44px] */}
                    <div className="flex justify-center pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          if (onOpenDashboardWithToken) {
                            onOpenDashboardWithToken(userToken || getStoredToken() || '');
                          }
                        }}
                        className="min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold text-[#1B3E09]/75 hover:text-[#1B3E09] hover:bg-[#EBF3EC]/60 transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <span>Open Web Dashboard</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* BRANCH B: TRIAL EXPIRED WITHOUT SUBSCRIPTION → ACCESS LOCKED + PLAN SELECTION */}
              {(accountAccessState === 'expired_locked' || accountAccessState === 'unknown_locked') && (
                <div className="space-y-4 animate-fade-in">
                  <div className="bg-amber-50 border border-amber-200 rounded-3xl p-5 text-center space-y-2">
                    <div className="w-10 h-10 mx-auto rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center">
                      <Lock className="w-5 h-5" />
                    </div>
                    <span className="inline-block px-3 py-1 rounded-full bg-amber-800 text-white text-[11px] font-black uppercase tracking-wider">
                      {accountAccessState === 'unknown_locked'
                        ? 'Access Locked • Verification Required'
                        : 'Access Locked • Trial Finished'}
                    </span>
                    <h3 className="text-xl font-black text-amber-950">
                      {accountAccessState === 'unknown_locked'
                        ? 'Account Status Verification'
                        : 'Your 5-Day Free Trial Has Ended'}
                    </h3>
                    <p className="text-xs text-amber-900/80 max-w-sm mx-auto">
                      {accountAccessState === 'unknown_locked'
                        ? 'We could not verify an active trial or subscription for this account. Please select a subscription plan to access full service.'
                        : 'Choose a subscription plan below to unlock your active service, coach chats, and AI nutrition logging.'}
                    </p>
                  </div>

                  {/* Plan Selection Screen: Monthly vs Yearly */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-1 bg-[#FAF8F5] rounded-xl border border-[#1B3E09]/15">
                      <button
                        type="button"
                        onClick={() => setSubscriptionPlan('monthly')}
                        className={`flex-1 py-2 px-3 rounded-lg text-xs font-black transition-all cursor-pointer ${
                          subscriptionPlan === 'monthly'
                            ? 'bg-[#1B3E09] text-[#EBF3EC] shadow-xs'
                            : 'text-[#1B3E09]/70 hover:text-[#1B3E09]'
                        }`}
                      >
                        Monthly ($5/mo)
                      </button>
                      <button
                        type="button"
                        onClick={() => setSubscriptionPlan('yearly')}
                        className={`flex-1 py-2 px-3 rounded-lg text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                          subscriptionPlan === 'yearly'
                            ? 'bg-[#1B3E09] text-[#EBF3EC] shadow-xs'
                            : 'text-[#1B3E09]/70 hover:text-[#1B3E09]'
                        }`}
                      >
                        <span>Yearly ($54/yr)</span>
                        <span className="text-[10px] px-1.5 py-0.2 rounded font-extrabold bg-[#EBF3EC] text-[#1B3E09]">
                          Save 10%
                        </span>
                      </button>
                    </div>

                    <div className="p-4 sm:p-5 rounded-2xl bg-white border-2 border-[#1B3E09]/15 shadow-xs relative overflow-hidden">
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <div>
                          <span className="text-[10px] sm:text-[11px] font-black uppercase tracking-wider text-[#1B3E09]/70 block">
                            Full Membership
                          </span>
                          <h4 className="text-base sm:text-lg font-black text-[#1B3E09] tracking-tight">
                            WhatsApp & Telegram Nutrition Tracking
                          </h4>
                        </div>
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-[#1B3E09] text-[#EBF3EC] shrink-0">
                          {subscriptionPlan === 'yearly' ? '$54 / year' : '$5 / month'}
                        </span>
                      </div>

                      {/* Price Display */}
                      <div className="flex items-baseline gap-2 my-2.5 pt-1.5 border-t border-[#1B3E09]/10">
                        <span className="text-3xl sm:text-4xl font-black font-mono text-[#1B3E09] tracking-tight">
                          {subscriptionPlan === 'yearly' ? '$54' : '$5'}
                        </span>
                        <span className="text-xs sm:text-sm font-bold text-[#1B3E09]/70 uppercase tracking-wide">
                          / {subscriptionPlan === 'yearly' ? 'year' : 'month'}
                        </span>
                        {subscriptionPlan === 'yearly' && (
                          <span className="text-xs font-bold text-[#1B3E09]/60">
                            ($4.50/mo equivalent)
                          </span>
                        )}
                      </div>

                      {/* Required statement */}
                      <p className="text-xs font-semibold text-[#1B3E09]/85 leading-relaxed bg-[#EBF3EC]/60 px-3 py-2 rounded-xl border border-[#1B3E09]/10">
                        {subscriptionPlan === 'yearly'
                          ? 'Billed automatically every year until you cancel.'
                          : 'Billed automatically every month until you cancel.'}
                      </p>

                      {/* Quick benefits */}
                      <div className="space-y-1.5 mt-3 pt-3 border-t border-[#1B3E09]/10 text-xs text-[#1B3E09]/80 font-medium">
                        <div className="flex items-center gap-2">
                          <Check className="w-3.5 h-3.5 text-[#1B3E09] shrink-0 stroke-[2.5]" />
                          <span>Instant food logging via photo, audio, and text</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Check className="w-3.5 h-3.5 text-[#1B3E09] shrink-0 stroke-[2.5]" />
                          <span>Personalized BMR & live daily macro budgeting</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Check className="w-3.5 h-3.5 text-[#1B3E09] shrink-0 stroke-[2.5]" />
                          <span>Cancel anytime in 1 tap with zero cancellation fees</span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setCheckoutModalOpen(true)}
                      className="w-full py-3.5 px-4 rounded-xl bg-[#1B3E09] hover:bg-[#2A5C14] text-white font-black text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer shadow-md active:scale-98 transition-all"
                    >
                      <CreditCard className="w-4 h-4 shrink-0" />
                      <span>{subscriptionPlan === 'yearly' ? 'Subscribe for $54/year' : 'Subscribe for $5/month'}</span>
                    </button>
                  </div>
                </div>
              )}

              {/* BRANCH C: TRIAL FINISHED WITH SUBSCRIPTION → ACTIVE SERVICE */}
              {accountAccessState === 'subscribed' && (
                <div className="space-y-4 animate-fade-in">
                  <div className="bg-emerald-50 border border-emerald-200 rounded-3xl p-5 text-center space-y-2">
                    <div className="w-10 h-10 mx-auto rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
                      <Unlock className="w-5 h-5" />
                    </div>
                    <span className="inline-block px-3 py-1 rounded-full bg-emerald-800 text-white text-[11px] font-black uppercase tracking-wider">
                      Active Service • Subscribed Member
                    </span>
                    <h3 className="text-xl font-black text-emerald-950">
                      VIP Membership Unlocked
                    </h3>
                    <p className="text-xs text-emerald-900/80 max-w-sm mx-auto">
                      Your subscription is active with full unlimited photo, voice, and coach access on{' '}
                      <span className="font-bold underline">{servicePlatform === 'whatsapp' ? 'WhatsApp' : 'Telegram'}</span>.
                    </p>
                  </div>

                  <div className="space-y-3 pt-2">
                    <button
                      type="button"
                      onClick={openPlatformBot}
                      className={`w-full min-h-[48px] py-3.5 px-6 rounded-2xl text-white font-black text-sm sm:text-base flex items-center justify-center gap-2.5 shadow-md active:scale-[0.98] transition-all cursor-pointer ${
                        servicePlatform === 'whatsapp' ? 'bg-[#25D366] hover:bg-[#20ba5a] shadow-[#25D366]/20' : 'bg-[#229ED9] hover:bg-[#1c88bc] shadow-[#229ED9]/20'
                      }`}
                    >
                      <MessageSquare className="w-5 h-5 fill-white/20 shrink-0" />
                      <span>Start Tracking on {servicePlatform === 'whatsapp' ? 'WhatsApp' : 'Telegram'}</span>
                      <ArrowRight className="w-4 h-4 shrink-0" />
                    </button>

                    <div className="flex justify-center pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          if (onOpenDashboardWithToken) {
                            onOpenDashboardWithToken(userToken || getStoredToken() || '');
                          }
                        }}
                        className="min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold text-[#1B3E09]/75 hover:text-[#1B3E09] hover:bg-[#EBF3EC]/60 transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <span>Continue to Full Dashboard</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* ========================================================= */}
        {/* BOTTOM NAVIGATION CONTROLS (Steps 1 to 9)                  */}
        {/* ========================================================= */}
        {step <= 9 && (
          <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-t border-[#1B3E09]/[0.08] bg-white flex items-center gap-3 shrink-0">
            {step > 1 && (
              <button
                type="button"
                onClick={() => setStep((s) => Math.max(1, s - 1))}
                className="min-h-[48px] px-4 sm:px-5 py-3 rounded-xl border border-[#1B3E09]/15 bg-[#F9FBF9] text-[#1B3E09] hover:bg-[#EBF3EC] font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer active:scale-98 transition-all shrink-0"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back</span>
              </button>
            )}

            <button
              type="button"
              disabled={!isCurrentStepValid}
              onClick={() => {
                if (!isCurrentStepValid) return;
                if (step < 9) {
                  setStep((s) => s + 1);
                } else if (step === 9 && isPhoneValid) {
                  setStep(10);
                }
              }}
              className="flex-1 min-h-[48px] py-3.5 px-6 rounded-xl bg-[#1B3E09] text-white hover:bg-[#2A5C14] disabled:opacity-40 disabled:cursor-not-allowed font-black text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer shadow-sm active:scale-98 transition-all text-center"
            >
              <span>{step === 9 ? 'Continue to Verify' : 'Continue'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Real Subscription Checkout Modal */}
      <SubscriptionCheckoutModal
        isOpen={checkoutModalOpen}
        onClose={() => setCheckoutModalOpen(false)}
        initialPlan={subscriptionPlan}
        userPhone={phoneNumber ? `${phoneCountryCode}${phoneNumber}` : undefined}
        userName={name || undefined}
        userToken={userToken || getStoredToken() || undefined}
      />
    </div>
  );
};
