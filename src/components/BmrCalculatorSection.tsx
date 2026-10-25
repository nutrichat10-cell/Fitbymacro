import React, { useState } from 'react';
import {
  Calculator,
  ArrowRight,
  Scale,
  Phone,
  User,
  Lock,
  Loader2,
  Check,
  MessageSquare,
} from 'lucide-react';
import { Sex, ActivityLevel, FitnessGoal } from '../types';
import {
  calculateMifflinStJeorBMR,
  calculateTDEE,
  calculateBMI,
  calculateGoalCalories,
  getMinimumSafeWeightKg,
  getBmiCategory,
  ACTIVITY_MULTIPLIERS,
} from '../utils/nutritionCalculators';
import {
  COUNTRIES,
  findCountryByIso,
  formatAuthPhoneNumber,
} from '../data/countries';
import { startAuth, verifyOtp, setStoredToken } from '../services/authApi';

interface BmrCalculatorSectionProps {
  onOpenFunnel: (prefill?: {
    sex?: Sex;
    age?: number;
    heightCm?: number;
    weightKg?: number;
    goalWeightKg?: number;
    activityLevel?: ActivityLevel;
    goal?: FitnessGoal;
    weeklyPoundsChange?: number;
    bmr?: number;
    maintenanceCalories?: number;
    targetDailyCalories?: number;
  }) => void;
}

export const BmrCalculatorSection: React.FC<BmrCalculatorSectionProps> = ({ onOpenFunnel }) => {
  // Step navigation (1: Body Metrics, 2: Activity & Goal, 3: Targets & Registration)
  const [activeStep, setActiveStep] = useState<1 | 2 | 3>(1);

  // Bio-metrics state
  const [unitSystem, setUnitSystem] = useState<'metric' | 'imperial'>('metric');
  const [sex, setSex] = useState<Sex>('male');
  const [age, setAge] = useState<number>(28);
  const [heightCm, setHeightCm] = useState<number>(178);
  const [heightFeet, setHeightFeet] = useState<number>(5);
  const [heightInches, setHeightInches] = useState<number>(10);
  const [weightKg, setWeightKg] = useState<number>(78);
  const [weightLbs, setWeightLbs] = useState<number>(172);
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>('moderate');
  const [weeklyChangePounds, setWeeklyChangePounds] = useState<number>(-1); // -1 lb/wk = -500 kcal
  const [goalWeightKg, setGoalWeightKg] = useState<number>(72);
  const [goalWeightLbs, setGoalWeightLbs] = useState<number>(158);

  // On-page Registration Flow State
  const [regName, setRegName] = useState<string>('');
  const [regCountryIso, setRegCountryIso] = useState<string>('IL');
  const [regPhone, setRegPhone] = useState<string>('');
  const [regStep, setRegStep] = useState<'form' | 'otp' | 'success'>('form');
  const [regOtp, setRegOtp] = useState<string>('');
  const [regLoading, setRegLoading] = useState<boolean>(false);
  const [regError, setRegError] = useState<string | null>(null);

  // Normalization
  const effectiveHeightCm =
    unitSystem === 'metric'
      ? heightCm
      : Math.round(heightFeet * 30.48 + heightInches * 2.54);

  const effectiveWeightKg =
    unitSystem === 'metric' ? weightKg : Math.round(weightLbs * 0.45359237);

  const effectiveGoalWeightKg =
    unitSystem === 'metric' ? goalWeightKg : Math.round(goalWeightLbs * 0.45359237);

  // Clinical BMR calculation using Mifflin-St Jeor
  const bmr = calculateMifflinStJeorBMR(
    sex,
    effectiveWeightKg,
    effectiveHeightCm,
    age
  );

  // TDEE = BMR * activity factor
  const tdee = calculateTDEE(bmr, activityLevel);

  // Goal calories = TDEE + (weeklyChangePounds * 500)
  const { targetCalories, dailyAdjustment } = calculateGoalCalories(
    tdee,
    weeklyChangePounds
  );

  // Safe minimum weight guardrail based on BMI 18.5
  const minSafeWeightKg = getMinimumSafeWeightKg(effectiveHeightCm);
  const minSafeWeightLbs = Math.round(minSafeWeightKg * 2.20462);
  const isGoalUnderweight = effectiveGoalWeightKg < minSafeWeightKg;

  // Determine goal category based on weekly change
  const derivedGoal: FitnessGoal =
    weeklyChangePounds < 0
      ? 'lose_weight'
      : weeklyChangePounds > 0
      ? 'build_muscle'
      : 'maintain';

  const handleApplyToPlan = () => {
    onOpenFunnel({
      sex,
      age,
      heightCm: effectiveHeightCm,
      weightKg: effectiveWeightKg,
      goalWeightKg: effectiveGoalWeightKg,
      activityLevel,
      goal: derivedGoal,
      weeklyPoundsChange: weeklyChangePounds,
      bmr,
      maintenanceCalories: tdee,
      targetDailyCalories: targetCalories,
    });
  };

  const handleStartOnPageAuth = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!regPhone.trim()) {
      setRegError('Please enter your mobile phone number.');
      return;
    }
    const formatted = formatAuthPhoneNumber(regPhone, regCountryIso);
    if (!formatted.isValid) {
      setRegError('Please enter a valid mobile number.');
      return;
    }
    setRegLoading(true);
    setRegError(null);
    try {
      await startAuth(formatted.fullPhone, 'whatsapp', regName, regCountryIso);
      setRegStep('otp');
    } catch (err: any) {
      setRegError(err?.message || 'Could not send verification code. Please check your phone number.');
    } finally {
      setRegLoading(false);
    }
  };

  const handleVerifyOnPageOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!regOtp.trim()) {
      setRegError('Please enter the 4-digit code.');
      return;
    }
    setRegLoading(true);
    setRegError(null);
    try {
      const formatted = formatAuthPhoneNumber(regPhone, regCountryIso);
      const res = await verifyOtp(formatted.fullPhone, regOtp.trim(), regCountryIso, {
        name: regName.trim(),
        sex,
        age,
        heightCm: effectiveHeightCm,
        weightKg: effectiveWeightKg,
        goalWeightKg: effectiveGoalWeightKg,
        activityLevel,
        goal: derivedGoal,
        targetDailyCalories: targetCalories,
      });
      const token = res.token || res.sessionToken;
      if (token) {
        setStoredToken(token);
        setRegStep('success');
        setTimeout(() => {
          window.location.href = '/?view=dashboard';
        }, 1500);
      } else {
        throw new Error('No authentication token received.');
      }
    } catch (err: any) {
      setRegError(err?.message || 'Invalid code. Please try again.');
    } finally {
      setRegLoading(false);
    }
  };

  return (
    <section
      id="personal-details-registration"
      className="py-16 md:py-24 bg-[#F9FBF9] relative overflow-hidden border-t border-b border-[#1B3E09]/[0.06] scroll-mt-20"
    >
      <div id="macro-calculator" className="scroll-mt-20" />
      <div id="bmr-calculator" className="scroll-mt-20" />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-8 sm:mb-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EBF3EC] border border-[#1B3E09]/[0.08] text-[#1B3E09] text-xs font-black tracking-widest uppercase shadow-xs">
            <Calculator className="w-3.5 h-3.5 text-[#1B3E09]" />
            <span>FITBYMACRO · 5-DAY TRIAL REGISTRATION</span>
          </div>

          <h2
            className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-[#1B3E09] font-['Proxima_Nova',sans-serif]"
            style={{ fontFamily: "'Proxima Nova', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif" }}
          >
            WHAT MY BODY NEEDS
          </h2>

          <p className="text-[#1B3E09]/75 text-sm sm:text-base font-medium max-w-lg mx-auto">
            Minimalist bio-assessment and instant WhatsApp registration in 3 simple steps.
          </p>
        </div>

        {/* Minimalist Multi-Step Registration Container (Low-Scroll Design) */}
        <div className="bg-[#EBF3EC] rounded-3xl p-5 sm:p-8 border border-[#1B3E09]/[0.08] shadow-[0_12px_40px_rgba(27,62,9,0.04)] text-[#1B3E09]">
          {/* Step Navigation Tabs */}
          <div className="grid grid-cols-3 gap-2 p-1.5 rounded-2xl bg-[#F9FBF9] border border-[#1B3E09]/[0.06] mb-6">
            <button
              type="button"
              onClick={() => setActiveStep(1)}
              className={`py-2 px-2 sm:px-4 rounded-xl text-xs sm:text-sm font-bold transition-all text-center cursor-pointer flex items-center justify-center gap-1.5 ${
                activeStep === 1
                  ? 'bg-[#1B3E09] text-white shadow-xs'
                  : 'text-[#1B3E09]/70 hover:text-[#1B3E09]'
              }`}
            >
              <span className={`w-5 h-5 rounded-full text-[11px] font-black flex items-center justify-center ${activeStep === 1 ? 'bg-white/20 text-white' : 'bg-[#EBF3EC] text-[#1B3E09]'}`}>1</span>
              <span className="hidden sm:inline">Body Metrics</span>
              <span className="sm:hidden">Metrics</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveStep(2)}
              className={`py-2 px-2 sm:px-4 rounded-xl text-xs sm:text-sm font-bold transition-all text-center cursor-pointer flex items-center justify-center gap-1.5 ${
                activeStep === 2
                  ? 'bg-[#1B3E09] text-white shadow-xs'
                  : 'text-[#1B3E09]/70 hover:text-[#1B3E09]'
              }`}
            >
              <span className={`w-5 h-5 rounded-full text-[11px] font-black flex items-center justify-center ${activeStep === 2 ? 'bg-white/20 text-white' : 'bg-[#EBF3EC] text-[#1B3E09]'}`}>2</span>
              <span className="hidden sm:inline">Activity & Goal</span>
              <span className="sm:hidden">Goal</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveStep(3)}
              className={`py-2 px-2 sm:px-4 rounded-xl text-xs sm:text-sm font-bold transition-all text-center cursor-pointer flex items-center justify-center gap-1.5 ${
                activeStep === 3
                  ? 'bg-[#1B3E09] text-white shadow-xs'
                  : 'text-[#1B3E09]/70 hover:text-[#1B3E09]'
              }`}
            >
              <span className={`w-5 h-5 rounded-full text-[11px] font-black flex items-center justify-center ${activeStep === 3 ? 'bg-white/20 text-white' : 'bg-[#EBF3EC] text-[#1B3E09]'}`}>3</span>
              <span className="hidden sm:inline">Targets & Sign-Up</span>
              <span className="sm:hidden">Sign-Up</span>
            </button>
          </div>

          {/* STEP 1: Body Metrics */}
          {activeStep === 1 && (
            <div className="space-y-5">
              <div className="flex items-center justify-between border-b border-[#1B3E09]/[0.06] pb-3">
                <div>
                  <h3 className="text-base sm:text-lg font-black text-[#1B3E09]">1. Body Metrics</h3>
                  <p className="text-xs text-[#1B3E09]/70 font-medium">Enter your biological profile for exact energy calculation</p>
                </div>
                {/* Unit Switch */}
                <div className="flex items-center bg-[#F9FBF9] p-1 rounded-xl border border-[#1B3E09]/[0.08] text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => setUnitSystem('metric')}
                    className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${unitSystem === 'metric' ? 'bg-[#1B3E09] text-white' : 'text-[#1B3E09]/70'}`}
                  >
                    Metric
                  </button>
                  <button
                    type="button"
                    onClick={() => setUnitSystem('imperial')}
                    className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${unitSystem === 'imperial' ? 'bg-[#1B3E09] text-white' : 'text-[#1B3E09]/70'}`}
                  >
                    Imperial
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Sex */}
                <div>
                  <label className="block text-xs font-bold text-[#1B3E09] mb-1.5">Biological Sex</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setSex('male')}
                      className={`py-2 px-3 rounded-xl text-xs sm:text-sm font-bold border transition-all text-center cursor-pointer ${
                        sex === 'male' ? 'bg-[#1B3E09] border-[#1B3E09] text-white' : 'bg-[#F9FBF9] border-[#1B3E09]/10 text-[#1B3E09] hover:border-[#1B3E09]/30'
                      }`}
                    >
                      Male
                    </button>
                    <button
                      type="button"
                      onClick={() => setSex('female')}
                      className={`py-2 px-3 rounded-xl text-xs sm:text-sm font-bold border transition-all text-center cursor-pointer ${
                        sex === 'female' ? 'bg-[#1B3E09] border-[#1B3E09] text-white' : 'bg-[#F9FBF9] border-[#1B3E09]/10 text-[#1B3E09] hover:border-[#1B3E09]/30'
                      }`}
                    >
                      Female
                    </button>
                  </div>
                </div>

                {/* Age */}
                <div>
                  <label className="block text-xs font-bold text-[#1B3E09] mb-1.5">Age</label>
                  <input
                    type="number"
                    min={14}
                    max={99}
                    value={age || ''}
                    onFocus={(e) => e.target.select()}
                    onChange={(e) => setAge(e.target.value === '' ? ('' as any) : Number(e.target.value))}
                    onBlur={() => setAge((prev) => Math.max(14, Math.min(99, Number(prev) || 28)))}
                    className="w-full bg-[#F9FBF9] border border-[#1B3E09]/10 rounded-xl px-3.5 py-2 text-[#1B3E09] font-bold text-sm focus:outline-none focus:border-[#1B3E09]"
                    placeholder="28"
                  />
                </div>

                {/* Height */}
                <div>
                  <label className="block text-xs font-bold text-[#1B3E09] mb-1.5">
                    Height {unitSystem === 'metric' ? '(cm)' : '(ft & in)'}
                  </label>
                  {unitSystem === 'metric' ? (
                    <input
                      type="number"
                      min={120}
                      max={230}
                      value={heightCm || ''}
                      onFocus={(e) => e.target.select()}
                      onChange={(e) => setHeightCm(e.target.value === '' ? ('' as any) : Number(e.target.value))}
                      onBlur={() => setHeightCm((prev) => Math.max(120, Math.min(230, Number(prev) || 178)))}
                      className="w-full bg-[#F9FBF9] border border-[#1B3E09]/10 rounded-xl px-3.5 py-2 text-[#1B3E09] font-bold text-sm focus:outline-none focus:border-[#1B3E09]"
                      placeholder="178"
                    />
                  ) : (
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="number"
                        min={4}
                        max={7}
                        value={heightFeet || ''}
                        onChange={(e) => setHeightFeet(e.target.value === '' ? ('' as any) : Number(e.target.value))}
                        placeholder="ft"
                        className="bg-[#F9FBF9] border border-[#1B3E09]/10 rounded-xl px-3 py-2 text-[#1B3E09] font-bold text-sm text-center"
                      />
                      <input
                        type="number"
                        min={0}
                        max={11}
                        value={heightInches || ''}
                        onChange={(e) => setHeightInches(e.target.value === '' ? ('' as any) : Number(e.target.value))}
                        placeholder="in"
                        className="bg-[#F9FBF9] border border-[#1B3E09]/10 rounded-xl px-3 py-2 text-[#1B3E09] font-bold text-sm text-center"
                      />
                    </div>
                  )}
                </div>

                {/* Weight */}
                <div>
                  <label className="block text-xs font-bold text-[#1B3E09] mb-1.5">
                    Current Weight {unitSystem === 'metric' ? '(kg)' : '(lbs)'}
                  </label>
                  <input
                    type="number"
                    min={unitSystem === 'metric' ? 35 : 80}
                    max={unitSystem === 'metric' ? 250 : 500}
                    value={unitSystem === 'metric' ? weightKg || '' : weightLbs || ''}
                    onFocus={(e) => e.target.select()}
                    onChange={(e) => {
                      const v = e.target.value === '' ? ('' as any) : Number(e.target.value);
                      if (unitSystem === 'metric') setWeightKg(v);
                      else setWeightLbs(v);
                    }}
                    onBlur={() => {
                      if (unitSystem === 'metric') setWeightKg((prev) => Math.max(35, Math.min(250, Number(prev) || 78)));
                      else setWeightLbs((prev) => Math.max(80, Math.min(500, Number(prev) || 172)));
                    }}
                    className="w-full bg-[#F9FBF9] border border-[#1B3E09]/10 rounded-xl px-3.5 py-2 text-[#1B3E09] font-bold text-sm focus:outline-none focus:border-[#1B3E09]"
                    placeholder="78"
                  />
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={() => setActiveStep(2)}
                  className="px-6 py-2.5 rounded-xl bg-[#1B3E09] hover:bg-[#2A5C14] text-white font-bold text-sm flex items-center gap-2 cursor-pointer transition-all shadow-sm"
                >
                  <span>Continue: Activity & Goal</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: Activity & Goal */}
          {activeStep === 2 && (
            <div className="space-y-5">
              <div className="border-b border-[#1B3E09]/[0.06] pb-3">
                <h3 className="text-base sm:text-lg font-black text-[#1B3E09]">2. Activity Level & Target Pace</h3>
                <p className="text-xs text-[#1B3E09]/70 font-medium">Calculates your real maintenance calories (TDEE) and goal adjustment</p>
              </div>

              {/* Activity Level - Compact Grid */}
              <div>
                <label className="block text-xs font-bold text-[#1B3E09] mb-2">Daily Activity Level</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {(Object.keys(ACTIVITY_MULTIPLIERS) as ActivityLevel[]).map((levelKey) => {
                    const item = ACTIVITY_MULTIPLIERS[levelKey];
                    const isSelected = activityLevel === levelKey;
                    return (
                      <button
                        key={levelKey}
                        type="button"
                        onClick={() => setActivityLevel(levelKey)}
                        className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-[#1B3E09] border-[#1B3E09] text-white shadow-xs'
                            : 'bg-[#F9FBF9] border-[#1B3E09]/10 text-[#1B3E09] hover:border-[#1B3E09]/30'
                        }`}
                      >
                        <div className="text-xs font-bold">{item.label}</div>
                        <div className={`text-[10px] ${isSelected ? 'text-white/80' : 'text-[#1B3E09]/60'}`}>
                          {item.factor}× TDEE
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Weekly Pace */}
              <div>
                <label className="block text-xs font-bold text-[#1B3E09] mb-2">Weight Goal Pace</label>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {[
                    { value: -2, label: '-2.0 lbs/wk', sub: '-1000 kcal' },
                    { value: -1, label: '-1.0 lb/wk', sub: '-500 kcal' },
                    { value: -0.5, label: '-0.5 lb/wk', sub: '-250 kcal' },
                    { value: 0, label: 'Maintain', sub: '0 kcal' },
                    { value: 1, label: '+1.0 lb/wk', sub: '+500 kcal' },
                  ].map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setWeeklyChangePounds(option.value)}
                      className={`p-2 rounded-xl border text-center transition-all cursor-pointer ${
                        weeklyChangePounds === option.value
                          ? 'bg-[#1B3E09] text-white font-bold border-[#1B3E09] shadow-xs'
                          : 'bg-[#F9FBF9] border-[#1B3E09]/10 text-[#1B3E09] hover:border-[#1B3E09]/30'
                      }`}
                    >
                      <div className="text-xs font-bold">{option.label}</div>
                      <div className={`text-[10px] ${weeklyChangePounds === option.value ? 'text-white/80' : 'text-[#1B3E09]/60'}`}>
                        {option.sub}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setActiveStep(1)}
                  className="px-4 py-2.5 rounded-xl text-[#1B3E09] hover:bg-[#F9FBF9] text-xs sm:text-sm font-bold cursor-pointer transition-all"
                >
                  ← Back to Metrics
                </button>
                <button
                  type="button"
                  onClick={() => setActiveStep(3)}
                  className="px-6 py-2.5 rounded-xl bg-[#1B3E09] hover:bg-[#2A5C14] text-white font-bold text-sm flex items-center gap-2 cursor-pointer transition-all shadow-sm"
                >
                  <span>See Targets & Register</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Targets & Registration */}
          {activeStep === 3 && (
            <div className="space-y-6">
              {/* Macro & Target Blueprint Card */}
              <div className="p-4 sm:p-5 rounded-2xl bg-[#1B3E09] text-[#EBF3EC] space-y-4 shadow-md">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#A8C9B0] block">
                      Daily Energy Target
                    </span>
                    <span className="text-2xl sm:text-3xl font-black text-white">
                      {targetCalories.toLocaleString()}{' '}
                      <span className="text-sm font-semibold text-[#A8C9B0]">kcal / day</span>
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5 text-xs">
                    <span className="px-2.5 py-1 rounded-lg bg-black/30 border border-white/10">
                      BMR: <strong className="text-white">{bmr}</strong>
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-black/30 border border-white/10">
                      TDEE: <strong className="text-white">{tdee}</strong>
                    </span>
                  </div>
                </div>

                {/* Macro Split with Friendly Harmonious Palette: Soft Green, Warm Amber, Soft Blue */}
                <div className="grid grid-cols-3 gap-2.5 text-center">
                  {/* Protein - Soft Green */}
                  <div className="p-3 rounded-xl bg-[#2E6B18]/40 border border-[#2E6B18]/60">
                    <span className="text-[11px] font-bold text-[#A8C9B0] block uppercase tracking-wide">
                      Protein
                    </span>
                    <span className="text-lg sm:text-xl font-black text-white block mt-0.5">
                      {Math.round((targetCalories * 0.3) / 4)}g
                    </span>
                    <span className="text-[10px] text-white/70">30%</span>
                  </div>

                  {/* Carbs - Warm Amber/Orange (not red) */}
                  <div className="p-3 rounded-xl bg-[#D97706]/30 border border-[#D97706]/50">
                    <span className="text-[11px] font-bold text-[#FDE68A] block uppercase tracking-wide">
                      Carbs
                    </span>
                    <span className="text-lg sm:text-xl font-black text-white block mt-0.5">
                      {Math.round((targetCalories * 0.4) / 4)}g
                    </span>
                    <span className="text-[10px] text-white/70">40%</span>
                  </div>

                  {/* Fats - Soft Blue (not grey) */}
                  <div className="p-3 rounded-xl bg-[#2563EB]/30 border border-[#2563EB]/50">
                    <span className="text-[11px] font-bold text-[#BFDBFE] block uppercase tracking-wide">
                      Fats
                    </span>
                    <span className="text-lg sm:text-xl font-black text-white block mt-0.5">
                      {Math.round((targetCalories * 0.3) / 9)}g
                    </span>
                    <span className="text-[10px] text-white/70">30%</span>
                  </div>
                </div>
              </div>

              {/* Direct WhatsApp Sign-Up Card */}
              <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#1B3E09]/[0.08] space-y-3 shadow-xs">
                <div>
                  <h4 className="text-sm sm:text-base font-black text-[#1B3E09]">
                    Activate 5-Day Free Trial on WhatsApp
                  </h4>
                  <p className="text-xs text-[#1B3E09]/70 font-medium">
                    Send photos or descriptions of your meals directly to WhatsApp — no manual logging
                  </p>
                </div>

                {regStep === 'form' && (
                  <form onSubmit={handleStartOnPageAuth} className="space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {/* Name */}
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-stone-400">
                          <User className="w-4 h-4" />
                        </div>
                        <input
                          type="text"
                          value={regName}
                          onChange={(e) => setRegName(e.target.value)}
                          placeholder="Your Name (Optional)"
                          className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#F9FBF9] border border-[#1B3E09]/15 text-[#1B3E09] placeholder-stone-400 text-xs sm:text-sm focus:outline-none focus:border-[#1B3E09]"
                        />
                      </div>

                      {/* Phone with Country Selector */}
                      <div className="flex gap-1.5">
                        <div className="relative shrink-0">
                          <select
                            value={regCountryIso}
                            onChange={(e) => setRegCountryIso(e.target.value)}
                            className="h-full pl-2.5 pr-6 py-2.5 rounded-xl bg-[#F9FBF9] border border-[#1B3E09]/15 text-[#1B3E09] text-xs font-bold appearance-none focus:outline-none focus:border-[#1B3E09] cursor-pointer"
                          >
                            {COUNTRIES.map((c) => (
                              <option key={c.iso} value={c.iso}>
                                {c.flag} {c.dialCode}
                              </option>
                            ))}
                          </select>
                          <div className="absolute inset-y-0 right-1.5 flex items-center pointer-events-none text-stone-500 text-[10px]">
                            ▼
                          </div>
                        </div>

                        <div className="relative flex-1">
                          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-stone-400">
                            <Phone className="w-4 h-4" />
                          </div>
                          <input
                            type="tel"
                            value={regPhone}
                            onChange={(e) => setRegPhone(e.target.value)}
                            placeholder="Mobile Phone Number"
                            className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#F9FBF9] border border-[#1B3E09]/15 text-[#1B3E09] placeholder-stone-400 text-xs sm:text-sm focus:outline-none focus:border-[#1B3E09]"
                          />
                        </div>
                      </div>
                    </div>

                    {regError && (
                      <div className="p-2 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs text-left">
                        {regError}
                      </div>
                    )}

                    <div className="flex flex-col sm:flex-row items-center gap-2 pt-1">
                      <button
                        type="submit"
                        disabled={isGoalUnderweight || regLoading}
                        className={`w-full sm:flex-1 py-3 px-5 rounded-xl font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md transition-all ${
                          isGoalUnderweight || regLoading
                            ? 'bg-stone-300 text-stone-500 cursor-not-allowed'
                            : 'bg-[#1B3E09] hover:bg-[#2A5C14] text-white cursor-pointer hover:scale-[1.01]'
                        }`}
                      >
                        {regLoading ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Sending WhatsApp Code...</span>
                          </>
                        ) : (
                          <>
                            <MessageSquare className="w-4 h-4" />
                            <span>Start 5-Day Free Trial via WhatsApp</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={handleApplyToPlan}
                        className="text-xs text-[#1B3E09]/75 hover:text-[#1B3E09] underline underline-offset-2 py-2 px-3 cursor-pointer"
                      >
                        Open Guided Wizard
                      </button>
                    </div>
                  </form>
                )}

                {regStep === 'otp' && (
                  <form onSubmit={handleVerifyOnPageOtp} className="space-y-3">
                    <div className="text-xs text-[#1B3E09] font-medium">
                      Verification code sent to <strong>{formatAuthPhoneNumber(regPhone, regCountryIso).fullPhone}</strong>
                    </div>

                    <div className="relative max-w-xs mx-auto">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-stone-400">
                        <Lock className="w-4 h-4" />
                      </div>
                      <input
                        type="text"
                        maxLength={6}
                        value={regOtp}
                        onChange={(e) => setRegOtp(e.target.value.replace(/\D/g, ''))}
                        placeholder="Enter 4-digit code"
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-[#F9FBF9] border border-[#1B3E09]/20 text-[#1B3E09] font-mono tracking-widest text-center text-sm font-bold focus:outline-none focus:border-[#1B3E09]"
                        autoFocus
                      />
                    </div>

                    {regError && (
                      <div className="p-2 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs">
                        {regError}
                      </div>
                    )}

                    <div className="flex gap-2 max-w-xs mx-auto">
                      <button
                        type="button"
                        onClick={() => {
                          setRegStep('form');
                          setRegError(null);
                        }}
                        className="px-3 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 text-xs font-semibold cursor-pointer"
                      >
                        Back
                      </button>
                      <button
                        type="submit"
                        disabled={regLoading || !regOtp.trim()}
                        className="flex-1 py-2 px-4 rounded-xl bg-[#1B3E09] hover:bg-[#2A5C14] text-white font-black text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer"
                      >
                        {regLoading ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            <span>Verifying...</span>
                          </>
                        ) : (
                          <>
                            <Check className="w-4 h-4" />
                            <span>Activate My Plan</span>
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                )}

                {regStep === 'success' && (
                  <div className="p-4 rounded-xl bg-[#EBF3EC] border border-[#1B3E09]/20 text-center space-y-1.5">
                    <div className="w-8 h-8 rounded-full bg-[#1B3E09] text-white flex items-center justify-center mx-auto">
                      <Check className="w-5 h-5" />
                    </div>
                    <div className="text-sm font-black text-[#1B3E09]">5-Day Free Trial Activated!</div>
                    <div className="text-xs text-[#1B3E09]/80">
                      Redirecting directly to your personal dashboard...
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-1 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setActiveStep(2)}
                  className="px-4 py-2 rounded-xl text-[#1B3E09] hover:bg-white text-xs sm:text-sm font-bold cursor-pointer transition-all"
                >
                  ← Edit Activity & Goal
                </button>
                <div className="text-[11px] text-[#1B3E09]/60 font-medium">
                  *Clinical Mifflin-St Jeor formula with safe BMI guardrails.
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
