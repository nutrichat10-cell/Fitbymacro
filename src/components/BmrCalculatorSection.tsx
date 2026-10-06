import React, { useState } from 'react';
import {
  Calculator,
  ShieldCheck,
  Flame,
  Activity,
  ArrowRight,
  Sparkles,
  Scale,
  AlertTriangle,
  Info,
  CheckCircle2,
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
  MIN_SAFE_BMI,
} from '../utils/nutritionCalculators';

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

  // Normalize metric height and weight for calculations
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
  const { targetCalories, dailyAdjustment, warning } = calculateGoalCalories(
    tdee,
    weeklyChangePounds
  );

  // Current BMI
  const currentBmi = calculateBMI(effectiveWeightKg, effectiveHeightCm);
  const currentBmiCat = getBmiCategory(currentBmi);

  // Safe minimum weight guardrail based on BMI 18.5
  const minSafeWeightKg = getMinimumSafeWeightKg(effectiveHeightCm);
  const minSafeWeightLbs = Math.round(minSafeWeightKg * 2.20462);

  // Check if goal weight is below the minimum safe BMI 18.5 limit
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

  return (
    <section
      id="macro-calculator"
      className="py-24 bg-[#F9FBF9] relative overflow-hidden border-t border-b border-[#1B3E09]/[0.06] scroll-mt-16"
    >
      <div id="bmr-calculator" className="scroll-mt-16" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EBF3EC] border border-[#1B3E09]/[0.06] text-[#1B3E09] text-xs font-bold tracking-wide uppercase shadow-xs">
            <Calculator className="w-3.5 h-3.5 text-[#1B3E09]" />
            <span>Mifflin St. Jeor & BMI Engine</span>
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-[#1B3E09]">
            Personalized Calorie Targets{' '}
            <span className="text-[#1B3E09] underline decoration-[#1B3E09]/30 block sm:inline">via BMR Calculator</span>
          </h2>

          <p className="text-[#1B3E09]/80 text-base sm:text-lg leading-relaxed font-medium">
            Fitbymacro uses a BMR calculator to help you set calorie goals. During signup, you'll be
            asked questions about your height, weight, age, and sex to estimate your BMR (basal
            metabolic rate). You can also estimate your own BMR right here with our interactive BMR
            calculator.
          </p>
        </div>

        {/* Main Grid: Calculator on Left, Science & Results on Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Interactive Inputs */}
          <div className="lg:col-span-7 bg-[#EBF3EC] rounded-3xl p-6 sm:p-8 border border-[#1B3E09]/[0.06] shadow-[0_12px_40px_rgba(27,62,9,0.04)] space-y-6 text-[#1B3E09]">
            <div className="flex items-center justify-between border-b border-[#1B3E09]/[0.06] pb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#1B3E09] text-[#EBF3EC] flex items-center justify-center">
                  <Scale className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-[#1B3E09] leading-tight">BMR & Goal Parameters</h3>
                  <p className="text-xs text-[#1B3E09]/70 font-medium">Accurate bio-energetic estimation</p>
                </div>
              </div>

              {/* Unit Toggle */}
              <div className="flex items-center bg-[#F9FBF9] p-1 rounded-xl border border-[#1B3E09]/[0.06] text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setUnitSystem('metric')}
                  className={`px-3 py-1.5 rounded-lg transition-all ${
                    unitSystem === 'metric'
                      ? 'bg-[#1B3E09] text-[#EBF3EC] font-black shadow-xs'
                      : 'text-[#1B3E09]/70 hover:text-[#1B3E09]'
                  }`}
                >
                  Metric (kg/cm)
                </button>
                <button
                  type="button"
                  onClick={() => setUnitSystem('imperial')}
                  className={`px-3 py-1.5 rounded-lg transition-all ${
                    unitSystem === 'imperial'
                      ? 'bg-[#1B3E09] text-[#EBF3EC] font-black shadow-xs'
                      : 'text-[#1B3E09]/70 hover:text-[#1B3E09]'
                  }`}
                >
                  Imperial (lbs/ft)
                </button>
              </div>
            </div>

            {/* Sex & Age */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#1B3E09] mb-2">Biological Sex</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setSex('male')}
                    className={`py-2.5 px-3 rounded-xl text-sm font-bold border transition-all text-center ${
                      sex === 'male'
                        ? 'bg-[#1B3E09] border-[#1B3E09] text-[#EBF3EC]'
                        : 'bg-[#F9FBF9] border-[#1B3E09]/[0.06] text-[#1B3E09] hover:border-[#1B3E09]/20'
                    }`}
                  >
                    Male (+5)
                  </button>
                  <button
                    type="button"
                    onClick={() => setSex('female')}
                    className={`py-2.5 px-3 rounded-xl text-sm font-bold border transition-all text-center ${
                      sex === 'female'
                        ? 'bg-[#1B3E09] border-[#1B3E09] text-[#EBF3EC]'
                        : 'bg-[#F9FBF9] border-[#1B3E09]/[0.06] text-[#1B3E09] hover:border-[#1B3E09]/20'
                    }`}
                  >
                    Female (-161)
                  </button>
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="text-xs font-bold text-[#1B3E09]">Age (years)</label>
                  <span className="text-xs font-black text-[#1B3E09]">{age || 0} yrs</span>
                </div>
                <input
                  type="number"
                  inputMode="numeric"
                  min={14}
                  max={99}
                  value={age || ''}
                  onFocus={(e) => e.target.select()}
                  onChange={(e) => {
                    const v = e.target.value;
                    setAge(v === '' ? ('' as any) : Number(v));
                  }}
                  onBlur={() => setAge((prev) => Math.max(14, Math.min(99, Number(prev) || 28)))}
                  className="w-full bg-[#F9FBF9] border border-[#1B3E09]/[0.08] rounded-xl px-3.5 py-2 text-[#1B3E09] font-bold text-sm focus:outline-hidden focus:border-[#1B3E09]"
                />
              </div>
            </div>

            {/* Height & Current Weight */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {unitSystem === 'metric' ? (
                <div>
                  <label className="block text-xs font-bold text-[#1B3E09] mb-2">
                    Height (cm)
                  </label>
                  <input
                    type="number"
                    inputMode="numeric"
                    min={120}
                    max={230}
                    value={heightCm || ''}
                    onFocus={(e) => e.target.select()}
                    onChange={(e) => {
                      const v = e.target.value;
                      setHeightCm(v === '' ? ('' as any) : Number(v));
                    }}
                    onBlur={() => setHeightCm((prev) => Math.max(120, Math.min(230, Number(prev) || 170)))}
                    className="w-full bg-[#F9FBF9] border border-[#1B3E09]/[0.08] rounded-xl px-3.5 py-2 text-[#1B3E09] font-bold text-sm focus:outline-hidden focus:border-[#1B3E09]"
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-bold text-[#1B3E09] mb-2">
                    Height (Feet & Inches)
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      inputMode="numeric"
                      min={4}
                      max={7}
                      value={heightFeet || ''}
                      onFocus={(e) => e.target.select()}
                      onChange={(e) => {
                        const v = e.target.value;
                        setHeightFeet(v === '' ? ('' as any) : Number(v));
                      }}
                      onBlur={() => setHeightFeet((prev) => Math.max(4, Math.min(7, Number(prev) || 5)))}
                      placeholder="ft"
                      className="bg-[#F9FBF9] border border-[#1B3E09]/[0.08] rounded-xl px-3 py-2 text-[#1B3E09] font-bold text-sm focus:outline-hidden focus:border-[#1B3E09] text-center"
                    />
                    <input
                      type="number"
                      inputMode="numeric"
                      min={0}
                      max={11}
                      value={heightInches !== undefined && heightInches !== null && !isNaN(heightInches) ? heightInches : ''}
                      onFocus={(e) => e.target.select()}
                      onChange={(e) => {
                        const v = e.target.value;
                        setHeightInches(v === '' ? ('' as any) : Number(v));
                      }}
                      onBlur={() => setHeightInches((prev) => Math.max(0, Math.min(11, Number(prev) || 0)))}
                      placeholder="in"
                      className="bg-[#F9FBF9] border border-[#1B3E09]/[0.08] rounded-xl px-3 py-2 text-[#1B3E09] font-bold text-sm focus:outline-hidden focus:border-[#1B3E09] text-center"
                    />
                  </div>
                </div>
              )}

              {unitSystem === 'metric' ? (
                <div>
                  <label className="block text-xs font-bold text-[#1B3E09] mb-2">
                    Current Weight (kg)
                  </label>
                  <input
                    type="number"
                    inputMode="numeric"
                    min={35}
                    max={250}
                    value={weightKg || ''}
                    onFocus={(e) => e.target.select()}
                    onChange={(e) => {
                      const v = e.target.value;
                      setWeightKg(v === '' ? ('' as any) : Number(v));
                    }}
                    onBlur={() => setWeightKg((prev) => Math.max(35, Math.min(250, Number(prev) || 78)))}
                    className="w-full bg-[#F9FBF9] border border-[#1B3E09]/[0.08] rounded-xl px-3.5 py-2 text-[#1B3E09] font-bold text-sm focus:outline-hidden focus:border-[#1B3E09]"
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-bold text-[#1B3E09] mb-2">
                    Current Weight (lbs)
                  </label>
                  <input
                    type="number"
                    inputMode="numeric"
                    min={80}
                    max={500}
                    value={weightLbs || ''}
                    onFocus={(e) => e.target.select()}
                    onChange={(e) => {
                      const v = e.target.value;
                      setWeightLbs(v === '' ? ('' as any) : Number(v));
                    }}
                    onBlur={() => setWeightLbs((prev) => Math.max(80, Math.min(500, Number(prev) || 172)))}
                    className="w-full bg-[#F9FBF9] border border-[#1B3E09]/[0.08] rounded-xl px-3.5 py-2 text-[#1B3E09] font-bold text-sm focus:outline-hidden focus:border-[#1B3E09]"
                  />
                </div>
              )}
            </div>

            {/* Activity Level Selector */}
            <div>
              <label className="block text-xs font-bold text-[#1B3E09] mb-2">
                Typical Activity Level (TDEE Factor)
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {(Object.keys(ACTIVITY_MULTIPLIERS) as ActivityLevel[]).map((levelKey) => {
                  const item = ACTIVITY_MULTIPLIERS[levelKey];
                  const isSelected = activityLevel === levelKey;
                  return (
                    <button
                      key={levelKey}
                      type="button"
                      onClick={() => setActivityLevel(levelKey)}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-[#1B3E09] border-[#1B3E09] text-white shadow-sm'
                          : 'bg-[#F9FBF9] border-[#1B3E09]/[0.08] text-[#1B3E09] hover:border-[#1B3E09]/30'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className={`text-xs font-bold ${isSelected ? 'text-[#EBF3EC]' : 'text-[#1B3E09]'}`}>{item.label}</span>
                        <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${isSelected ? 'bg-white/20 text-white' : 'bg-[#EBF3EC] text-[#1B3E09] border border-[#1B3E09]/[0.08]'}`}>
                          {item.factor}×
                        </span>
                      </div>
                      <span className={`text-[11px] block mt-1 leading-snug font-medium ${isSelected ? 'text-white/80' : 'text-[#1B3E09]/70'}`}>
                        {item.description}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Weight Goal & Weekly Pace */}
            <div className="p-4 rounded-2xl bg-[#F9FBF9] border border-[#1B3E09]/[0.08] space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-black text-[#1B3E09] uppercase tracking-wider">
                    Weight Goal Pace (±500 kcal/lb)
                  </h4>
                  <p className="text-[11px] text-[#1B3E09]/70 font-medium">
                    500 calories per pound of weight change per week desired
                  </p>
                </div>
                <span className="text-xs font-black text-[#1B3E09] bg-[#EBF3EC] px-2.5 py-1 rounded-lg border border-[#1B3E09]/[0.08]">
                  {weeklyChangePounds === 0
                    ? 'Maintain (0 kcal)'
                    : weeklyChangePounds < 0
                    ? `${weeklyChangePounds} lb/wk (${weeklyChangePounds * 500} kcal)`
                    : `+${weeklyChangePounds} lb/wk (+${weeklyChangePounds * 500} kcal)`}
                </span>
              </div>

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
                    className={`py-2 px-1.5 rounded-xl border text-center transition-all cursor-pointer ${
                      weeklyChangePounds === option.value
                        ? 'bg-[#1B3E09] text-[#EBF3EC] font-black border-[#1B3E09] shadow-xs'
                        : 'bg-white border-[#1B3E09]/[0.08] text-[#1B3E09] hover:border-[#1B3E09]/30'
                    }`}
                  >
                    <div className="text-xs font-bold">{option.label}</div>
                    <div
                      className={`text-[10px] ${
                        weeklyChangePounds === option.value ? 'text-[#EBF3EC]/80' : 'text-[#1B3E09]/60'
                      }`}
                    >
                      {option.sub}
                    </div>
                  </button>
                ))}
              </div>

              {/* Goal Weight with Safe BMI Guardrail */}
              <div className="pt-2 border-t border-[#1B3E09]/[0.08]">
                <div className="flex justify-between items-center mb-1.5">
                  <label className="text-xs font-bold text-[#1B3E09]">
                    Goal Weight ({unitSystem === 'metric' ? 'kg' : 'lbs'})
                  </label>
                  <span className="text-[11px] text-[#1B3E09]/70 font-medium">
                    Min Safe Limit:{' '}
                    <span className="text-[#1B3E09] font-black">
                      {unitSystem === 'metric' ? `${minSafeWeightKg} kg` : `${minSafeWeightLbs} lbs`}
                    </span>{' '}
                    (BMI 18.5)
                  </span>
                </div>

                {unitSystem === 'metric' ? (
                  <input
                    type="number"
                    inputMode="numeric"
                    min={30}
                    max={250}
                    value={goalWeightKg || ''}
                    onFocus={(e) => e.target.select()}
                    onChange={(e) => {
                      const v = e.target.value;
                      setGoalWeightKg(v === '' ? ('' as any) : Number(v));
                    }}
                    onBlur={() => setGoalWeightKg((prev) => Math.max(30, Math.min(250, Number(prev) || 70)))}
                    className={`w-full bg-white border rounded-xl px-3.5 py-2 text-[#1B3E09] font-bold text-sm focus:outline-hidden ${
                      isGoalUnderweight
                        ? 'border-rose-500 ring-1 ring-rose-500/50'
                        : 'border-[#1B3E09]/[0.08] focus:border-[#1B3E09]'
                    }`}
                  />
                ) : (
                  <input
                    type="number"
                    inputMode="numeric"
                    min={70}
                    max={500}
                    value={goalWeightLbs || ''}
                    onFocus={(e) => e.target.select()}
                    onChange={(e) => {
                      const v = e.target.value;
                      setGoalWeightLbs(v === '' ? ('' as any) : Number(v));
                    }}
                    onBlur={() => setGoalWeightLbs((prev) => Math.max(70, Math.min(500, Number(prev) || 155)))}
                    className={`w-full bg-white border rounded-xl px-3.5 py-2 text-[#1B3E09] font-bold text-sm focus:outline-hidden ${
                      isGoalUnderweight
                        ? 'border-rose-500 ring-1 ring-rose-500/50'
                        : 'border-[#1B3E09]/[0.08] focus:border-[#1B3E09]'
                    }`}
                  />
                )}

                {/* Safe BMI Guardrail Warning */}
                {isGoalUnderweight && (
                  <div className="mt-3 p-3 rounded-xl bg-rose-50 border border-rose-300 text-rose-900 text-xs flex items-start gap-2.5">
                    <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    <div>
                      <strong className="block font-bold">Safety Guardrail: Goal Weight Exceeds Safe Range</strong>
                      <span className="leading-relaxed">
                        To protect your metabolic health, Fitbymacro does not allow setting a goal weight below a healthy height-to-weight
                        ratio (BMI 18.5). Please adjust your goal weight to at least{' '}
                        <strong>
                          {unitSystem === 'metric'
                            ? `${minSafeWeightKg} kg`
                            : `${minSafeWeightLbs} lbs`}
                        </strong>
                        .
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column: Dynamic Results & Clinical Explanation */}
          <div className="lg:col-span-5 space-y-6">
            {/* Results Card */}
            <div className="bg-[#1B3E09] text-white rounded-3xl p-6 sm:p-7 border border-[#1B3E09]/20 shadow-[0_16px_50px_rgba(27,62,9,0.2)] space-y-6 relative">
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-2">
                  <Flame className="w-5 h-5 text-[#EBF3EC]" />
                  <span className="text-sm font-bold uppercase tracking-wider text-white">
                    Your Calculated Bio-Targets
                  </span>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#142E07] text-[#EBF3EC] border border-[#EBF3EC]/15 font-bold">
                  Mifflin St. Jeor
                </span>
              </div>

              {/* Main Stat: Daily Calorie Goal */}
              <div className="p-5 rounded-2xl bg-[#142E07] border border-[#EBF3EC]/10 text-center space-y-2 relative overflow-hidden">
                <div className="text-xs font-semibold text-[#EBF3EC] uppercase tracking-wider">
                  Target Daily Calorie Intake
                </div>
                <div className="text-4xl sm:text-5xl font-black text-white tracking-tight">
                  {targetCalories.toLocaleString()}
                  <span className="text-[#EBF3EC] text-lg sm:text-xl font-bold ml-1.5">
                    kcal/day
                  </span>
                </div>
                <p className="text-xs text-[#EBF3EC]/80">
                  {dailyAdjustment === 0
                    ? 'Maintenance calories (energy equilibrium)'
                    : `${Math.abs(dailyAdjustment)} kcal ${
                        dailyAdjustment < 0 ? 'deficit' : 'surplus'
                      } based on desired ${Math.abs(weeklyChangePounds)} lb/week goal`}
                </p>

                {warning && (
                  <div className="mt-2 text-[11px] text-amber-300 bg-amber-950/60 p-2 rounded-lg border border-amber-500/30">
                    {warning}
                  </div>
                )}
              </div>

              {/* Breakdown Grid: BMR, TDEE, BMI */}
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="p-3 rounded-xl bg-[#142E07] border border-white/10">
                  <span className="text-[10px] uppercase text-[#EBF3EC]/70 block font-medium">
                    Estimated BMR
                  </span>
                  <span className="text-base sm:text-lg font-bold text-white block mt-0.5">
                    {bmr.toLocaleString()}
                  </span>
                  <span className="text-[9px] text-[#EBF3EC]/60">kcal at rest</span>
                </div>

                <div className="p-3 rounded-xl bg-[#142E07] border border-white/10">
                  <span className="text-[10px] uppercase text-[#EBF3EC]/70 block font-medium">
                    TDEE Needs
                  </span>
                  <span className="text-base sm:text-lg font-bold text-[#EBF3EC] block mt-0.5">
                    {tdee.toLocaleString()}
                  </span>
                  <span className="text-[9px] text-[#EBF3EC]/60">with activity</span>
                </div>

                <div className="p-3 rounded-xl bg-[#142E07] border border-white/10">
                  <span className="text-[10px] uppercase text-[#EBF3EC]/70 block font-medium">
                    Current BMI
                  </span>
                  <span className="text-base sm:text-lg font-bold text-white block mt-0.5">
                    {currentBmi}
                  </span>
                  <span className={`text-[9px] font-bold ${currentBmiCat.colorClass}`}>
                    {currentBmiCat.label}
                  </span>
                </div>
              </div>

              {/* Action Button: Apply to WhatsApp Onboarding */}
              <button
                type="button"
                id="apply-bmr-to-whatsapp"
                disabled={isGoalUnderweight}
                onClick={handleApplyToPlan}
                className={`w-full py-4 px-6 rounded-2xl font-black flex items-center justify-center gap-2.5 shadow-lg transition-all text-sm ${
                  isGoalUnderweight
                    ? 'bg-stone-800 text-stone-500 cursor-not-allowed border border-white/5'
                    : 'bg-[#EBF3EC] hover:bg-white text-[#1B3E09] hover:scale-[1.01] cursor-pointer border border-[#EBF3EC]/20'
                }`}
              >
                <span>Apply These Targets to WhatsApp Signup</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Educational / Explanatory Blocks */}
            <div className="space-y-3">
              {/* Box 1: The Equation */}
              <div className="p-4 rounded-2xl bg-[#EBF3EC] border border-[#1B3E09]/[0.06] space-y-2 shadow-xs text-[#1B3E09]">
                <div className="flex items-center gap-2 text-xs font-black text-[#1B3E09]">
                  <Activity className="w-4 h-4 text-[#1B3E09]" />
                  <span>The Mifflin St. Jeor Equation*</span>
                </div>
                <p className="text-xs text-[#1B3E09]/80 leading-relaxed font-medium">
                  The equation used to calculate BMR is called the{' '}
                  <strong className="text-[#1B3E09] font-bold">Mifflin St. Jeor equation*</strong> and it takes
                  into account your typical activity level during the day to calculate your daily
                  calorie needs. Depending on your weight goals, we either add or subtract calories
                  from your daily calorie needs (500 calories per pound of weight change per week
                  desired).
                </p>
              </div>

              {/* Box 2: Safe BMI Guardrail */}
              <div className="p-4 rounded-2xl bg-[#EBF3EC] border border-[#1B3E09]/[0.06] space-y-2 shadow-xs text-[#1B3E09]">
                <div className="flex items-center gap-2 text-xs font-black text-[#1B3E09]">
                  <ShieldCheck className="w-4 h-4 text-[#1B3E09]" />
                  <span>Safe Weight Goals & BMI Calculator</span>
                </div>
                <p className="text-xs text-[#1B3E09]/80 leading-relaxed font-medium">
                  To help you set safe weight goals during signup, we use a{' '}
                  <strong className="text-[#1B3E09] font-bold">BMI calculator</strong>. BMI is based on the
                  ratio of your weight to your height, and we don't allow you to set weight goals below
                  a certain ratio (minimum healthy BMI of 18.5).
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footnote citation */}
        <div className="mt-12 text-center text-[11px] text-[#1B3E09]/60 font-medium max-w-2xl mx-auto border-t border-[#1B3E09]/[0.06] pt-6">
          *Mifflin MD, St Jeor ST, Hill JO, Scott BJ, Daugherty SA, Koh YO. A new predictive equation
          for resting energy expenditure in healthy individuals.{' '}
          <em className="text-[#1B3E09] font-bold">The American Journal of Clinical Nutrition</em>,
          1990;51(2):241-247.
        </div>
      </div>
    </section>
  );
};
