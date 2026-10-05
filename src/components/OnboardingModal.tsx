import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Phone,
  User,
  ShieldCheck,
  ExternalLink,
  MessageSquare,
  Trophy,
  Scale,
  AlertTriangle,
  Sparkles,
  Key,
  Minus,
  Plus,
  Flame,
  Activity,
  Calendar,
} from 'lucide-react';
import { ActivityLevel, Sex, OnboardingData, WeightLossPace } from '../types';
import {
  calculateMifflinStJeorBMR,
  calculateTDEE,
  calculateBMI,
  calculateGoalCalories,
  getMinimumSafeWeightKg,
  getBmiCategory,
  MIN_SAFE_BMI,
} from '../utils/nutritionCalculators';
import { getActiveProvider } from '../utils/verificationProvider';
import { BrandLogo } from './BrandLogo';

interface OnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onJumpToDemo: () => void;
  initialData?: Partial<OnboardingData> | null;
  onOpenDashboardWithToken?: (token: string) => void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  isOpen,
  onClose,
  onJumpToDemo,
  initialData,
  onOpenDashboardWithToken,
}) => {
  const activeProvider = getActiveProvider();
  const [step, setStep] = useState<number>(1);
  const [unitSystem, setUnitSystem] = useState<'metric' | 'imperial'>('metric');
  
  // Verification states
  const [otpCode, setOtpCode] = useState<string>('');
  const [isVerifyingOtp, setIsVerifyingOtp] = useState<boolean>(false);
  const [isVerifiedSuccess, setIsVerifiedSuccess] = useState<boolean>(false);
  const [otpError, setOtpError] = useState<string>('');
  const [hasTriggeredBot, setHasTriggeredBot] = useState<boolean>(false);

  const [formData, setFormData] = useState<OnboardingData>({
    goal: 'lose_weight',
    activityLevel: 'lightly_active',
    weightLossPace: 'moderate',
    sex: 'male',
    age: 28,
    heightCm: 178,
    weightKg: 78,
    goalWeightKg: 73,
    weeklyPoundsChange: -1,
    name: '',
    phoneCountryCode: '+1',
    phoneNumber: '',
    email: '',
  });

  // Imperial helper states
  const [heightFeet, setHeightFeet] = useState<number>(5);
  const [heightInches, setHeightInches] = useState<number>(10);
  const [weightLbs, setWeightLbs] = useState<number>(172);
  const [goalWeightLbs, setGoalWeightLbs] = useState<number>(161);

  const [errors, setErrors] = useState<Record<string, string>>({});
  const prevIsOpenRef = useRef(false);

  useEffect(() => {
    if (isOpen && !prevIsOpenRef.current) {
      if (initialData && typeof initialData === 'object' && !('nativeEvent' in initialData)) {
        setFormData((prev) => ({
          ...prev,
          ...initialData,
        }));
        if (initialData.heightCm) {
          const totalInches = Math.round(initialData.heightCm / 2.54);
          setHeightFeet(Math.floor(totalInches / 12));
          setHeightInches(totalInches % 12);
        }
        if (initialData.weightKg) {
          setWeightLbs(Math.round(initialData.weightKg * 2.20462));
        }
        if (initialData.goalWeightKg) {
          setGoalWeightLbs(Math.round(initialData.goalWeightKg * 2.20462));
        }
        if (initialData.targetDailyCalories) {
          setStep(6);
        } else {
          setStep(1);
        }
      } else {
        setStep(1);
      }
    }
    prevIsOpenRef.current = isOpen;
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const handleUnitChange = (newUnit: 'metric' | 'imperial') => {
    if (newUnit === unitSystem) return;
    if (newUnit === 'imperial') {
      const totalInches = Math.round((formData.heightCm || 178) / 2.54);
      setHeightFeet(Math.floor(totalInches / 12));
      setHeightInches(totalInches % 12);
      setWeightLbs(Math.round((formData.weightKg || 78) * 2.20462));
      setGoalWeightLbs(Math.round((formData.goalWeightKg || 73) * 2.20462));
    } else {
      const cm = Math.round((heightFeet * 12 + heightInches) * 2.54);
      const kg = Math.round(weightLbs * 0.453592);
      const goalKg = Math.round(goalWeightLbs * 0.453592);
      setFormData((prev) => ({
        ...prev,
        heightCm: cm,
        weightKg: kg,
        goalWeightKg: goalKg,
      }));
    }
    setUnitSystem(newUnit);
  };

  const effectiveHeightCm =
    unitSystem === 'metric'
      ? formData.heightCm || 178
      : Math.round((heightFeet * 12 + heightInches) * 2.54);

  const effectiveWeightKg =
    unitSystem === 'metric'
      ? Math.round(formData.weightKg || 78)
      : Math.round(weightLbs * 0.453592);

  const effectiveGoalWeightKg =
    unitSystem === 'metric'
      ? formData.goalWeightKg || 73
      : parseFloat((goalWeightLbs * 0.453592).toFixed(1));

  const sex = formData.sex || 'male';
  const age = formData.age || 28;
  const activityLevel = formData.activityLevel || 'lightly_active';
  const weeklyPounds = formData.weeklyPoundsChange ?? -1;

  const bmr = calculateMifflinStJeorBMR(sex, effectiveWeightKg, effectiveHeightCm, age);
  const tdee = calculateTDEE(bmr, activityLevel);
  const { targetCalories } = calculateGoalCalories(tdee, weeklyPounds);

  const currentBmi = calculateBMI(effectiveWeightKg, effectiveHeightCm);
  const goalBmi = calculateBMI(effectiveGoalWeightKg, effectiveHeightCm);
  const minSafeWeightKg = getMinimumSafeWeightKg(effectiveHeightCm);
  const minSafeWeightLbs = Math.round(minSafeWeightKg * 2.20462);

  const isGoalUnderweight = effectiveGoalWeightKg > 0 && goalBmi < MIN_SAFE_BMI;

  const currentBmiCat = getBmiCategory(currentBmi);
  const goalBmiCat = getBmiCategory(goalBmi);

  const targetProteinGrams = Math.round(effectiveWeightKg * 1.8);
  const targetFatsGrams = Math.round((targetCalories * 0.25) / 9);
  const targetCarbsGrams = Math.max(
    50,
    Math.round((targetCalories - targetProteinGrams * 4 - targetFatsGrams * 9) / 4)
  );

  const weightDeltaKg = Math.abs(effectiveWeightKg - effectiveGoalWeightKg);
  const weeklyKgChange = Math.abs(weeklyPounds) * 0.453592;
  const estimatedWeeks = weeklyKgChange > 0 ? Math.ceil(weightDeltaKg / weeklyKgChange) : 0;

  const getAgeMetabolicPhase = (a: number) => {
    if (a < 25) {
      return {
        title: 'Peak Metabolic Elasticity',
        desc: 'High cellular energy turnover and elevated natural recovery potential.',
        badge: 'bg-emerald-950/60 text-emerald-300 border-emerald-500/30',
        iconColor: 'text-emerald-400',
      };
    }
    if (a <= 38) {
      return {
        title: 'Prime Metabolic Baseline',
        desc: 'Optimal physiological window for lean muscle retention and metabolic efficiency.',
        badge: 'bg-[#18261E] text-[#A8C9B0] border-[#A8C9B0]/40',
        iconColor: 'text-[#A8C9B0]',
      };
    }
    if (a <= 54) {
      return {
        title: 'Lean Mass Preservation Phase',
        desc: 'Targeted protein threshold protects lean muscle tone and healthy metabolism.',
        badge: 'bg-purple-950/50 text-purple-200 border-purple-400/35',
        iconColor: 'text-purple-300',
      };
    }
    return {
      title: 'Longevity & Vitality Focus',
      desc: 'Elevated amino acid bioavailability supports joint, bone, and muscular preservation.',
      badge: 'bg-blue-950/60 text-blue-300 border-blue-500/30',
      iconColor: 'text-blue-300',
    };
  };

  const agePhase = getAgeMetabolicPhase(formData.age || 28);
  // BMI scale from 15 to 40 for visual marker
  const bmiBarPercent = Math.min(100, Math.max(0, ((currentBmi - 15) / 25) * 100));

  const validateContact = () => {
    const errs: Record<string, string> = {};
    const cleanName = formData.name.trim();
    if (!cleanName) {
      errs.name = 'Please enter your name';
    } else if (!/^[a-zA-Z\s'-]+$/.test(cleanName)) {
      errs.name = 'Name must only contain letters';
    } else if (cleanName.length < 2) {
      errs.name = 'Name must be at least 2 letters';
    }

    const cleanPhone = formData.phoneNumber.replace(/\D/g, '');
    if (!cleanPhone) {
      errs.phoneNumber = 'Please enter your phone number';
    } else if (cleanPhone.length < 7) {
      errs.phoneNumber = 'Phone number must have at least 7 digits';
    } else if (cleanPhone.length > 15) {
      errs.phoneNumber = 'Phone number cannot exceed 15 digits';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const cleanPhoneNumber = `${formData.phoneCountryCode}${formData.phoneNumber}`.trim().replace(/[^0-9]/g, '');
  const fullPhoneClean = cleanPhoneNumber;
  const botDeepLinkUrl = activeProvider.generateDeepLink({
    phone: cleanPhoneNumber,
    name: formData.name.trim(),
  });

  // Step 2 of exact user flow: Telegram Verification Trigger
  // Opens Telegram bot deep link without calling internal /auth/request-otp endpoint
  const handleTriggerBotLink = (e?: React.MouseEvent | React.FormEvent) => {
    if (e) e.preventDefault();
    if (!validateContact()) return;

    // Record calculated bio-metrics to form state
    setFormData((prev) => ({
      ...prev,
      heightCm: effectiveHeightCm,
      weightKg: effectiveWeightKg,
      goalWeightKg: effectiveGoalWeightKg,
      bmr,
      bmi: currentBmi,
      maintenanceCalories: tdee,
      targetDailyCalories: targetCalories,
      targetProteinGrams,
    }));

    if (typeof window !== 'undefined') {
      window.open(botDeepLinkUrl, '_blank', 'noopener,noreferrer');
    }

    setHasTriggeredBot(true);
    setStep(9); // Move directly to Step 3: Code Input & Verification
  };

  const handleSkipToCodeInput = (e?: React.MouseEvent) => {
    if (e) e.preventDefault();
    if (!validateContact()) return;
    setStep(9);
  };

  // Step 3 of exact user flow: Code Input & Verification
  // Sends verification request and full onboarding profile data to backend
  const handleVerifyOtpCode = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = otpCode.trim();
    if (cleanCode.length !== 4) {
      setOtpError('Please enter the 4-digit code received from the bot.');
      return;
    }

    setIsVerifyingOtp(true);
    setOtpError('');

    const fullPhone = `${formData.phoneCountryCode}${formData.phoneNumber.replace(/\D/g, '')}`;

    const fullProfileData = {
      name: formData.name.trim(),
      phone: fullPhone,
      phoneNumber: fullPhone,
      sex,
      age,
      heightCm: effectiveHeightCm,
      weightKg: effectiveWeightKg,
      goalWeightKg: effectiveGoalWeightKg,
      goal: formData.goal,
      activityLevel,
      weightLossPace: formData.weightLossPace,
      targetDailyCalories: targetCalories,
      dailyGoal: targetCalories,
      targetProteinGrams,
      targetProtein: targetProteinGrams,
      targetCarbsGrams,
      targetCarbs: targetCarbsGrams,
      targetFatsGrams,
      targetFat: targetFatsGrams,
      bmr,
      tdee,
      maintenanceCalories: tdee,
      bmi: currentBmi,
    };

    try {
      // Send verification request and full onboarding profile data to backend
      let response = await fetch('/api/auth/verify-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: fullPhone,
          code: cleanCode,
          profile: fullProfileData,
        }),
      });

      // Graceful fallback to other endpoint aliases if required
      if (!response.ok && response.status === 404) {
        response = await fetch('/auth/verify-otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            phone: fullPhone,
            code: cleanCode,
            profile: fullProfileData,
          }),
        });
      }

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || data.error || 'Invalid verification code. Please check your bot chat.');
      }

      setIsVerifiedSuccess(true);

      // Step 4 of exact user flow: Account Creation & Welcome complete
      // Launch user directly into their personalized dashboard with their new token
      setTimeout(() => {
        if (data.token && onOpenDashboardWithToken) {
          onOpenDashboardWithToken(data.token);
        } else if (onOpenDashboardWithToken) {
          onOpenDashboardWithToken('user_' + fullPhone.replace(/\D/g, ''));
        }
        onClose();
      }, 600);
    } catch (err: any) {
      console.error('OTP Verification Error:', err);
      setOtpError(err.message || 'Verification failed. Please check your code.');
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  const stepTitles = [
    'Biological Sex',
    'Your Age',
    'Your Height',
    'Current Weight',
    'Goal Weight',
    'Activity Level',
    'Pace of Change',
    `${activeProvider.name} Setup`,
    'Code Verification',
  ];

  return (
    <div
      id="onboarding-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-[#000000]/85 backdrop-blur-xl animate-fade-in overflow-y-auto"
    >
      <div
        id="onboarding-modal-card"
        className="bg-[#0B120E]/95 sm:bg-[#0E1612]/95 text-white w-full max-w-xl rounded-3xl shadow-[0_20px_60px_rgba(0,0,0,0.8),0_0_30px_rgba(168,201,176,0.08)] border border-[#A8C9B0]/20 overflow-hidden relative my-auto max-h-[94dvh] flex flex-col z-10 backdrop-blur-2xl"
      >
        {/* Top Header */}
        <div className="bg-[#070D09]/90 px-4 sm:px-6 py-3.5 border-b border-[#A8C9B0]/20 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <BrandLogo size="xs" showGlow={false} />
            <div className="flex flex-col">
              <span className="text-xs font-black tracking-tight text-white flex items-center gap-1.5">
                <span>Fitbymacro Setup</span>
                <span className="text-[10px] text-[#A8C9B0] font-mono font-normal">v2.5</span>
              </span>
              <span className="text-[11px] font-medium text-[#A8C9B0]/80">
                {step <= 7
                  ? `Questionnaire: Step ${step} of 7 • ${stepTitles[step - 1]}`
                  : step === 8
                  ? `Step 1 of 2: ${activeProvider.triggerTitle}`
                  : `Step 2 of 2: ${activeProvider.verificationHeader}`}
              </span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/15 flex items-center justify-center text-[#A8C9B0] hover:text-white transition-all cursor-pointer border border-[#A8C9B0]/30"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="grid grid-cols-9 gap-1 p-1 bg-[#060A08] border-b border-[#A8C9B0]/15 shrink-0">
          {Array.from({ length: 9 }).map((_, idx) => {
            const stepNum = idx + 1;
            const isCompleted = step > stepNum;
            const isCurrent = step === stepNum;
            return (
              <div
                key={idx}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  isCompleted
                    ? 'bg-[#A8C9B0]'
                    : isCurrent
                    ? 'bg-[#A8C9B0] shadow-[0_0_8px_rgba(168,201,176,0.8)] animate-pulse'
                    : 'bg-white/10'
                }`}
              />
            );
          })}
        </div>

        {/* Body Content */}
        <div className="p-5 sm:p-7 overflow-y-auto flex-1 overscroll-contain space-y-6">
          {/* STEP 1 to 7 remain standard questionnaire steps */}
          {step === 1 && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#A8C9B0] mb-2.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#A8C9B0]" />
                  <span>Clinical Bio-Energetics</span>
                </div>
                <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tight leading-snug">
                  What is your biological sex?
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setFormData((prev) => ({ ...prev, sex: 'male' }))}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between ${
                    formData.sex === 'male'
                      ? 'bg-[#18261E] border-[#A8C9B0] text-white ring-1 ring-[#A8C9B0]/40'
                      : 'bg-[#111A14]/70 border-[#A8C9B0]/20 text-white/90'
                  }`}
                >
                  <div>
                    <div className="text-base font-black">Male</div>
                    <div className="text-xs text-[#A8C9B0]">Mifflin St. Jeor (+5 kcal)</div>
                  </div>
                  {formData.sex === 'male' && <CheckCircle2 className="w-4 h-4 text-[#A8C9B0]" />}
                </button>

                <button
                  type="button"
                  onClick={() => setFormData((prev) => ({ ...prev, sex: 'female' }))}
                  className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between ${
                    formData.sex === 'female'
                      ? 'bg-[#18261E] border-[#A8C9B0] text-white ring-1 ring-[#A8C9B0]/40'
                      : 'bg-[#111A14]/70 border-[#A8C9B0]/20 text-white/90'
                  }`}
                >
                  <div>
                    <div className="text-base font-black">Female</div>
                    <div className="text-xs text-[#A8C9B0]">Mifflin St. Jeor (-161 kcal)</div>
                  </div>
                  {formData.sex === 'female' && <CheckCircle2 className="w-4 h-4 text-[#A8C9B0]" />}
                </button>
              </div>

              <div className="pt-2 space-y-2">
                <p className="text-xs text-center text-[#A8C9B0]/75 font-medium">
                  We use this information to calculate an accurate calorie goal for you.
                </p>
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="w-full py-4 rounded-2xl font-black text-base bg-[#A8C9B0] hover:bg-[#bde2c6] text-[#0A0F0D] flex items-center justify-center gap-2 cursor-pointer transition-all"
                >
                  <span>Continue to Age</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: Age - Informational with Metabolic Life-Stage */}
          {step === 2 && (
            <div className="space-y-5 animate-fade-in">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="text-xs font-bold text-[#A8C9B0] hover:text-white flex items-center gap-1 cursor-pointer transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>

              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#16241B] text-[#A8C9B0] border border-[#A8C9B0]/30 text-xs font-bold mb-2">
                  <Calendar className="w-3.5 h-3.5 text-[#A8C9B0]" />
                  <span>Bio-Chronology</span>
                </div>
                <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tight">How old are you?</h3>
                <p className="text-xs text-[#A8C9B0]/80 mt-1">
                  Chronological age directly influences basal metabolic rate (BMR) and cellular recovery speed.
                </p>
              </div>

              <div className="p-6 rounded-3xl bg-[#111A14]/90 border border-[#A8C9B0]/25 text-center space-y-4">
                {/* Stepper and Number Display */}
                <div className="flex items-center justify-center gap-4">
                  <button
                    type="button"
                    onClick={() => setFormData((prev) => ({ ...prev, age: Math.max(16, (prev.age || 28) - 1) }))}
                    className="w-11 h-11 rounded-2xl bg-white/5 hover:bg-white/15 text-[#A8C9B0] hover:text-white border border-[#A8C9B0]/30 flex items-center justify-center transition-all cursor-pointer active:scale-95"
                  >
                    <Minus className="w-5 h-5" />
                  </button>

                  <div className="flex flex-col items-center justify-center min-w-[170px]">
                    <div className="text-5xl sm:text-6xl font-black text-white font-mono tracking-tight leading-none">
                      {formData.age || 28}
                    </div>
                    <div className="text-xs font-bold uppercase tracking-widest text-[#A8C9B0] mt-2 font-sans">
                      years
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setFormData((prev) => ({ ...prev, age: Math.min(85, (prev.age || 28) + 1) }))}
                    className="w-11 h-11 rounded-2xl bg-white/5 hover:bg-white/15 text-[#A8C9B0] hover:text-white border border-[#A8C9B0]/30 flex items-center justify-center transition-all cursor-pointer active:scale-95"
                  >
                    <Plus className="w-5 h-5" />
                  </button>
                </div>

                {/* Range Slider */}
                <div className="space-y-1 pt-1">
                  <input
                    type="range"
                    min={16}
                    max={85}
                    value={formData.age || 28}
                    onChange={(e) => setFormData((prev) => ({ ...prev, age: Number(e.target.value) }))}
                    className="w-full accent-[#A8C9B0] cursor-pointer h-2 bg-white/10 rounded-lg"
                  />
                  <div className="flex justify-between text-[10px] font-mono text-[#A8C9B0]/60">
                    <span>16 yrs</span>
                    <span>35 yrs</span>
                    <span>60 yrs</span>
                    <span>85 yrs</span>
                  </div>
                </div>

                {/* Informational Metabolic Phase Card */}
                <div className={`p-3.5 rounded-2xl border text-left flex items-start gap-3 ${agePhase.badge}`}>
                  <Calendar className={`w-4 h-4 shrink-0 mt-0.5 ${agePhase.iconColor || 'text-[#A8C9B0]'}`} />
                  <div>
                    <div className="text-xs font-black uppercase tracking-wider">{agePhase.title}</div>
                    <div className="text-[11px] opacity-90 mt-0.5 leading-relaxed">{agePhase.desc}</div>
                  </div>
                </div>

                <p className="text-[11px] text-[#A8C9B0]/70 font-medium">
                  Mifflin-St Jeor formula adjusts BMR by -5 kcal/day per year of age to reflect physiological metabolic changes.
                </p>
              </div>

              <div className="pt-2 space-y-2">
                <p className="text-xs text-center text-[#A8C9B0]/75 font-medium">
                  We use this information to calculate an accurate calorie goal for you.
                </p>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="w-full py-4 rounded-2xl font-black text-base bg-[#A8C9B0] text-[#0A0F0D] flex items-center justify-center gap-2 cursor-pointer hover:bg-[#bde2c6] transition-all"
                >
                  <span>Continue to Height</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Height - Dual Unit & Frame Baseline */}
          {step === 3 && (
            <div className="space-y-5 animate-fade-in">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="text-xs font-bold text-[#A8C9B0] hover:text-white flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back</span>
                </button>

                {/* Unit Switcher */}
                <div className="flex items-center bg-[#070D09] p-1 rounded-xl border border-[#A8C9B0]/25 text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => handleUnitChange('metric')}
                    className={`px-2.5 py-1 rounded-lg transition-all ${
                      unitSystem === 'metric' ? 'bg-[#A8C9B0] text-[#0A0F0D] font-black' : 'text-[#A8C9B0]'
                    }`}
                  >
                    cm
                  </button>
                  <button
                    type="button"
                    onClick={() => handleUnitChange('imperial')}
                    className={`px-2.5 py-1 rounded-lg transition-all ${
                      unitSystem === 'imperial' ? 'bg-[#A8C9B0] text-[#0A0F0D] font-black' : 'text-[#A8C9B0]'
                    }`}
                  >
                    ft / in
                  </button>
                </div>
              </div>

              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#16241B] text-[#A8C9B0] border border-[#A8C9B0]/30 text-xs font-bold mb-2">
                  <Scale className="w-3.5 h-3.5 text-[#A8C9B0]" />
                  <span>Skeletal Frame Capacity</span>
                </div>
                <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tight">What is your height?</h3>
                <p className="text-xs text-[#A8C9B0]/80 mt-1">
                  Height determines body surface area and sets the lower threshold for safe biological weight.
                </p>
              </div>

              <div className="p-6 rounded-3xl bg-[#111A14]/90 border border-[#A8C9B0]/25 text-center space-y-4">
                {unitSystem === 'metric' ? (
                  <>
                    <div className="flex items-center justify-center gap-4">
                      <button
                        type="button"
                        onClick={() =>
                          setFormData((prev) => ({ ...prev, heightCm: Math.max(130, (prev.heightCm || 178) - 1) }))
                        }
                        className="w-11 h-11 rounded-2xl bg-white/5 hover:bg-white/15 text-[#A8C9B0] hover:text-white border border-[#A8C9B0]/30 flex items-center justify-center transition-all cursor-pointer"
                      >
                        <Minus className="w-5 h-5" />
                      </button>

                      <div className="min-w-[170px]">
                        <div className="text-5xl sm:text-6xl font-black text-white font-mono">
                          {effectiveHeightCm}{' '}
                          <span className="text-lg font-bold text-[#A8C9B0] font-sans">cm</span>
                        </div>
                        <div className="text-xs font-semibold text-[#A8C9B0]/70 mt-1">
                          (~{Math.floor(Math.round(effectiveHeightCm / 2.54) / 12)} ft{' '}
                          {Math.round(effectiveHeightCm / 2.54) % 12} in)
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          setFormData((prev) => ({ ...prev, heightCm: Math.min(225, (prev.heightCm || 178) + 1) }))
                        }
                        className="w-11 h-11 rounded-2xl bg-white/5 hover:bg-white/15 text-[#A8C9B0] hover:text-white border border-[#A8C9B0]/30 flex items-center justify-center transition-all cursor-pointer"
                      >
                        <Plus className="w-5 h-5" />
                      </button>
                    </div>

                    <div className="space-y-1 pt-1">
                      <input
                        type="range"
                        min={130}
                        max={225}
                        value={effectiveHeightCm}
                        onChange={(e) => setFormData((prev) => ({ ...prev, heightCm: Number(e.target.value) }))}
                        className="w-full accent-[#A8C9B0] cursor-pointer h-2 bg-white/10 rounded-lg"
                      />
                      <div className="flex justify-between text-[10px] font-mono text-[#A8C9B0]/60">
                        <span>130 cm</span>
                        <span>175 cm</span>
                        <span>225 cm</span>
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="min-w-[170px]">
                      <div className="text-5xl sm:text-6xl font-black text-white font-mono">
                        {heightFeet}' {heightInches}"
                      </div>
                      <div className="text-xs font-semibold text-[#A8C9B0]/70 mt-1">
                        (~{effectiveHeightCm} cm)
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 pt-2">
                      <div className="p-3 rounded-2xl bg-[#09110D] border border-[#A8C9B0]/20 space-y-2">
                        <label className="text-xs font-bold text-[#A8C9B0] uppercase">Feet</label>
                        <div className="flex items-center justify-between">
                          <button
                            type="button"
                            onClick={() => setHeightFeet((f) => Math.max(4, f - 1))}
                            className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/15 text-white flex items-center justify-center"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="text-2xl font-mono font-black text-white">{heightFeet} ft</span>
                          <button
                            type="button"
                            onClick={() => setHeightFeet((f) => Math.min(7, f + 1))}
                            className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/15 text-white flex items-center justify-center"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="p-3 rounded-2xl bg-[#09110D] border border-[#A8C9B0]/20 space-y-2">
                        <label className="text-xs font-bold text-[#A8C9B0] uppercase">Inches</label>
                        <div className="flex items-center justify-between">
                          <button
                            type="button"
                            onClick={() => setHeightInches((i) => Math.max(0, i - 1))}
                            className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/15 text-white flex items-center justify-center"
                          >
                            <Minus className="w-4 h-4" />
                          </button>
                          <span className="text-2xl font-mono font-black text-white">{heightInches} in</span>
                          <button
                            type="button"
                            onClick={() => setHeightInches((i) => Math.min(11, i + 1))}
                            className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/15 text-white flex items-center justify-center"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </>
                )}

                <div className="p-3 rounded-2xl bg-[#09110D] border border-[#A8C9B0]/20 text-[11px] text-[#A8C9B0]/90 text-left">
                  <span>Height contributes </span>
                  <span className="font-bold text-white font-mono">+{(effectiveHeightCm * 6.25).toFixed(0)} kcal</span>
                  <span> to your baseline BMR under the clinical Mifflin-St Jeor model.</span>
                </div>
              </div>

              <div className="pt-2 space-y-2">
                <p className="text-xs text-center text-[#A8C9B0]/75 font-medium">
                  We use this information to calculate an accurate calorie goal for you.
                </p>
                <button
                  type="button"
                  onClick={() => setStep(4)}
                  className="w-full py-4 rounded-2xl font-black text-base bg-[#A8C9B0] text-[#0A0F0D] flex items-center justify-center gap-2 cursor-pointer hover:bg-[#bde2c6] transition-all"
                >
                  <span>Continue to Weight</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: Current Weight - Informational Bar with Full Clinical BMI Spectrum */}
          {step === 4 && (
            <div className="space-y-5 animate-fade-in">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="text-xs font-bold text-[#A8C9B0] hover:text-white flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back</span>
                </button>

                {/* Unit Switcher */}
                <div className="flex items-center bg-[#070D09] p-1 rounded-xl border border-[#A8C9B0]/25 text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => handleUnitChange('metric')}
                    className={`px-2.5 py-1 rounded-lg transition-all ${
                      unitSystem === 'metric' ? 'bg-[#A8C9B0] text-[#0A0F0D] font-black' : 'text-[#A8C9B0]'
                    }`}
                  >
                    kg
                  </button>
                  <button
                    type="button"
                    onClick={() => handleUnitChange('imperial')}
                    className={`px-2.5 py-1 rounded-lg transition-all ${
                      unitSystem === 'imperial' ? 'bg-[#A8C9B0] text-[#0A0F0D] font-black' : 'text-[#A8C9B0]'
                    }`}
                  >
                    lbs
                  </button>
                </div>
              </div>

              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#16241B] text-[#A8C9B0] border border-[#A8C9B0]/30 text-xs font-bold mb-2">
                  <Scale className="w-3.5 h-3.5 text-[#A8C9B0]" />
                  <span>Clinical Body Composition</span>
                </div>
                <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tight">What is your current weight?</h3>
                <p className="text-xs text-[#A8C9B0]/80 mt-1">
                  Current mass establishes your active baseline BMR, daily energy requirements, and protein floors.
                </p>
              </div>

              <div className="p-6 rounded-3xl bg-[#111A14]/90 border border-[#A8C9B0]/25 text-center space-y-4">
                {/* Stepper and Number Display */}
                <div className="flex items-center justify-center gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      if (unitSystem === 'metric') {
                        setFormData((prev) => ({ ...prev, weightKg: Math.max(40, (prev.weightKg || 78) - 1) }));
                      } else {
                        setWeightLbs((w) => Math.max(88, w - 1));
                      }
                    }}
                    className="w-11 h-11 rounded-2xl bg-white/5 hover:bg-white/15 text-[#A8C9B0] hover:text-white border border-[#A8C9B0]/30 flex items-center justify-center transition-all cursor-pointer"
                  >
                    <Minus className="w-5 h-5" />
                  </button>

                  <div className="min-w-[170px]">
                    <div className="text-5xl sm:text-6xl font-black text-white font-mono">
                      {unitSystem === 'metric' ? effectiveWeightKg : weightLbs}{' '}
                      <span className="text-lg font-bold text-[#A8C9B0] font-sans">
                        {unitSystem === 'metric' ? 'kg' : 'lbs'}
                      </span>
                    </div>
                    <div className="text-xs font-semibold text-[#A8C9B0]/70 mt-1">
                      {unitSystem === 'metric'
                        ? `(~${Math.round(effectiveWeightKg * 2.20462)} lbs)`
                        : `(~${(weightLbs * 0.453592).toFixed(1)} kg)`}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (unitSystem === 'metric') {
                        setFormData((prev) => ({ ...prev, weightKg: Math.min(200, (prev.weightKg || 78) + 1) }));
                      } else {
                        setWeightLbs((w) => Math.min(440, w + 1));
                      }
                    }}
                    className="w-11 h-11 rounded-2xl bg-white/5 hover:bg-white/15 text-[#A8C9B0] hover:text-white border border-[#A8C9B0]/30 flex items-center justify-center transition-all cursor-pointer"
                  >
                    <Plus className="w-5 h-5" />
                  </button>
                </div>

                {/* Range Slider */}
                <div className="space-y-1 pt-1">
                  <input
                    type="range"
                    min={unitSystem === 'metric' ? 40 : 88}
                    max={unitSystem === 'metric' ? 200 : 440}
                    value={unitSystem === 'metric' ? effectiveWeightKg : weightLbs}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      if (unitSystem === 'metric') {
                        setFormData((prev) => ({ ...prev, weightKg: val }));
                      } else {
                        setWeightLbs(val);
                      }
                    }}
                    className="w-full accent-[#A8C9B0] cursor-pointer h-2 bg-white/10 rounded-lg"
                  />
                  <div className="flex justify-between text-[10px] font-mono text-[#A8C9B0]/60">
                    <span>{unitSystem === 'metric' ? '40 kg' : '88 lbs'}</span>
                    <span>{unitSystem === 'metric' ? '120 kg' : '265 lbs'}</span>
                    <span>{unitSystem === 'metric' ? '200 kg' : '440 lbs'}</span>
                  </div>
                </div>

                {/* Informational Clinical BMI Bar & Gauge */}
                <div className="p-4 rounded-2xl bg-[#09110D] border border-[#A8C9B0]/25 space-y-2.5 text-left">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Scale className="w-4 h-4 text-[#A8C9B0]" />
                      <span className="text-xs font-black uppercase tracking-wider text-white">
                        Body Mass Index (BMI)
                      </span>
                    </div>
                    <div className={`px-2.5 py-0.5 rounded-full text-xs font-black border ${currentBmiCat.badgeClass}`}>
                      {currentBmiCat.label}
                    </div>
                  </div>

                  <div className="flex items-baseline justify-between">
                    <span className="text-2xl font-black font-mono text-white">
                      {currentBmi} <span className="text-xs font-normal text-[#A8C9B0]">BMI</span>
                    </span>
                    <span className="text-[11px] text-[#A8C9B0]/80">Clinical Healthy Floor: 18.5 – 24.9</span>
                  </div>

                  {/* 4-Segmented Visual Spectrum Bar with needle indicator */}
                  <div className="relative pt-1 pb-1">
                    <div className="h-3 rounded-full overflow-hidden flex bg-white/10 w-full gap-0.5">
                      <div className="h-full bg-amber-500/50 w-[14%]" title="Underweight (<18.5)" />
                      <div
                        className="h-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.6)] w-[26%]"
                        title="Normal (18.5-24.9)"
                      />
                      <div className="h-full bg-yellow-400/70 w-[20%]" title="Overweight (25-29.9)" />
                      <div className="h-full bg-rose-500/50 w-[40%]" title="Obese (30+)" />
                    </div>
                    {/* Needle Indicator Marker */}
                    <div
                      className="absolute top-0 -mt-1 w-2.5 h-5 bg-white rounded-full shadow-[0_0_8px_rgba(255,255,255,0.9)] transition-all duration-150 -translate-x-1/2 border border-black/40 pointer-events-none"
                      style={{ left: `${bmiBarPercent}%` }}
                    />
                  </div>

                  <div className="flex justify-between text-[9px] font-mono text-[#A8C9B0]/70">
                    <span>Underweight (&lt;18.5)</span>
                    <span className="font-bold text-emerald-400">Normal (18.5–24.9)</span>
                    <span>Overweight (25–29.9)</span>
                    <span>Obese (30+)</span>
                  </div>

                  <div className="pt-2 border-t border-[#A8C9B0]/15 text-[11px] text-[#A8C9B0]/90 flex items-center justify-between">
                    <span>Baseline Organ Energy (BMR):</span>
                    <span className="font-mono font-bold text-white">~{bmr.toLocaleString()} kcal/day</span>
                  </div>
                </div>
              </div>

              <div className="pt-2 space-y-2">
                <p className="text-xs text-center text-[#A8C9B0]/75 font-medium">
                  We use this information to calculate an accurate calorie goal for you.
                </p>
                <button
                  type="button"
                  onClick={() => setStep(5)}
                  className="w-full py-4 rounded-2xl font-black text-base bg-[#A8C9B0] text-[#0A0F0D] flex items-center justify-center gap-2 cursor-pointer hover:bg-[#bde2c6] transition-all"
                >
                  <span>Continue to Goal Weight</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 5: Goal Weight - Informational Target, Trajectory & WHO Guardrails */}
          {step === 5 && (
            <div className="space-y-5 animate-fade-in">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setStep(4)}
                  className="text-xs font-bold text-[#A8C9B0] hover:text-white flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back</span>
                </button>

                {/* Unit Switcher */}
                <div className="flex items-center bg-[#070D09] p-1 rounded-xl border border-[#A8C9B0]/25 text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => handleUnitChange('metric')}
                    className={`px-2.5 py-1 rounded-lg transition-all ${
                      unitSystem === 'metric' ? 'bg-[#A8C9B0] text-[#0A0F0D] font-black' : 'text-[#A8C9B0]'
                    }`}
                  >
                    kg
                  </button>
                  <button
                    type="button"
                    onClick={() => handleUnitChange('imperial')}
                    className={`px-2.5 py-1 rounded-lg transition-all ${
                      unitSystem === 'imperial' ? 'bg-[#A8C9B0] text-[#0A0F0D] font-black' : 'text-[#A8C9B0]'
                    }`}
                  >
                    lbs
                  </button>
                </div>
              </div>

              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#16241B] text-[#A8C9B0] border border-[#A8C9B0]/30 text-xs font-bold mb-2">
                  <Trophy className="w-3.5 h-3.5 text-[#A8C9B0]" />
                  <span>Goal Architecture & Timeline</span>
                </div>
                <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tight">What is your target goal weight?</h3>
                <p className="text-xs text-[#A8C9B0]/80 mt-1">
                  Your target defines caloric deficit requirements and is guarded by WHO minimum safety standards.
                </p>
              </div>

              <div className="p-6 rounded-3xl bg-[#111A14]/90 border border-[#A8C9B0]/25 text-center space-y-4">
                {/* Stepper and Number Display */}
                <div className="flex items-center justify-center gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      if (unitSystem === 'metric') {
                        setFormData((prev) => ({
                          ...prev,
                          goalWeightKg: Math.max(35, (prev.goalWeightKg || 73) - 1),
                        }));
                      } else {
                        setGoalWeightLbs((w) => Math.max(77, w - 1));
                      }
                    }}
                    className="w-11 h-11 rounded-2xl bg-white/5 hover:bg-white/15 text-[#A8C9B0] hover:text-white border border-[#A8C9B0]/30 flex items-center justify-center transition-all cursor-pointer"
                  >
                    <Minus className="w-5 h-5" />
                  </button>

                  <div className="min-w-[170px]">
                    <div className="text-5xl sm:text-6xl font-black text-white font-mono">
                      {unitSystem === 'metric' ? effectiveGoalWeightKg : goalWeightLbs}{' '}
                      <span className="text-lg font-bold text-[#A8C9B0] font-sans">
                        {unitSystem === 'metric' ? 'kg' : 'lbs'}
                      </span>
                    </div>
                    <div className="text-xs font-semibold text-[#A8C9B0]/70 mt-1">
                      {unitSystem === 'metric'
                        ? `(~${Math.round(effectiveGoalWeightKg * 2.20462)} lbs)`
                        : `(~${(goalWeightLbs * 0.453592).toFixed(1)} kg)`}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (unitSystem === 'metric') {
                        setFormData((prev) => ({
                          ...prev,
                          goalWeightKg: Math.min(180, (prev.goalWeightKg || 73) + 1),
                        }));
                      } else {
                        setGoalWeightLbs((w) => Math.min(396, w + 1));
                      }
                    }}
                    className="w-11 h-11 rounded-2xl bg-white/5 hover:bg-white/15 text-[#A8C9B0] hover:text-white border border-[#A8C9B0]/30 flex items-center justify-center transition-all cursor-pointer"
                  >
                    <Plus className="w-5 h-5" />
                  </button>
                </div>

                {/* Range Slider */}
                <div className="space-y-1 pt-1">
                  <input
                    type="range"
                    min={unitSystem === 'metric' ? 35 : 77}
                    max={unitSystem === 'metric' ? 180 : 396}
                    value={unitSystem === 'metric' ? effectiveGoalWeightKg : goalWeightLbs}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      if (unitSystem === 'metric') {
                        setFormData((prev) => ({ ...prev, goalWeightKg: val }));
                      } else {
                        setGoalWeightLbs(val);
                      }
                    }}
                    className="w-full accent-[#A8C9B0] cursor-pointer h-2 bg-white/10 rounded-lg"
                  />
                  <div className="flex justify-between text-[10px] font-mono text-[#A8C9B0]/60">
                    <span>{unitSystem === 'metric' ? '35 kg' : '77 lbs'}</span>
                    <span>{unitSystem === 'metric' ? '100 kg' : '220 lbs'}</span>
                    <span>{unitSystem === 'metric' ? '180 kg' : '396 lbs'}</span>
                  </div>
                </div>

                {/* Trajectory Breakdown Grid */}
                <div className="grid grid-cols-2 gap-2.5 text-left">
                  <div className="p-3 rounded-xl bg-[#09110D] border border-[#A8C9B0]/20">
                    <div className="text-[10px] uppercase font-bold text-[#A8C9B0]">Target Trajectory</div>
                    <div className="text-sm font-black text-white font-mono mt-0.5">
                      {effectiveGoalWeightKg < effectiveWeightKg
                        ? `-${weightDeltaKg.toFixed(1)} kg (-${Math.round(weightDeltaKg * 2.20462)} lbs)`
                        : effectiveGoalWeightKg > effectiveWeightKg
                        ? `+${weightDeltaKg.toFixed(1)} kg (+${Math.round(weightDeltaKg * 2.20462)} lbs)`
                        : 'Maintain Equilibrium'}
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-[#09110D] border border-[#A8C9B0]/20">
                    <div className="text-[10px] uppercase font-bold text-[#A8C9B0]">Projected Goal BMI</div>
                    <div className="text-sm font-black text-white font-mono mt-0.5">
                      {goalBmi}{' '}
                      <span className="text-[10px] font-normal text-[#A8C9B0]">
                        ({goalBmiCat.label})
                      </span>
                    </div>
                  </div>
                </div>

                {/* Estimated Journey Duration */}
                {weightDeltaKg > 0 && (
                  <div className="p-3 rounded-xl bg-[#111A14] border border-[#A8C9B0]/25 text-left flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs font-bold text-white">
                      <Calendar className="w-4 h-4 text-[#A8C9B0]" />
                      <span>Estimated Journey Duration</span>
                    </div>
                    <span className="font-mono font-bold text-xs text-[#A8C9B0]">
                      ~{estimatedWeeks} weeks
                    </span>
                  </div>
                )}

                {/* Clinical Safety Floor Guardrail */}
                {isGoalUnderweight ? (
                  <div className="p-3.5 rounded-2xl bg-amber-950/70 border border-amber-500/40 text-amber-200 text-xs flex items-start gap-2.5 text-left animate-fade-in">
                    <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-amber-300">Clinical Safety Floor: </span>
                      The lowest safe weight for your height is {minSafeWeightKg} kg ({minSafeWeightLbs} lbs) based on WHO BMI 18.5. Fitbymacro enforces clinical guardrails to protect bone density and hormonal health.
                    </div>
                  </div>
                ) : (
                  <div className="p-2.5 rounded-xl bg-[#111A14] border border-[#A8C9B0]/25 text-[#A8C9B0] text-xs flex items-center justify-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#A8C9B0]" />
                    <span>Medically safe goal range (BMI ≥ 18.5)</span>
                  </div>
                )}
              </div>

              <div className="pt-2 space-y-2">
                <p className="text-xs text-center text-[#A8C9B0]/75 font-medium">
                  We use this information to calculate an accurate calorie goal for you.
                </p>
                <button
                  type="button"
                  onClick={() => setStep(6)}
                  className="w-full py-4 rounded-2xl font-black text-base bg-[#A8C9B0] text-[#0A0F0D] flex items-center justify-center gap-2 cursor-pointer hover:bg-[#bde2c6] transition-all"
                >
                  <span>Continue to Activity</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 6: Activity Level - With Live TDEE Previews */}
          {step === 6 && (
            <div className="space-y-4 animate-fade-in">
              <button
                type="button"
                onClick={() => setStep(5)}
                className="text-xs font-bold text-[#A8C9B0] hover:text-white flex items-center gap-1 cursor-pointer transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>

              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#16241B] text-[#A8C9B0] border border-[#A8C9B0]/30 text-xs font-bold mb-2">
                  <Activity className="w-3.5 h-3.5 text-[#A8C9B0]" />
                  <span>TDEE Energy Multipliers</span>
                </div>
                <h3 className="text-2xl font-black text-white">Daily activity level?</h3>
                <p className="text-xs text-[#A8C9B0]/80 mt-1">
                  Select your routine to calculate your total maintenance burn above resting BMR (~{bmr} kcal).
                </p>
              </div>

              <div className="space-y-2.5">
                {[
                  {
                    id: 'sedentary' as ActivityLevel,
                    title: 'Sedentary (1.20x BMR)',
                    desc: 'Desk job, minimal daily movement, under 5k steps',
                    tdeeVal: Math.round(bmr * 1.2),
                  },
                  {
                    id: 'lightly_active' as ActivityLevel,
                    title: 'Lightly Active (1.375x BMR)',
                    desc: 'Light exercise 1-3 days/week, daily walks',
                    tdeeVal: Math.round(bmr * 1.375),
                  },
                  {
                    id: 'active' as ActivityLevel,
                    title: 'Active (1.55x BMR)',
                    desc: 'Moderate exercise 3-5 days/week, gym or running',
                    tdeeVal: Math.round(bmr * 1.55),
                  },
                  {
                    id: 'very_active' as ActivityLevel,
                    title: 'Very Active (1.725x BMR)',
                    desc: 'Hard exercise 6-7 days/week, athletic training',
                    tdeeVal: Math.round(bmr * 1.725),
                  },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setFormData((prev) => ({ ...prev, activityLevel: item.id }))}
                    className={`w-full p-4 rounded-2xl border text-left transition-all cursor-pointer flex items-center justify-between ${
                      formData.activityLevel === item.id
                        ? 'bg-[#18261E] border-[#A8C9B0] text-white ring-1 ring-[#A8C9B0]/40'
                        : 'bg-[#111A14]/70 border-[#A8C9B0]/20 text-white/80 hover:border-[#A8C9B0]/40'
                    }`}
                  >
                    <div>
                      <div className="font-bold text-sm text-white">{item.title}</div>
                      <div className="text-xs text-[#A8C9B0]/70 mt-0.5">{item.desc}</div>
                    </div>
                    <div className="text-right shrink-0 ml-3">
                      <div className="text-xs font-mono font-bold text-[#A8C9B0]">~{item.tdeeVal} kcal</div>
                      <div className="text-[10px] text-white/50">Maintenance</div>
                    </div>
                  </button>
                ))}
              </div>

              <div className="pt-2 space-y-2">
                <p className="text-xs text-center text-[#A8C9B0]/75 font-medium">
                  We use this information to calculate an accurate calorie goal for you.
                </p>
                <button
                  type="button"
                  onClick={() => setStep(7)}
                  className="w-full py-4 rounded-2xl font-black text-base bg-[#A8C9B0] text-[#0A0F0D] flex items-center justify-center gap-2 cursor-pointer hover:bg-[#bde2c6] transition-all"
                >
                  <span>Continue to Pace</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 7: Pace - With Deficit & Calorie Outcome Previews */}
          {step === 7 && (
            <div className="space-y-4 animate-fade-in">
              <button
                type="button"
                onClick={() => setStep(6)}
                className="text-xs font-bold text-[#A8C9B0] hover:text-white flex items-center gap-1 cursor-pointer transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>

              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#16241B] text-[#A8C9B0] border border-[#A8C9B0]/30 text-xs font-bold mb-2">
                  <Flame className="w-3.5 h-3.5 text-[#A8C9B0]" />
                  <span>Caloric Deficit Rate</span>
                </div>
                <h3 className="text-2xl font-black text-white">Target pace of change?</h3>
                <p className="text-xs text-[#A8C9B0]/80 mt-1">
                  Adjust your weekly rate. 1 lb of fat equals ~3,500 kcal (500 kcal daily adjustment).
                </p>
              </div>

              <div className="space-y-2.5">
                {[
                  {
                    id: 'slow_healthy' as WeightLossPace,
                    pounds: -0.5,
                    title: 'Slow & Sustainable (-0.5 lb/wk)',
                    desc: 'Gentle -250 kcal/day deficit. Best for compliance & energy.',
                    targetPreview: Math.max(1200, Math.round(tdee - 250)),
                  },
                  {
                    id: 'moderate' as WeightLossPace,
                    pounds: -1.0,
                    title: 'Moderate Standard (-1.0 lb/wk)',
                    desc: 'Optimal -500 kcal/day deficit. Standard clinical fat-loss pace.',
                    targetPreview: Math.max(1200, Math.round(tdee - 500)),
                  },
                  {
                    id: 'fast' as WeightLossPace,
                    pounds: -1.5,
                    title: 'Accelerated (-1.5 lb/wk)',
                    desc: 'Aggressive -750 kcal/day deficit. For dedicated, active individuals.',
                    targetPreview: Math.max(1200, Math.round(tdee - 750)),
                  },
                  {
                    id: 'maintain' as WeightLossPace,
                    pounds: 0,
                    title: 'Maintain Equilibrium (0 lb/wk)',
                    desc: '0 kcal adjustment. Maintain current weight while recompositioning.',
                    targetPreview: Math.round(tdee),
                  },
                ].map((pace) => (
                  <button
                    key={pace.id}
                    type="button"
                    onClick={() =>
                      setFormData((prev) => ({
                        ...prev,
                        weightLossPace: pace.id,
                        weeklyPoundsChange: pace.pounds,
                      }))
                    }
                    className={`w-full p-4 rounded-2xl border text-left transition-all cursor-pointer flex items-center justify-between ${
                      formData.weightLossPace === pace.id
                        ? 'bg-[#18261E] border-[#A8C9B0] text-white ring-1 ring-[#A8C9B0]/40'
                        : 'bg-[#111A14]/70 border-[#A8C9B0]/20 text-white/80 hover:border-[#A8C9B0]/40'
                    }`}
                  >
                    <div>
                      <div className="font-bold text-sm text-white">{pace.title}</div>
                      <div className="text-xs text-[#A8C9B0]/70 mt-0.5">{pace.desc}</div>
                    </div>
                    <div className="text-right shrink-0 ml-3">
                      <div className="text-xs font-mono font-bold text-[#A8C9B0]">
                        ~{pace.targetPreview} kcal
                      </div>
                      <div className="text-[10px] text-white/50">Target Intake</div>
                    </div>
                  </button>
                ))}
              </div>

              <div className="pt-2 space-y-2">
                <p className="text-xs text-center text-[#A8C9B0]/75 font-medium">
                  We use this information to calculate an accurate calorie goal for you.
                </p>
                <button
                  type="button"
                  onClick={() => setStep(8)}
                  className="w-full py-4 rounded-2xl font-black text-base bg-[#A8C9B0] text-[#0A0F0D] flex items-center justify-center gap-2 cursor-pointer hover:bg-[#bde2c6] transition-all"
                >
                  <span>Continue to {activeProvider.name} Setup</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 8: Name, Phone & Telegram Verification Trigger (Step 2 of exact user flow) */}
          {step === 8 && (
            <div className="space-y-5 animate-fade-in">
              <button
                type="button"
                onClick={() => setStep(7)}
                className="text-xs font-bold text-[#A8C9B0] hover:text-white flex items-center gap-1 cursor-pointer transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>

              <div>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#16241B] text-[#A8C9B0] border border-[#A8C9B0]/30 text-xs font-bold mb-2">
                  <Sparkles className="w-3.5 h-3.5 text-[#A8C9B0]" />
                  <span>{activeProvider.badgeLabel}</span>
                </div>
                <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tight">Your Macro Plan is Ready</h3>
                <p className="text-xs text-[#A8C9B0]/80 mt-1">
                  Enter your name and phone number to connect with our {activeProvider.name} bot and get your 4-digit code.
                </p>
              </div>

              {/* Calculated Metrics & Daily Macro Protocol Card */}
              <div className="p-4 rounded-2xl bg-[#09110D] border border-[#A8C9B0]/25 space-y-3">
                <div className="flex items-center justify-between border-b border-[#A8C9B0]/15 pb-2.5">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-[#192A20] text-[#A8C9B0] flex items-center justify-center shrink-0">
                      <Flame className="w-4 h-4 text-[#A8C9B0]" />
                    </div>
                    <div>
                      <div className="text-[10px] uppercase font-bold text-[#A8C9B0]">Target Calories</div>
                      <div className="text-lg font-black text-white font-mono leading-none">
                        {targetCalories.toLocaleString()} <span className="text-xs font-normal text-[#A8C9B0]">kcal/day</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#142218] text-[#A8C9B0] border border-[#A8C9B0]/30">
                      TDEE ~{tdee} kcal
                    </span>
                  </div>
                </div>

                <div>
                  <div className="text-[10px] uppercase font-bold tracking-wider text-[#A8C9B0] mb-2 flex items-center gap-1.5">
                    <Activity className="w-3.5 h-3.5 text-[#A8C9B0]" />
                    <span>Daily Macro Targets</span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div className="p-2.5 rounded-xl bg-[#111A14] border border-[#A8C9B0]/20 text-center">
                      <div className="text-[10px] uppercase font-semibold text-[#A8C9B0]">Protein</div>
                      <div className="text-base font-black text-white font-mono mt-0.5">
                        {targetProteinGrams}<span className="text-xs font-normal text-[#A8C9B0]">g</span>
                      </div>
                      <div className="text-[9px] text-[#A8C9B0]/60 font-mono mt-0.5">
                        {Math.round(targetProteinGrams * 4)} kcal
                      </div>
                    </div>

                    <div className="p-2.5 rounded-xl bg-[#111A14] border border-[#A8C9B0]/20 text-center">
                      <div className="text-[10px] uppercase font-semibold text-[#A8C9B0]">Carbs</div>
                      <div className="text-base font-black text-white font-mono mt-0.5">
                        {targetCarbsGrams}<span className="text-xs font-normal text-[#A8C9B0]">g</span>
                      </div>
                      <div className="text-[9px] text-[#A8C9B0]/60 font-mono mt-0.5">
                        {Math.round(targetCarbsGrams * 4)} kcal
                      </div>
                    </div>

                    <div className="p-2.5 rounded-xl bg-[#111A14] border border-[#A8C9B0]/20 text-center">
                      <div className="text-[10px] uppercase font-semibold text-[#A8C9B0]">Fats</div>
                      <div className="text-base font-black text-white font-mono mt-0.5">
                        {targetFatsGrams}<span className="text-xs font-normal text-[#A8C9B0]">g</span>
                      </div>
                      <div className="text-[9px] text-[#A8C9B0]/60 font-mono mt-0.5">
                        {Math.round(targetFatsGrams * 9)} kcal
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Contact Information Fields */}
              <div className="p-5 rounded-2xl bg-[#111A14]/90 border border-[#A8C9B0]/25 space-y-4">
                <div>
                  <label className="block text-xs font-black text-[#A8C9B0] uppercase mb-1">Your Full Name</label>
                  <div className="relative">
                    <User className="w-4 h-4 text-[#A8C9B0] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => {
                        setFormData((prev) => ({ ...prev, name: e.target.value.replace(/[^a-zA-Z\s'-]/g, '') }));
                        if (errors.name) setErrors((prev) => ({ ...prev, name: '' }));
                      }}
                      placeholder="e.g. Alex Morgan"
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#A8C9B0]/30 bg-[#080E0B] text-sm text-white font-bold focus:outline-none focus:border-[#A8C9B0]"
                    />
                  </div>
                  {errors.name && <p className="text-xs text-rose-400 mt-1">{errors.name}</p>}
                </div>

                <div>
                  <label className="block text-xs font-black text-[#A8C9B0] uppercase mb-1">Phone Number</label>
                  <div className="flex gap-2">
                    <select
                      value={formData.phoneCountryCode}
                      onChange={(e) => setFormData((prev) => ({ ...prev, phoneCountryCode: e.target.value }))}
                      className="px-2 py-3 rounded-xl border border-[#A8C9B0]/30 bg-[#080E0B] text-xs font-black text-white"
                    >
                      <option value="+1">+1 (US/CA)</option>
                      <option value="+44">+44 (UK)</option>
                      <option value="+972">+972 (IL)</option>
                      <option value="+49">+49 (DE)</option>
                      <option value="+33">+33 (FR)</option>
                      <option value="+61">+61 (AU)</option>
                    </select>
                    <div className="relative flex-1">
                      <Phone className="w-4 h-4 text-[#A8C9B0] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="tel"
                        required
                        value={formData.phoneNumber}
                        onChange={(e) => {
                          setFormData((prev) => ({ ...prev, phoneNumber: e.target.value.replace(/\D/g, '') }));
                          if (errors.phoneNumber) setErrors((prev) => ({ ...prev, phoneNumber: '' }));
                        }}
                        placeholder="5551234567"
                        className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#A8C9B0]/30 bg-[#080E0B] text-sm text-white font-mono font-bold focus:outline-none focus:border-[#A8C9B0]"
                      />
                    </div>
                  </div>
                  {errors.phoneNumber && <p className="text-xs text-rose-400 mt-1">{errors.phoneNumber}</p>}
                </div>
              </div>

              {/* Telegram Verification Trigger Button */}
              <div className="space-y-2.5">
                <p className="text-xs text-center text-[#A8C9B0]/75 font-medium">
                  We use this information to calculate an accurate calorie goal for you.
                </p>
                <button
                  type="button"
                  onClick={handleTriggerBotLink}
                  className="w-full py-4 rounded-2xl font-black text-base text-white transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg active:scale-[0.99] hover:opacity-95"
                  style={{ backgroundColor: activeProvider.brandColor }}
                >
                  <MessageSquare className="w-5 h-5 fill-white/20" />
                  <span>{activeProvider.buttonLabel}</span>
                  <ExternalLink className="w-4 h-4 ml-1 opacity-80" />
                </button>
                <p className="text-[11px] text-center text-[#A8C9B0]/80">
                  {activeProvider.triggerSubtitle}
                </p>
              </div>

              {/* Shortcut if user already triggered bot */}
              <div className="text-center pt-1 border-t border-[#A8C9B0]/15">
                <button
                  type="button"
                  onClick={handleSkipToCodeInput}
                  className="text-xs font-semibold text-[#A8C9B0] hover:text-white transition-colors cursor-pointer inline-flex items-center gap-1.5 py-1"
                >
                  <span>Already requested your code? Enter it here</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 9: 4-Digit Code Input & Verification (Step 3 & 4 of exact user flow) */}
          {step === 9 && (
            <div className="space-y-6 text-center animate-fade-in">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setStep(8)}
                  className="text-xs font-bold text-[#A8C9B0] hover:text-white flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Edit Name/Phone</span>
                </button>

                <span className="text-[11px] font-mono text-[#A8C9B0]/80">
                  Phone: {fullPhoneClean}
                </span>
              </div>

              <div className="w-16 h-16 rounded-3xl bg-[#16241B] border border-[#A8C9B0]/40 text-[#A8C9B0] flex items-center justify-center mx-auto shadow-[0_0_35px_rgba(168,201,176,0.35)]">
                <Key className="w-8 h-8 text-[#A8C9B0]" />
              </div>

              <div>
                <span className="text-xs font-black uppercase tracking-widest text-[#A8C9B0]">Step 2 of 2</span>
                <h3 className="text-2xl font-black text-white mt-1">{activeProvider.verificationHeader}</h3>
                <p className="text-xs text-[#A8C9B0]/80 mt-1.5 max-w-md mx-auto">
                  {activeProvider.verificationSubheader}
                </p>
              </div>

              {/* Bot Re-open Button if needed */}
              <div className="flex justify-center">
                <a
                  href={botDeepLinkUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white transition-all hover:opacity-90 shadow"
                  style={{ backgroundColor: activeProvider.brandColor }}
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  <span>Re-open {activeProvider.name} Bot</span>
                  <ExternalLink className="w-3 h-3 opacity-80" />
                </a>
              </div>

              {/* Compact Daily Macro Blueprint Preview */}
              <div className="p-3 rounded-2xl bg-[#09110D] border border-[#A8C9B0]/20 flex items-center justify-around text-center max-w-sm mx-auto">
                <div>
                  <div className="text-[9px] uppercase font-bold text-[#A8C9B0]">Daily Goal</div>
                  <div className="text-sm font-black text-white font-mono">{targetCalories} <span className="text-[10px] text-[#A8C9B0] font-normal">kcal</span></div>
                </div>
                <div className="h-6 w-px bg-white/10" />
                <div>
                  <div className="text-[9px] uppercase font-bold text-[#A8C9B0]">Protein</div>
                  <div className="text-sm font-black text-white font-mono">{targetProteinGrams}g</div>
                </div>
                <div className="h-6 w-px bg-white/10" />
                <div>
                  <div className="text-[9px] uppercase font-bold text-[#A8C9B0]">Carbs</div>
                  <div className="text-sm font-black text-white font-mono">{targetCarbsGrams}g</div>
                </div>
                <div className="h-6 w-px bg-white/10" />
                <div>
                  <div className="text-[9px] uppercase font-bold text-[#A8C9B0]">Fats</div>
                  <div className="text-sm font-black text-white font-mono">{targetFatsGrams}g</div>
                </div>
              </div>

              {/* 4-Digit Code Input Form */}
              <form onSubmit={handleVerifyOtpCode} className="space-y-4 pt-2 border-t border-[#A8C9B0]/20">
                <div>
                  <label className="block text-xs font-bold text-[#A8C9B0] uppercase mb-2">
                    {activeProvider.codeInstruction}
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={4}
                    placeholder="• • • •"
                    value={otpCode}
                    onChange={(e) => {
                      setOtpCode(e.target.value.replace(/\D/g, ''));
                      if (otpError) setOtpError('');
                    }}
                    className="w-full max-w-xs mx-auto block bg-[#080E0B] border border-[#A8C9B0]/30 rounded-2xl py-3.5 text-center text-3xl font-mono font-black tracking-[0.6em] text-white focus:outline-none focus:border-[#A8C9B0] focus:ring-2 focus:ring-[#A8C9B0]/20"
                    required
                    autoFocus
                  />
                  {otpError && (
                    <p className="text-xs text-rose-400 mt-2 font-bold flex items-center justify-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>{otpError}</span>
                    </p>
                  )}
                </div>

                {isVerifiedSuccess ? (
                  <div className="py-4 px-6 rounded-2xl bg-emerald-950/70 border border-emerald-500/40 text-emerald-300 font-bold flex items-center justify-center gap-2 animate-fade-in">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                    <span>Verified! Opening your personal dashboard...</span>
                  </div>
                ) : (
                  <button
                    type="submit"
                    disabled={isVerifyingOtp || otpCode.trim().length !== 4}
                    className="w-full py-4 rounded-2xl font-black text-base text-[#0A0F0D] bg-[#A8C9B0] hover:bg-[#bde2c6] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    {isVerifyingOtp ? (
                      <span className="flex items-center gap-2">
                        <span className="w-4 h-4 border-2 border-[#0A0F0D] border-t-transparent rounded-full animate-spin" />
                        <span>Verifying & Creating Profile...</span>
                      </span>
                    ) : (
                      <>
                        <span>Verify & Open Dashboard</span>
                        <CheckCircle2 className="w-5 h-5 text-[#0A0F0D]" />
                      </>
                    )}
                  </button>
                )}
              </form>

              <div className="flex items-center justify-center gap-2 text-xs text-[#A8C9B0]/80">
                <ShieldCheck className="w-4 h-4 text-[#A8C9B0]" />
                <span>{activeProvider.securityNotice}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};