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
  const [step, setStep] = useState<number>(1);
  const [unitSystem, setUnitSystem] = useState<'metric' | 'imperial'>('metric');
  const [generatedToken, setGeneratedToken] = useState<string>('demo_user');
  const [registeredWhatsappLink, setRegisteredWhatsappLink] = useState<string>('');
  const [verificationCode, setVerificationCode] = useState<string>('');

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
  const { targetCalories, dailyAdjustment } = calculateGoalCalories(tdee, weeklyPounds);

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

  // Time to goal estimation
  const weightDeltaKg = Math.abs(effectiveWeightKg - effectiveGoalWeightKg);
  const weeklyKgChange = Math.abs(weeklyPounds) * 0.453592;
  const estimatedWeeks = weeklyKgChange > 0 ? Math.ceil(weightDeltaKg / weeklyKgChange) : 0;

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
      errs.phoneNumber = 'Please enter your WhatsApp phone number';
    } else if (cleanPhone.length < 7) {
      errs.phoneNumber = 'Phone number must have at least 7 digits';
    } else if (cleanPhone.length > 15) {
      errs.phoneNumber = 'Phone number cannot exceed 15 digits';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleFinishQuiz = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateContact()) {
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

      const fullPhone = `${formData.phoneCountryCode}${formData.phoneNumber.replace(/\D/g, '')}`;
      fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name.trim(),
          phone_number: fullPhone,
        }),
      })
        .then((res) => res.json())
        .then((resData) => {
          if (resData && resData.whatsapp_link) {
            setRegisteredWhatsappLink(resData.whatsapp_link);
          }
          if (resData && resData.verification_code) {
            setVerificationCode(resData.verification_code);
          }
        })
        .catch((err) => {
          console.error('Failed to register via /api/register:', err);
        });

      fetch('/api/dashboard/register-token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          phoneNumber: `${formData.phoneCountryCode} ${formData.phoneNumber}`,
          dailyGoal: targetCalories,
          targetProtein: targetProteinGrams,
          goalPace: weeklyPounds === 0 ? 'Maintenance' : `${weeklyPounds} lb/week`,
        }),
      })
        .then((res) => res.json())
        .then((resData) => {
          if (resData && resData.token) {
            setGeneratedToken(resData.token);
          }
        })
        .catch(() => {
          setGeneratedToken('demo_user');
        });

      setStep(9);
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
    'WhatsApp Setup',
    'Custom Blueprint',
  ];

  return (
    <div
      id="onboarding-modal-backdrop"
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-[#000000]/85 backdrop-blur-xl animate-fade-in overflow-y-auto"
    >
      {/* ATMOSPHERIC BACKGROUND AURORA (Directly mirrors OpeningScreen aesthetic) */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120vw] max-w-[800px] h-[70vw] max-h-[500px] rounded-full"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(168, 201, 176, 0.22) 0%, rgba(135, 182, 148, 0.12) 35%, transparent 70%)',
            filter: 'blur(70px)',
          }}
        />
      </div>

      {/* Outer Card Styled in OpeningScreen Dark Luxury Aesthetic */}
      <div
        id="onboarding-modal-card"
        className="bg-[#0B120E]/95 sm:bg-[#0E1612]/95 text-white w-full max-w-xl rounded-3xl shadow-[0_20px_60px_rgba(0,0,0,0.8),0_0_30px_rgba(168,201,176,0.08)] border border-[#A8C9B0]/20 overflow-hidden relative my-auto max-h-[94dvh] flex flex-col z-10 backdrop-blur-2xl"
      >
        {/* Ambient Top Subtle Glow */}
        <div
          className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-24 pointer-events-none -z-10"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(168, 201, 176, 0.25) 0%, transparent 70%)',
            filter: 'blur(30px)',
          }}
        />

        {/* Top Header with Brand Label & Stepper Progress */}
        <div className="bg-[#070D09]/90 px-4 sm:px-6 py-3.5 border-b border-[#A8C9B0]/20 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <BrandLogo size="xs" showGlow={false} />
            <div className="flex flex-col">
              <span className="text-xs font-black tracking-tight text-white flex items-center gap-1.5">
                <span>Fitbymacro Setup</span>
                <span className="text-[10px] text-[#A8C9B0] font-mono font-normal">v2.5</span>
              </span>
              <span className="text-[11px] font-medium text-[#A8C9B0]/80">
                {step < 9 ? `Step ${step} of 8 • ${stepTitles[step - 1]}` : 'Calibration Complete'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/15 flex items-center justify-center text-[#A8C9B0] hover:text-white transition-all cursor-pointer border border-[#A8C9B0]/30 hover:scale-105 active:scale-95"
              aria-label="Close setup modal"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Segmented Multi-Step Progress Bar (8 Connected Glowing Segments) */}
        <div className="grid grid-cols-8 gap-1 p-1 bg-[#060A08] border-b border-[#A8C9B0]/15 shrink-0">
          {Array.from({ length: 8 }).map((_, idx) => {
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

        {/* Scrollable Funnel Body */}
        <div className="p-5 sm:p-7 overflow-y-auto flex-1 overscroll-contain space-y-6">
          {/* STEP 1: Sex (Biological Sex) */}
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
                <p className="text-xs sm:text-sm text-[#A8C9B0]/80 mt-1.5 font-medium leading-relaxed">
                  The Mifflin St. Jeor equation utilizes biological sex to estimate baseline cellular resting energy expenditure (BMR).
                </p>
              </div>

              {/* Sex Option Cards - Compact & Proportional */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  id="onboarding-gender-male"
                  onClick={() => setFormData((prev) => ({ ...prev, sex: 'male' }))}
                  className={`p-2.5 sm:p-3 rounded-xl border text-left transition-all cursor-pointer group flex items-center justify-between relative overflow-hidden ${
                    formData.sex === 'male'
                      ? 'bg-[#18261E] border border-[#A8C9B0] shadow-[0_0_18px_rgba(168,201,176,0.25)] ring-1 ring-[#A8C9B0]/40 text-white'
                      : 'bg-[#111A14]/70 hover:bg-[#152219] text-white/90 border border-[#A8C9B0]/20 hover:border-[#A8C9B0]/50 shadow-xs'
                  }`}
                >
                  <div>
                    <div className="text-sm sm:text-base font-black text-white">Male</div>
                    <div className="text-[10px] sm:text-[11px] mt-0.5 font-medium text-[#A8C9B0]">
                      Mifflin St. Jeor (+5 kcal)
                    </div>
                  </div>
                  {formData.sex === 'male' ? (
                    <span className="w-5 h-5 rounded-full bg-[#A8C9B0] text-[#0A0F0D] flex items-center justify-center font-black shadow-[0_0_10px_rgba(168,201,176,0.6)] shrink-0 ml-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#0A0F0D]" />
                    </span>
                  ) : (
                    <span className="w-4 h-4 rounded-full border border-[#A8C9B0]/30 shrink-0 ml-2" />
                  )}
                </button>

                <button
                  type="button"
                  id="onboarding-gender-female"
                  onClick={() => setFormData((prev) => ({ ...prev, sex: 'female' }))}
                  className={`p-2.5 sm:p-3 rounded-xl border text-left transition-all cursor-pointer group flex items-center justify-between relative overflow-hidden ${
                    formData.sex === 'female'
                      ? 'bg-[#18261E] border border-[#A8C9B0] shadow-[0_0_18px_rgba(168,201,176,0.25)] ring-1 ring-[#A8C9B0]/40 text-white'
                      : 'bg-[#111A14]/70 hover:bg-[#152219] text-white/90 border border-[#A8C9B0]/20 hover:border-[#A8C9B0]/50 shadow-xs'
                  }`}
                >
                  <div>
                    <div className="text-sm sm:text-base font-black text-white">Female</div>
                    <div className="text-[10px] sm:text-[11px] mt-0.5 font-medium text-[#A8C9B0]">
                      Mifflin St. Jeor (-161 kcal)
                    </div>
                  </div>
                  {formData.sex === 'female' ? (
                    <span className="w-5 h-5 rounded-full bg-[#A8C9B0] text-[#0A0F0D] flex items-center justify-center font-black shadow-[0_0_10px_rgba(168,201,176,0.6)] shrink-0 ml-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#0A0F0D]" />
                    </span>
                  ) : (
                    <span className="w-4 h-4 rounded-full border border-[#A8C9B0]/30 shrink-0 ml-2" />
                  )}
                </button>
              </div>

              {/* Next Button */}
              <div className="space-y-2 pt-1">
                <p className="text-[11px] sm:text-xs text-[#A8C9B0]/75 text-center font-medium">
                  We use this information to calculate an accurate calorie goal for you.
                </p>
                <button
                  type="button"
                  id="onboarding-step1-continue"
                  onClick={() => setStep(2)}
                  className="w-full py-4 rounded-2xl font-black text-base bg-[#A8C9B0] hover:bg-[#bde2c6] text-[#0A0F0D] flex items-center justify-center gap-2 shadow-[0_8px_25px_rgba(168,201,176,0.35)] hover:shadow-[0_12px_30px_rgba(168,201,176,0.45)] cursor-pointer transition-all active:scale-[0.99]"
                >
                  <span>Continue to Age</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: Age */}
          {step === 2 && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-xs font-bold text-[#A8C9B0] hover:text-white flex items-center gap-1 mb-2 cursor-pointer transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to Sex</span>
                </button>
                <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tight leading-snug">
                  How old are you?
                </h3>
                <p className="text-xs sm:text-sm text-[#A8C9B0]/80 mt-1.5 font-medium leading-relaxed">
                  Metabolic efficiency naturally shifts with age. We calibrate your baseline to keep targets realistic.
                </p>
              </div>

              {/* Age Value Card */}
              <div className="p-6 sm:p-8 rounded-3xl bg-[#111A14]/90 border border-[#A8C9B0]/25 text-center space-y-5 shadow-2xl relative overflow-hidden">
                <div className="text-xs uppercase tracking-wider text-[#A8C9B0] font-bold">
                  Your Current Age
                </div>

                <div className="flex items-center justify-center gap-4">
                  <button
                    type="button"
                    onClick={() => setFormData((prev) => ({ ...prev, age: Math.max(16, (prev.age || 28) - 1) }))}
                    className="w-10 h-10 rounded-xl bg-white/5 hover:bg-white/15 border border-[#A8C9B0]/30 text-[#A8C9B0] hover:text-white flex items-center justify-center transition-all cursor-pointer"
                    aria-label="Decrease age"
                  >
                    <Minus className="w-5 h-5" />
                  </button>

                  <div className="text-6xl sm:text-7xl font-black text-white font-mono flex items-center justify-center gap-2">
                    <span>{formData.age || 28}</span>
                    <span className="text-xl font-bold text-[#A8C9B0]">years</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setFormData((prev) => ({ ...prev, age: Math.min(85, (prev.age || 28) + 1) }))}
                    className="w-10 h-10 rounded-xl bg-white/5 hover:bg-white/15 border border-[#A8C9B0]/30 text-[#A8C9B0] hover:text-white flex items-center justify-center transition-all cursor-pointer"
                    aria-label="Increase age"
                  >
                    <Plus className="w-5 h-5" />
                  </button>
                </div>

                <input
                  type="range"
                  min={16}
                  max={85}
                  value={formData.age || 28}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, age: Number(e.target.value) || 28 }))
                  }
                  className="w-full accent-[#A8C9B0] cursor-pointer h-2 bg-[#1A261F] rounded-lg"
                />

                {/* Quick Age Selectors */}
                <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                  {[20, 25, 30, 35, 40, 45, 50, 60].map((quickAge) => (
                    <button
                      key={quickAge}
                      type="button"
                      onClick={() => setFormData((prev) => ({ ...prev, age: quickAge }))}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        formData.age === quickAge
                          ? 'bg-[#A8C9B0] text-[#0A0F0D] font-black shadow-[0_0_10px_rgba(168,201,176,0.5)]'
                          : 'bg-white/5 text-[#A8C9B0] border border-[#A8C9B0]/20 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      {quickAge}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2 pt-1">
                <p className="text-[11px] sm:text-xs text-[#A8C9B0]/75 text-center font-medium">
                  We use this information to calculate an accurate calorie goal for you.
                </p>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="w-full py-4 rounded-2xl font-black text-base bg-[#A8C9B0] hover:bg-[#bde2c6] text-[#0A0F0D] flex items-center justify-center gap-2 shadow-[0_8px_25px_rgba(168,201,176,0.35)] cursor-pointer transition-all active:scale-[0.99]"
                >
                  <span>Continue to Height</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Height */}
          {step === 3 && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="text-xs font-bold text-[#A8C9B0] hover:text-white flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to Age</span>
                </button>

                {/* Metric / Imperial Segmented Control */}
                <div className="flex items-center bg-[#070D09] p-1 rounded-xl border border-[#A8C9B0]/30 text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => handleUnitChange('metric')}
                    className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                      unitSystem === 'metric'
                        ? 'bg-[#A8C9B0] text-[#0A0F0D] font-black shadow-xs'
                        : 'text-[#A8C9B0]/70 hover:text-white'
                    }`}
                  >
                    Metric (cm)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleUnitChange('imperial')}
                    className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                      unitSystem === 'imperial'
                        ? 'bg-[#A8C9B0] text-[#0A0F0D] font-black shadow-xs'
                        : 'text-[#A8C9B0]/70 hover:text-white'
                    }`}
                  >
                    Imperial (ft/in)
                  </button>
                </div>
              </div>

              <div>
                <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tight leading-snug">
                  What is your height?
                </h3>
                <p className="text-xs sm:text-sm text-[#A8C9B0]/80 mt-1.5 font-medium leading-relaxed">
                  Height is directly correlated with lean tissue mass and helps enforce healthy BMI guardrails.
                </p>
              </div>

              {unitSystem === 'metric' ? (
                <div className="p-6 sm:p-8 rounded-3xl bg-[#111A14]/90 border border-[#A8C9B0]/25 text-center space-y-5 shadow-2xl">
                  <div className="text-xs uppercase tracking-wider text-[#A8C9B0] font-bold">
                    Standing Stature
                  </div>
                  <div className="text-6xl sm:text-7xl font-black text-white font-mono">
                    {effectiveHeightCm}
                    <span className="text-xl font-bold text-[#A8C9B0] ml-1">cm</span>
                  </div>
                  <input
                    type="range"
                    min={130}
                    max={225}
                    value={effectiveHeightCm}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, heightCm: Number(e.target.value) || 178 }))
                    }
                    className="w-full accent-[#A8C9B0] cursor-pointer h-2 bg-[#1A261F] rounded-lg"
                  />
                  <div className="flex justify-between text-xs text-[#A8C9B0]/80 font-mono font-bold">
                    <span>130 cm (4'3")</span>
                    <span>175 cm (5'9")</span>
                    <span>225 cm (7'5")</span>
                  </div>
                </div>
              ) : (
                <div className="p-6 sm:p-8 rounded-3xl bg-[#111A14]/90 border border-[#A8C9B0]/25 text-center space-y-5 shadow-2xl">
                  <div className="text-xs uppercase tracking-wider text-[#A8C9B0] font-bold">
                    Standing Stature
                  </div>
                  <div className="text-6xl sm:text-7xl font-black text-white font-mono flex items-center justify-center">
                    <span>{heightFeet}</span>
                    <span className="text-xl text-[#A8C9B0] font-bold mr-3">ft</span>
                    <span>{heightInches}</span>
                    <span className="text-xl text-[#A8C9B0] font-bold">in</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3 max-w-xs mx-auto">
                    <div>
                      <label className="text-xs text-[#A8C9B0] font-bold block mb-1">Feet</label>
                      <input
                        type="number"
                        min={4}
                        max={7}
                        value={heightFeet}
                        onChange={(e) => setHeightFeet(Number(e.target.value) || 5)}
                        className="w-full bg-[#080E0B] border border-[#A8C9B0]/30 rounded-xl py-2 px-3 text-white text-center font-black text-xl focus:border-[#A8C9B0] focus:ring-1 focus:ring-[#A8C9B0]"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-[#A8C9B0] font-bold block mb-1">Inches</label>
                      <input
                        type="number"
                        min={0}
                        max={11}
                        value={heightInches}
                        onChange={(e) => setHeightInches(Number(e.target.value) || 0)}
                        className="w-full bg-[#080E0B] border border-[#A8C9B0]/30 rounded-xl py-2 px-3 text-white text-center font-black text-xl focus:border-[#A8C9B0] focus:ring-1 focus:ring-[#A8C9B0]"
                      />
                    </div>
                  </div>
                </div>
              )}

              <div className="space-y-2 pt-1">
                <p className="text-[11px] sm:text-xs text-[#A8C9B0]/75 text-center font-medium">
                  We use this information to calculate an accurate calorie goal for you.
                </p>
                <button
                  type="button"
                  onClick={() => setStep(4)}
                  className="w-full py-4 rounded-2xl font-black text-base bg-[#A8C9B0] hover:bg-[#bde2c6] text-[#0A0F0D] flex items-center justify-center gap-2 shadow-[0_8px_25px_rgba(168,201,176,0.35)] cursor-pointer transition-all active:scale-[0.99]"
                >
                  <span>Continue to Current Weight</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 4: Current Weight */}
          {step === 4 && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="text-xs font-bold text-[#A8C9B0] hover:text-white flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to Height</span>
                </button>

                <div className="flex items-center bg-[#070D09] p-1 rounded-xl border border-[#A8C9B0]/30 text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => handleUnitChange('metric')}
                    className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                      unitSystem === 'metric'
                        ? 'bg-[#A8C9B0] text-[#0A0F0D] font-black shadow-xs'
                        : 'text-[#A8C9B0]/70 hover:text-white'
                    }`}
                  >
                    kg
                  </button>
                  <button
                    type="button"
                    onClick={() => handleUnitChange('imperial')}
                    className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                      unitSystem === 'imperial'
                        ? 'bg-[#A8C9B0] text-[#0A0F0D] font-black shadow-xs'
                        : 'text-[#A8C9B0]/70 hover:text-white'
                    }`}
                  >
                    lbs
                  </button>
                </div>
              </div>

              <div>
                <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tight leading-snug">
                  What is your current weight?
                </h3>
                <p className="text-xs sm:text-sm text-[#A8C9B0]/80 mt-1.5 font-medium leading-relaxed">
                  Your baseline weight sets your metabolic burn engine. Zero judgment—accuracy yields results.
                </p>
              </div>

              <div className="p-6 sm:p-8 rounded-3xl bg-[#111A14]/90 border border-[#A8C9B0]/25 text-center space-y-5 shadow-2xl">
                <div className="text-xs uppercase tracking-wider text-[#A8C9B0] font-bold">
                  Current Starting Weight
                </div>

                <div className="flex items-center justify-center gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      if (unitSystem === 'metric') {
                        setFormData((prev) => ({ ...prev, weightKg: Math.max(40, Math.round(prev.weightKg || 78) - 1) }));
                      } else {
                        setWeightLbs((w) => Math.max(90, Math.round(w) - 1));
                      }
                    }}
                    className="w-10 h-10 rounded-xl bg-white/5 hover:bg-white/15 border border-[#A8C9B0]/30 text-[#A8C9B0] hover:text-white flex items-center justify-center transition-all cursor-pointer"
                    aria-label="Decrease current weight"
                  >
                    <Minus className="w-5 h-5" />
                  </button>

                  <div className="text-6xl sm:text-7xl font-black text-white font-mono">
                    {Math.round(unitSystem === 'metric' ? effectiveWeightKg : weightLbs)}
                    <span className="text-xl font-bold text-[#A8C9B0] ml-1">
                      {unitSystem === 'metric' ? 'kg' : 'lbs'}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (unitSystem === 'metric') {
                        setFormData((prev) => ({ ...prev, weightKg: Math.min(220, Math.round(prev.weightKg || 78) + 1) }));
                      } else {
                        setWeightLbs((w) => Math.min(480, Math.round(w) + 1));
                      }
                    }}
                    className="w-10 h-10 rounded-xl bg-white/5 hover:bg-white/15 border border-[#A8C9B0]/30 text-[#A8C9B0] hover:text-white flex items-center justify-center transition-all cursor-pointer"
                    aria-label="Increase current weight"
                  >
                    <Plus className="w-5 h-5" />
                  </button>
                </div>

                {unitSystem === 'metric' ? (
                  <input
                    type="range"
                    min={40}
                    max={200}
                    step={1}
                    value={Math.round(effectiveWeightKg)}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, weightKg: Math.round(Number(e.target.value)) || 78 }))
                    }
                    className="w-full accent-[#A8C9B0] cursor-pointer h-2 bg-[#1A261F] rounded-lg"
                  />
                ) : (
                  <input
                    type="range"
                    min={90}
                    max={440}
                    step={1}
                    value={Math.round(weightLbs)}
                    onChange={(e) => setWeightLbs(Math.round(Number(e.target.value)) || 172)}
                    className="w-full accent-[#A8C9B0] cursor-pointer h-2 bg-[#1A261F] rounded-lg"
                  />
                )}

                <div className="pt-3 border-t border-[#A8C9B0]/20 flex items-center justify-between text-xs">
                  <span className="text-[#A8C9B0] font-bold">Current BMI Index:</span>
                  <span className="font-bold flex items-center gap-1.5">
                    <span className="font-mono text-base text-white">{currentBmi}</span>
                    <span className={`px-2 py-0.5 rounded-md text-[11px] ${currentBmiCat.badgeClass}`}>
                      {currentBmiCat.label}
                    </span>
                  </span>
                </div>
              </div>

              <div className="space-y-2 pt-1">
                <p className="text-[11px] sm:text-xs text-[#A8C9B0]/75 text-center font-medium">
                  We use this information to calculate an accurate calorie goal for you.
                </p>
                <button
                  type="button"
                  onClick={() => setStep(5)}
                  className="w-full py-4 rounded-2xl font-black text-base bg-[#A8C9B0] hover:bg-[#bde2c6] text-[#0A0F0D] flex items-center justify-center gap-2 shadow-[0_8px_25px_rgba(168,201,176,0.35)] cursor-pointer transition-all active:scale-[0.99]"
                >
                  <span>Continue to Goal Weight</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 5: Goal Weight & Safe BMI */}
          {step === 5 && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setStep(4)}
                  className="text-xs font-bold text-[#A8C9B0] hover:text-white flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to Current Weight</span>
                </button>

                <div className="flex items-center bg-[#070D09] p-1 rounded-xl border border-[#A8C9B0]/30 text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => handleUnitChange('metric')}
                    className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                      unitSystem === 'metric'
                        ? 'bg-[#A8C9B0] text-[#0A0F0D] font-black shadow-xs'
                        : 'text-[#A8C9B0]/70 hover:text-white'
                    }`}
                  >
                    kg
                  </button>
                  <button
                    type="button"
                    onClick={() => handleUnitChange('imperial')}
                    className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                      unitSystem === 'imperial'
                        ? 'bg-[#A8C9B0] text-[#0A0F0D] font-black shadow-xs'
                        : 'text-[#A8C9B0]/70 hover:text-white'
                    }`}
                  >
                    lbs
                  </button>
                </div>
              </div>

              <div>
                <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tight leading-snug">
                  What is your target goal weight?
                </h3>
                <p className="text-xs sm:text-sm text-[#A8C9B0]/80 mt-1.5 font-medium leading-relaxed">
                  We calculate caloric deficits or surpluses directly toward this weight. We guard against unhealthy goals (minimum BMI 18.5).
                </p>
              </div>

              <div
                className={`p-6 sm:p-8 rounded-3xl bg-[#111A14]/90 border text-center space-y-5 shadow-2xl transition-all ${
                  isGoalUnderweight
                    ? 'border-rose-500 ring-2 ring-rose-500/30 bg-rose-950/20'
                    : 'border-[#A8C9B0]/25'
                }`}
              >
                <div className="text-xs uppercase tracking-wider text-[#A8C9B0] font-bold">
                  Target Destination Weight
                </div>

                <div className="flex items-center justify-center gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      if (unitSystem === 'metric') {
                        setFormData((prev) => ({ ...prev, goalWeightKg: Math.max(35, Math.round(prev.goalWeightKg || 73) - 1) }));
                      } else {
                        setGoalWeightLbs((w) => Math.max(80, Math.round(w) - 1));
                      }
                    }}
                    className="w-10 h-10 rounded-xl bg-white/5 hover:bg-white/15 border border-[#A8C9B0]/30 text-[#A8C9B0] hover:text-white flex items-center justify-center transition-all cursor-pointer"
                    aria-label="Decrease goal weight"
                  >
                    <Minus className="w-5 h-5" />
                  </button>

                  <div className="text-6xl sm:text-7xl font-black text-white font-mono">
                    {Math.round(unitSystem === 'metric' ? effectiveGoalWeightKg : goalWeightLbs)}
                    <span className="text-xl font-bold text-[#A8C9B0] ml-1">
                      {unitSystem === 'metric' ? 'kg' : 'lbs'}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (unitSystem === 'metric') {
                        setFormData((prev) => ({ ...prev, goalWeightKg: Math.min(200, Math.round(prev.goalWeightKg || 73) + 1) }));
                      } else {
                        setGoalWeightLbs((w) => Math.min(450, Math.round(w) + 1));
                      }
                    }}
                    className="w-10 h-10 rounded-xl bg-white/5 hover:bg-white/15 border border-[#A8C9B0]/30 text-[#A8C9B0] hover:text-white flex items-center justify-center transition-all cursor-pointer"
                    aria-label="Increase goal weight"
                  >
                    <Plus className="w-5 h-5" />
                  </button>
                </div>

                {unitSystem === 'metric' ? (
                  <input
                    type="range"
                    min={35}
                    max={180}
                    step={1}
                    value={Math.round(effectiveGoalWeightKg)}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        goalWeightKg: Math.round(Number(e.target.value)) || 73,
                      }))
                    }
                    className="w-full accent-[#A8C9B0] cursor-pointer h-2 bg-[#1A261F] rounded-lg"
                  />
                ) : (
                  <input
                    type="range"
                    min={80}
                    max={400}
                    step={1}
                    value={Math.round(goalWeightLbs)}
                    onChange={(e) => setGoalWeightLbs(Math.round(Number(e.target.value)) || 161)}
                    className="w-full accent-[#A8C9B0] cursor-pointer h-2 bg-[#1A261F] rounded-lg"
                  />
                )}

                {/* Live delta indicator */}
                <div className="flex items-center justify-center gap-2 text-xs font-bold text-[#A8C9B0]">
                  {effectiveWeightKg > effectiveGoalWeightKg && (
                    <span className="px-3 py-1 rounded-full bg-[#18261E] border border-[#A8C9B0]/30">
                      📉 Deficit needed: {Math.round(effectiveWeightKg - effectiveGoalWeightKg)} kg (
                      {Math.round((effectiveWeightKg - effectiveGoalWeightKg) * 2.20462)} lbs)
                    </span>
                  )}
                  {effectiveWeightKg < effectiveGoalWeightKg && (
                    <span className="px-3 py-1 rounded-full bg-[#18261E] border border-[#A8C9B0]/30">
                      📈 Surplus needed: {Math.round(effectiveGoalWeightKg - effectiveWeightKg)} kg
                    </span>
                  )}
                  {effectiveWeightKg === effectiveGoalWeightKg && (
                    <span className="px-3 py-1 rounded-full bg-[#18261E] border border-[#A8C9B0]/30">
                      ⚖️ Maintenance: Keep current bodyweight
                    </span>
                  )}
                </div>

                {isGoalUnderweight ? (
                  <div className="p-3.5 rounded-2xl bg-rose-950/60 border border-rose-500/60 text-left flex items-start gap-2.5 text-xs text-rose-200 animate-fade-in">
                    <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                    <div>
                      <strong className="block text-rose-100 font-black">
                        Safe Health Guardrail Active (BMI {goalBmi} &lt; 18.5)
                      </strong>
                      <span>
                        Fitbymacro enforces clinical health guardrails. Minimum safe weight for your stature is{' '}
                        <strong>
                          {unitSystem === 'metric' ? `${minSafeWeightKg} kg` : `${minSafeWeightLbs} lbs`}
                        </strong>
                        .
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="pt-3 border-t border-[#A8C9B0]/20 flex items-center justify-between text-xs">
                    <span className="text-[#A8C9B0] font-bold">Target Goal BMI:</span>
                    <span className="font-bold flex items-center gap-1.5">
                      <span className="font-mono text-base text-white">{goalBmi}</span>
                      <span className={`px-2 py-0.5 rounded-md text-[11px] ${goalBmiCat.badgeClass}`}>
                        {goalBmiCat.label}
                      </span>
                    </span>
                  </div>
                )}
              </div>

              <div className="space-y-2 pt-1">
                <p className="text-[11px] sm:text-xs text-[#A8C9B0]/75 text-center font-medium">
                  We use this information to calculate an accurate calorie goal for you.
                </p>
                <button
                  type="button"
                  disabled={isGoalUnderweight}
                  onClick={() => setStep(6)}
                  className={`w-full py-4 rounded-2xl font-black text-base flex items-center justify-center gap-2 shadow-[0_8px_25px_rgba(168,201,176,0.35)] transition-all ${
                    isGoalUnderweight
                      ? 'bg-stone-800 text-stone-500 cursor-not-allowed border border-stone-700'
                      : 'bg-[#A8C9B0] hover:bg-[#bde2c6] text-[#0A0F0D] cursor-pointer active:scale-[0.99]'
                  }`}
                >
                  <span>Continue to Activity Level</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 6: Activity Level */}
          {step === 6 && (
            <div className="space-y-5 animate-fade-in">
              <div>
                <button
                  type="button"
                  onClick={() => setStep(5)}
                  className="text-xs font-bold text-[#A8C9B0] hover:text-white flex items-center gap-1 mb-1.5 cursor-pointer transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to Goal Weight</span>
                </button>
                <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tight leading-snug">
                  Typical daily activity level?
                </h3>
                <p className="text-xs sm:text-sm text-[#A8C9B0]/80 mt-1.5 font-medium leading-relaxed">
                  Used by the Mifflin St. Jeor formula to multiply your BMR into Total Daily Energy Expenditure (TDEE).
                </p>
              </div>

              <div className="space-y-2">
                {[
                  {
                    id: 'sedentary' as ActivityLevel,
                    title: 'Sedentary',
                    multiplier: '1.20×',
                    desc: 'Desk job, light walking, under 5,000 steps/day',
                  },
                  {
                    id: 'lightly_active' as ActivityLevel,
                    title: 'Lightly Active',
                    multiplier: '1.38×',
                    desc: '1-3 light workouts/week or 6,000–9,000 steps/day',
                  },
                  {
                    id: 'active' as ActivityLevel,
                    title: 'Active',
                    multiplier: '1.55×',
                    desc: '3-5 moderate to intense workouts/week',
                  },
                  {
                    id: 'very_active' as ActivityLevel,
                    title: 'Very Active',
                    multiplier: '1.73×',
                    desc: 'Heavy physical labor or 6-7 intense training sessions/week',
                  },
                ].map((item) => {
                  const isSelected = formData.activityLevel === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setFormData((prev) => ({ ...prev, activityLevel: item.id }))}
                      className={`w-full p-3 sm:p-3.5 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between gap-3 ${
                        isSelected
                          ? 'bg-[#18261E] border border-[#A8C9B0] shadow-[0_0_20px_rgba(168,201,176,0.25)] ring-1 ring-[#A8C9B0]/40 text-white'
                          : 'bg-[#111A14]/70 hover:bg-[#152219] text-white/90 border border-[#A8C9B0]/20 hover:border-[#A8C9B0]/50 shadow-xs'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="font-black text-sm sm:text-base text-white">{item.title}</div>
                        <p className="text-xs mt-0.5 truncate sm:whitespace-normal font-medium text-[#A8C9B0]/80">
                          {item.desc}
                        </p>
                      </div>
                      <div className="flex items-center gap-2.5 shrink-0">
                        <span
                          className={`text-xs font-mono font-bold px-2 py-0.5 rounded-md border ${
                            isSelected
                              ? 'bg-[#A8C9B0] text-[#0A0F0D] border-[#A8C9B0]'
                              : 'bg-[#16241B] text-[#A8C9B0] border-[#A8C9B0]/30'
                          }`}
                        >
                          {item.multiplier}
                        </span>
                        {isSelected ? (
                          <span className="w-5 h-5 rounded-full bg-[#A8C9B0] text-[#0A0F0D] flex items-center justify-center font-bold shadow-[0_0_10px_rgba(168,201,176,0.5)]">
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#0A0F0D]" />
                          </span>
                        ) : (
                          <span className="w-5 h-5 rounded-full border border-[#A8C9B0]/30" />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="space-y-2 pt-1">
                <p className="text-[11px] sm:text-xs text-[#A8C9B0]/75 text-center font-medium">
                  We use this information to calculate an accurate calorie goal for you.
                </p>
                <button
                  type="button"
                  onClick={() => setStep(7)}
                  className="w-full py-4 rounded-2xl font-black text-base bg-[#A8C9B0] hover:bg-[#bde2c6] text-[#0A0F0D] flex items-center justify-center gap-2 shadow-[0_8px_25px_rgba(168,201,176,0.35)] cursor-pointer transition-all active:scale-[0.99]"
                >
                  <span>Continue to Weight Loss Pace</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 7: Desired Pace of Change */}
          {step === 7 && (
            <div className="space-y-3.5 sm:space-y-5 animate-fade-in">
              <div>
                <button
                  type="button"
                  onClick={() => setStep(6)}
                  className="text-xs font-bold text-[#A8C9B0] hover:text-white flex items-center gap-1 mb-1 cursor-pointer transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to Activity</span>
                </button>
                <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight leading-snug">
                  Target pace of change?
                </h3>
                <p className="text-[11.5px] sm:text-xs text-[#A8C9B0]/80 mt-1 font-medium leading-relaxed">
                  Every 1 lb of fat loss requires a 500 kcal/day deficit. Select your preferred pace.
                </p>
              </div>

              <div className="space-y-2 sm:space-y-2.5">
                {[
                  {
                    id: 'slow_healthy' as WeightLossPace,
                    pounds: -0.5,
                    title: 'Slow & Sustainable',
                    rate: '0.5 lb / ~0.25 kg per week',
                    adjustment: '-250 kcal/day',
                    desc: 'Easiest to maintain long-term. Maximum lean muscle retention.',
                    badge: 'Most Sustainable',
                  },
                  {
                    id: 'moderate' as WeightLossPace,
                    pounds: -1.0,
                    title: 'Moderate Pace',
                    rate: '1.0 lb / ~0.5 kg per week',
                    adjustment: '-500 kcal/day',
                    desc: 'The golden clinical standard (500 kcal rule). Steady visible change.',
                    badge: '⭐ Recommended',
                  },
                  {
                    id: 'fast' as WeightLossPace,
                    pounds: -1.5,
                    title: 'Relatively Fast',
                    rate: '1.5–2.0 lbs / ~0.75–1 kg per week',
                    adjustment: '-750 to -1,000 kcal/day',
                    desc: 'High adherence required. Best for driven fitness enthusiasts.',
                    badge: 'Accelerated',
                  },
                  {
                    id: 'maintain' as WeightLossPace,
                    pounds: 0,
                    title: 'Maintain Current Weight',
                    rate: '0 lbs / week (Maintenance)',
                    adjustment: '0 kcal offset',
                    desc: 'Fuel performance, recovery, and body recomposition at maintenance.',
                    badge: 'Equilibrium',
                  },
                ].map((pace) => {
                  const isSelected = formData.weightLossPace === pace.id;
                  return (
                    <button
                      key={pace.id}
                      type="button"
                      onClick={() => {
                        setFormData((prev) => ({
                          ...prev,
                          weightLossPace: pace.id,
                          weeklyPoundsChange: pace.pounds,
                        }));
                      }}
                      className={`w-full p-3 sm:p-4 rounded-xl sm:rounded-2xl border text-left transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-[#18261E] border border-[#A8C9B0] shadow-[0_0_25px_rgba(168,201,176,0.25)] ring-1 ring-[#A8C9B0]/40 text-white'
                          : 'bg-[#111A14]/70 hover:bg-[#152219] text-white/90 border border-[#A8C9B0]/20 hover:border-[#A8C9B0]/50 shadow-xs'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1.5 mb-1">
                        <div className="flex items-center gap-1.5 flex-wrap min-w-0">
                          <span className="font-extrabold text-[13.5px] sm:text-[15px] text-white tracking-tight">
                            {pace.title}
                          </span>
                          <span className="text-[9px] sm:text-[10px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded-full border bg-[#16241B] text-[#A8C9B0] border-[#A8C9B0]/30 shrink-0">
                            {pace.badge}
                          </span>
                        </div>
                        <span className="text-[11px] sm:text-xs font-mono font-black text-[#A8C9B0] shrink-0">
                          {pace.adjustment}
                        </span>
                      </div>
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-0.5 text-[11px] sm:text-xs">
                        <span className="font-bold text-[#A8C9B0] shrink-0">{pace.rate}</span>
                        <span className="font-normal text-white/70 text-[10.5px] sm:text-[11.5px] leading-tight">
                          {pace.desc}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Estimated target arrival timeline note */}
              {estimatedWeeks > 0 && weeklyPounds !== 0 && (
                <div className="p-2.5 sm:p-3.5 rounded-xl sm:rounded-2xl bg-[#16241B] border border-[#A8C9B0]/30 flex items-center gap-2 text-[11px] sm:text-xs text-[#A8C9B0]">
                  <Calendar className="w-4 h-4 text-[#A8C9B0] shrink-0" />
                  <span>
                    Projected timeline: Estimated to reach{' '}
                    <strong>
                      {unitSystem === 'metric' ? `${effectiveGoalWeightKg} kg` : `${goalWeightLbs} lbs`}
                    </strong>{' '}
                    in ~<strong>{estimatedWeeks} weeks</strong>.
                  </span>
                </div>
              )}

              <div className="space-y-2 pt-0.5">
                <p className="text-[10.5px] sm:text-xs text-[#A8C9B0]/75 text-center font-medium">
                  We use this information to calculate an accurate calorie goal for you.
                </p>
                <button
                  type="button"
                  onClick={() => setStep(8)}
                  className="w-full py-3.5 sm:py-4 rounded-xl sm:rounded-2xl font-black text-sm sm:text-base bg-[#A8C9B0] hover:bg-[#bde2c6] text-[#0A0F0D] flex items-center justify-center gap-2 shadow-[0_8px_25px_rgba(168,201,176,0.35)] cursor-pointer transition-all active:scale-[0.99]"
                >
                  <span>Continue to WhatsApp Setup</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 8: WhatsApp Contact Setup */}
          {step === 8 && (
            <form onSubmit={handleFinishQuiz} className="space-y-5 animate-fade-in">
              <div>
                <button
                  type="button"
                  onClick={() => setStep(7)}
                  className="text-xs font-bold text-[#A8C9B0] hover:text-white flex items-center gap-1 mb-2 cursor-pointer transition-colors"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back to Pace</span>
                </button>
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#16241B] text-[#A8C9B0] border border-[#A8C9B0]/30 text-xs font-bold uppercase tracking-wider mb-2 shadow-xs">
                  <MessageSquare className="w-3.5 h-3.5 text-[#00A884]" />
                  <span>Instant WhatsApp Activation</span>
                </div>
                <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tight leading-snug">
                  Where should we send your plan?
                </h3>
                <p className="text-xs sm:text-sm text-[#A8C9B0]/80 mt-1.5 font-medium leading-relaxed">
                  We configure your personal Fitbymacro AI assistant with your calibrated targets right inside WhatsApp.
                </p>
              </div>

              {/* Name & Phone Inputs */}
              <div className="p-5 rounded-2xl bg-[#111A14]/90 border border-[#A8C9B0]/25 space-y-4 shadow-2xl">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-black text-[#A8C9B0] uppercase tracking-wider">
                      Your Name
                    </label>
                    <span className="text-[10px] text-[#A8C9B0]/60 font-medium">Letters only</span>
                  </div>
                  <div className="relative">
                    <User className="w-4 h-4 text-[#A8C9B0] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      maxLength={40}
                      autoComplete="name"
                      value={formData.name}
                      onChange={(e) => {
                        const lettersOnly = e.target.value.replace(/[^a-zA-Z\s'-]/g, '');
                        setFormData((prev) => ({ ...prev, name: lettersOnly }));
                        if (errors.name) {
                          setErrors((prev) => ({ ...prev, name: '' }));
                        }
                      }}
                      placeholder="e.g. Alex Morgan"
                      className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#A8C9B0]/30 bg-[#080E0B] focus:bg-[#0c140f] text-sm text-white placeholder-[#A8C9B0]/40 font-bold focus:border-[#A8C9B0] focus:ring-1 focus:ring-[#A8C9B0] focus:outline-none"
                    />
                  </div>
                  {errors.name && <p className="text-xs text-rose-400 mt-1 font-bold">{errors.name}</p>}
                </div>

                {/* Phone Input */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-black text-[#A8C9B0] uppercase tracking-wider">
                      WhatsApp Phone Number
                    </label>
                    <span className="text-[10px] text-[#A8C9B0]/60 font-medium">Numbers only</span>
                  </div>
                  <div className="flex gap-2">
                    <select
                      value={formData.phoneCountryCode}
                      onChange={(e) =>
                        setFormData((prev) => ({ ...prev, phoneCountryCode: e.target.value }))
                      }
                      className="px-2.5 py-3 rounded-xl border border-[#A8C9B0]/30 bg-[#080E0B] text-xs font-black text-white focus:outline-none focus:border-[#A8C9B0]"
                    >
                      <option value="+1">🇺🇸 +1 (US/CA)</option>
                      <option value="+44">🇬🇧 +44 (UK)</option>
                      <option value="+61">🇦🇺 +61 (AU)</option>
                      <option value="+49">🇩🇪 +49 (DE)</option>
                      <option value="+33">🇫🇷 +33 (FR)</option>
                      <option value="+972">🇮🇱 +972 (IL)</option>
                      <option value="+91">🇮🇳 +91 (IN)</option>
                      <option value="+55">🇧🇷 +55 (BR)</option>
                    </select>

                    <div className="relative flex-1">
                      <Phone className="w-4 h-4 text-[#A8C9B0] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="tel"
                        required
                        inputMode="numeric"
                        pattern="[0-9]*"
                        maxLength={15}
                        value={formData.phoneNumber}
                        onChange={(e) => {
                          const digitsOnly = e.target.value.replace(/\D/g, '').slice(0, 15);
                          setFormData((prev) => ({ ...prev, phoneNumber: digitsOnly }));
                          if (errors.phoneNumber) {
                            setErrors((prev) => ({ ...prev, phoneNumber: '' }));
                          }
                        }}
                        placeholder="e.g. 5552345678"
                        className="w-full pl-10 pr-16 py-3 rounded-xl border border-[#A8C9B0]/30 bg-[#080E0B] focus:bg-[#0c140f] text-sm text-white placeholder-[#A8C9B0]/40 font-mono font-bold focus:border-[#A8C9B0] focus:ring-1 focus:ring-[#A8C9B0] focus:outline-none"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-mono text-[#A8C9B0]/60 select-none">
                        {formData.phoneNumber.replace(/\D/g, '').length}/15
                      </span>
                    </div>
                  </div>
                  {errors.phoneNumber && (
                    <p className="text-xs text-rose-400 mt-1 font-bold">{errors.phoneNumber}</p>
                  )}
                  <span className="text-[11px] text-[#A8C9B0]/70 mt-1.5 block font-medium">
                    Used strictly for your private WhatsApp assistant. Zero spam guaranteed.
                  </span>
                </div>
              </div>

              <div className="space-y-2 pt-1">
                <p className="text-[11px] sm:text-xs text-[#A8C9B0]/75 text-center font-medium">
                  We use this information to calculate an accurate calorie goal for you.
                </p>
                <button
                  type="submit"
                  className="w-full py-4 rounded-2xl font-black text-base text-[#0A0F0D] bg-[#A8C9B0] hover:bg-[#bde2c6] shadow-[0_10px_35px_rgba(168,201,176,0.4)] active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <span>Calibrate & Generate My Plan</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
                <div className="flex items-center justify-center gap-2 mt-3 text-xs text-[#A8C9B0] font-semibold">
                  <ShieldCheck className="w-4 h-4 text-[#00A884]" />
                  <span>5-Day Free Trial • No Credit Card Required</span>
                </div>
              </div>
            </form>
          )}

          {/* STEP 9: Success & Blueprint Dashboard Reveal */}
          {step === 9 && (
            <div className="space-y-6 text-center animate-fade-in">
              <div className="w-16 h-16 rounded-3xl bg-[#16241B] border border-[#A8C9B0]/40 text-[#A8C9B0] flex items-center justify-center mx-auto shadow-[0_0_35px_rgba(168,201,176,0.35)]">
                <Trophy className="w-8 h-8 text-[#A8C9B0]" />
              </div>

              <div>
                <span className="text-xs font-black uppercase tracking-widest text-[#A8C9B0]">
                  Welcome Aboard {formData.name || 'there'}!
                </span>
                <h3 className="text-3xl font-black text-white tracking-tight mt-1">
                  Your Fitbymacro Blueprint
                </h3>
                <p className="text-xs sm:text-sm text-[#A8C9B0]/80 mt-1.5 max-w-md mx-auto font-medium leading-relaxed">
                  Configured with the Mifflin St. Jeor equation and calibrated to your targets.
                </p>
              </div>

              {/* Highlight Target Card (Matches OpeningScreen luxury glow) */}
              <div className="bg-[#121E16] text-white rounded-3xl p-6 shadow-2xl border border-[#A8C9B0]/40 space-y-4 relative overflow-hidden">
                <div
                  className="absolute -top-12 -right-12 w-40 h-40 rounded-full pointer-events-none"
                  style={{
                    background: 'radial-gradient(circle, rgba(168,201,176,0.2) 0%, transparent 70%)',
                    filter: 'blur(20px)',
                  }}
                />

                <div className="text-xs font-black uppercase tracking-widest text-[#A8C9B0]">
                  Your Calibrated Daily Energy Target
                </div>
                <div className="text-5xl sm:text-6xl font-black font-mono tracking-tight text-white flex items-center justify-center gap-2">
                  <span>{targetCalories}</span>
                  <span className="text-lg font-bold text-[#A8C9B0] uppercase">kcal / day</span>
                </div>

                {/* Macro Target Breakdown */}
                <div className="grid grid-cols-3 gap-2.5 pt-2">
                  <div className="bg-white/5 rounded-2xl p-3 border border-white/10">
                    <div className="text-[10px] text-[#A8C9B0] font-bold uppercase">Protein</div>
                    <div className="text-xl font-black font-mono text-white mt-0.5">
                      {targetProteinGrams}g
                    </div>
                  </div>
                  <div className="bg-white/5 rounded-2xl p-3 border border-white/10">
                    <div className="text-[10px] text-[#A8C9B0] font-bold uppercase">Carbs</div>
                    <div className="text-xl font-black font-mono text-white mt-0.5">
                      {targetCarbsGrams}g
                    </div>
                  </div>
                  <div className="bg-white/5 rounded-2xl p-3 border border-white/10">
                    <div className="text-[10px] text-[#A8C9B0] font-bold uppercase">Fats</div>
                    <div className="text-xl font-black font-mono text-white mt-0.5">
                      {targetFatsGrams}g
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-white/10 text-xs text-[#A8C9B0] flex items-center justify-between">
                  <span>Resting BMR: {bmr} kcal</span>
                  <span>Maintenance TDEE: {tdee} kcal</span>
                </div>
              </div>

              {/* Confirmed Delivery Phone Number Display with Edit Trigger */}
              <div className="bg-[#121E16] rounded-2xl p-4 border border-[#A8C9B0]/30 flex items-center justify-between gap-3 text-left shadow-lg">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-[#16241B] border border-[#A8C9B0]/40 flex items-center justify-center text-[#00A884] shrink-0">
                    <Phone className="w-5 h-5 text-[#00A884]" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[10px] uppercase font-bold tracking-wider text-[#A8C9B0]">
                      WhatsApp Delivery Number
                    </div>
                    <div className="text-sm sm:text-base font-black font-mono text-white mt-0.5 truncate">
                      {formData.phoneCountryCode} {formData.phoneNumber}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setStep(8)}
                  className="text-xs font-bold text-[#A8C9B0] hover:text-white underline underline-offset-4 cursor-pointer shrink-0 transition-colors px-2.5 py-1.5 rounded-lg hover:bg-white/5"
                  title="Change phone number"
                >
                  Change Number
                </button>
              </div>

              {/* Primary Action: Direct WhatsApp Launch */}
              <div className="pt-1">
                <a
                  href={
                    registeredWhatsappLink ||
                    `https://wa.me/19863056931?text=${encodeURIComponent(
                      `Hey, my name is ${formData.name || 'there'}. Let's begin my Fit & Nutrition journey! My verification code is ${verificationCode || '1234'}`
                    )}`
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-4 px-6 rounded-2xl font-black text-base text-white bg-[#00A884] hover:bg-[#009475] shadow-[0_10px_35px_rgba(0,168,132,0.45)] active:scale-[0.98] transition-all flex items-center justify-center gap-3 cursor-pointer"
                >
                  <MessageSquare className="w-5 h-5 fill-white/20" />
                  <span>Launch WhatsApp & Start Free Trial</span>
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>

              <p className="text-[11px] text-[#A8C9B0]/70 font-medium">
                5 days free • Cancel anytime in 1 click directly in WhatsApp
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
