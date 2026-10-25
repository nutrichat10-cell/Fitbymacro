import React, { useState } from 'react';
import {
  Flame,
  Utensils,
  Zap,
  Activity,
  CheckCircle2,
  Lock,
  Camera,
  Mic,
  MessageSquare,
  Clock,
  Sparkles,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';
import { MealItem } from '../types';
import { formatMealTimestamp } from '../utils/dateTime';

interface DemoDashboardSectionProps {
  onAccessDemoPersonal: () => void;
  onOpenFunnel: () => void;
  onEnterCustomToken: () => void;
}

export const DemoDashboardSection: React.FC<DemoDashboardSectionProps> = ({
  onAccessDemoPersonal,
  onOpenFunnel,
  onEnterCustomToken,
}) => {
  const [activeFilter, setActiveFilter] = useState<'all' | 'breakfast' | 'lunch' | 'dinner' | 'snack'>('all');

  // Sample demo metrics
  const demoSummary = {
    dailyGoal: 2050,
    consumed: 1420,
    remaining: 630,
    burned: 380,
  };

  const percentConsumed = Math.round((demoSummary.consumed / demoSummary.dailyGoal) * 100);

  const demoMacros = {
    protein: { consumed: 132, target: 160, pct: 83 },
    carbs: { consumed: 145, target: 210, pct: 69 },
    fat: { consumed: 48, target: 65, pct: 74 },
  };

  const demoMeals: MealItem[] = [
    {
      id: 'demo_m1',
      name: 'Organic Rolled Oats & Whey Protein Bowl',
      time: '8:24 AM',
      mealType: 'breakfast',
      calories: 420,
      protein: 34,
      carbs: 52,
      fat: 8,
      loggedVia: 'whatsapp_photo',
      description: 'Blueberries, chia seeds, and unsweetened almond milk. Logged in 2 seconds via WhatsApp photo.',
    },
    {
      id: 'demo_m2',
      name: 'Grilled Free-Range Chicken Breast & Quinoa Salad',
      time: '1:15 PM',
      mealType: 'lunch',
      calories: 580,
      protein: 56,
      carbs: 46,
      fat: 16,
      loggedVia: 'whatsapp_voice',
      description: '12-second WhatsApp voice note auto-transcribed and macro-calibrated.',
    },
    {
      id: 'demo_m3',
      name: 'Plain 0% Greek Yogurt with Raw Almonds & Honey',
      time: '4:40 PM',
      mealType: 'snack',
      calories: 220,
      protein: 22,
      carbs: 15,
      fat: 9,
      loggedVia: 'whatsapp_text',
      description: 'Quick WhatsApp text: "1 cup Greek yogurt + 15 almonds + drizzle raw honey".',
    },
    {
      id: 'demo_m4',
      name: 'Pan-Seared Atlantic Salmon & Roasted Asparagus',
      time: '7:30 PM',
      mealType: 'dinner',
      calories: 480,
      protein: 42,
      carbs: 18,
      fat: 26,
      loggedVia: 'whatsapp_photo',
      description: '6oz salmon with lemon garlic asparagus, detected with 99.4% AI vision precision.',
    },
  ];

  const filteredMeals = demoMeals.filter((m) => {
    if (activeFilter === 'all') return true;
    return m.mealType === activeFilter;
  });

  // Ring geometry
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentConsumed / 100) * circumference;

  return (
    <section id="demo-dashboard" className="py-16 sm:py-24 bg-[#F9FBF9] border-t border-[#1B3E09]/[0.06] relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-12">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EBF3EC] text-[#1B3E09] text-xs font-bold uppercase tracking-wider border border-[#1B3E09]/[0.06]">
            <Sparkles className="w-3.5 h-3.5 text-[#1B3E09]" />
            <span>Interactive Demo View</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-[#1B3E09]">
            <span>Clean, Orderly</span>{' '}
            <span className="text-[#1B3E09] underline decoration-[#1B3E09]/30">Nutrition Intelligence</span>
          </h2>
          <p className="text-sm sm:text-base text-[#1B3E09]/75 font-medium">
            Live preview of the personal dashboard generated automatically from your WhatsApp messages.
          </p>
        </div>

        {/* The Dashboard Mockup / Interactive Frame */}
        <div className="bg-white rounded-3xl border border-[#1B3E09]/[0.06] shadow-[0_8px_30px_rgba(27,62,9,0.03)] overflow-hidden p-4 sm:p-7 space-y-6">
          {/* Top Bar of the Demo Dashboard */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#1B3E09]/[0.06]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#EBF3EC] text-[#1B3E09] border border-[#1B3E09]/[0.08] flex items-center justify-center font-black text-sm">
                AM
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-black text-[#1B3E09] text-base">Alex Morgan's Daily Balance</span>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#1B3E09] bg-[#EBF3EC] px-2 py-0.5 rounded border border-[#1B3E09]/[0.06]">
                    Demo Mode (Example Only)
                  </span>
                </div>
                <p className="text-xs text-[#1B3E09]/70 flex items-center gap-1.5 mt-0.5 font-medium">
                  <span className="w-2 h-2 rounded-full bg-[#1B3E09]" />
                  <span>WhatsApp: +1 (555) 234-5678 • Calibrated to 1.0 lb/week fat loss pace</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onAccessDemoPersonal}
                className="px-3.5 py-1.5 rounded-xl bg-[#EBF3EC] hover:bg-[#1B3E09] border border-[#1B3E09]/[0.08] text-[#1B3E09] hover:text-[#EBF3EC] text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <span>Access Personal View</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* 1. SUMMARY CARDS: daily goal, consumed, remaining, burned */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {/* Daily Goal */}
            <div className="bg-[#F9FBF9] p-4 rounded-2xl border border-[#1B3E09]/[0.06]">
              <div className="flex items-center justify-between text-[#1B3E09]/70 text-xs font-bold uppercase tracking-wider">
                <span>Daily Goal</span>
                <Flame className="w-4 h-4 text-[#1B3E09]" />
              </div>
              <div className="mt-2 text-2xl font-black text-[#1B3E09] font-mono">{demoSummary.dailyGoal} <span className="text-xs text-[#1B3E09]/60 font-sans font-normal">kcal</span></div>
              <div className="text-[11px] text-[#1B3E09]/70 mt-1 font-medium">Calorie budget calibrated for fat loss</div>
            </div>

            {/* Consumed */}
            <div className="bg-[#F9FBF9] p-4 rounded-2xl border border-[#1B3E09]/[0.06]">
              <div className="flex items-center justify-between text-[#1B3E09]/70 text-xs font-bold uppercase tracking-wider">
                <span>Consumed</span>
                <Utensils className="w-4 h-4 text-[#1B3E09]" />
              </div>
              <div className="mt-2 text-2xl font-black text-[#1B3E09] font-mono">{demoSummary.consumed} <span className="text-xs text-[#1B3E09]/60 font-sans font-normal">kcal</span></div>
              <div className="text-[11px] text-[#1B3E09] font-semibold mt-1">{percentConsumed}% of daily calorie budget</div>
            </div>

            {/* Remaining */}
            <div className="bg-[#F9FBF9] p-4 rounded-2xl border border-[#1B3E09]/[0.06]">
              <div className="flex items-center justify-between text-[#1B3E09]/70 text-xs font-bold uppercase tracking-wider">
                <span>Remaining</span>
                <Zap className="w-4 h-4 text-[#1B3E09]" />
              </div>
              <div className="mt-2 text-2xl font-black text-[#1B3E09] font-mono">{demoSummary.remaining} <span className="text-xs text-[#1B3E09]/60 font-sans font-normal">kcal</span></div>
              <div className="text-[11px] text-[#1B3E09]/70 mt-1 font-medium">Safe runway for evening nourishment</div>
            </div>

            {/* Burned */}
            <div className="bg-[#F9FBF9] p-4 rounded-2xl border border-[#1B3E09]/[0.06]">
              <div className="flex items-center justify-between text-[#1B3E09]/70 text-xs font-bold uppercase tracking-wider">
                <span>Burned</span>
                <Activity className="w-4 h-4 text-[#1B3E09]" />
              </div>
              <div className="mt-2 text-2xl font-black text-[#1B3E09] font-mono">{demoSummary.burned} <span className="text-xs text-[#1B3E09]/60 font-sans font-normal">kcal</span></div>
              <div className="text-[11px] text-[#1B3E09]/70 mt-1 font-medium">Active steps & workout expenditure</div>
            </div>
          </div>

          {/* 2. PROGRESS RING & 3. MACRO BREAKDOWN (Protein/Carbs/Fat) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Progress Ring */}
            <div className="lg:col-span-5 bg-[#F9FBF9] rounded-2xl p-5 border border-[#1B3E09]/[0.06] flex flex-col items-center justify-center text-center">
              <span className="text-xs font-bold uppercase tracking-wider text-[#1B3E09]/70 mb-2">
                Daily Calorie Progress
              </span>

              <div className="relative w-44 h-44 my-1 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 150 150">
                  <circle
                    cx="75"
                    cy="75"
                    r={radius}
                    stroke="currentColor"
                    strokeWidth="10"
                    className="text-[#EBF3EC]"
                    fill="transparent"
                  />
                  <circle
                    cx="75"
                    cy="75"
                    r={radius}
                    stroke="#1B3E09"
                    strokeWidth="10"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="round"
                    fill="transparent"
                  />
                </svg>

                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-3xl font-black text-[#1B3E09] font-mono">{demoSummary.consumed}</span>
                  <span className="text-[10px] font-bold text-[#1B3E09]/70 uppercase">/ {demoSummary.dailyGoal} kcal</span>
                  <span className="text-xs text-[#1B3E09] font-bold mt-0.5">{demoSummary.remaining} kcal left</span>
                </div>
              </div>

              <div className="text-xs text-[#1B3E09] font-semibold flex items-center gap-1.5 mt-2">
                <TrendingUp className="w-3.5 h-3.5 text-[#1B3E09]" />
                <span>Steady moderate deficit: ~1.0 lb loss this week</span>
              </div>
            </div>

            {/* Macro Breakdown with Progress Bars */}
            <div className="lg:col-span-7 bg-[#F9FBF9] rounded-2xl p-5 border border-[#1B3E09]/[0.06] flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between pb-2 mb-3 border-b border-[#1B3E09]/[0.06]">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#1B3E09]">Macro Targets</span>
                  <span className="text-[11px] text-[#1B3E09]/70 font-medium">Consolidated from WhatsApp</span>
                </div>

                <div className="space-y-4">
                  {/* Protein */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-bold text-[#1B3E09] flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-[#1B3E09]" />
                        <span>Protein</span>
                      </span>
                      <span className="font-mono text-[#1B3E09] font-bold">
                        {demoMacros.protein.consumed}g <span className="text-[#1B3E09]/60 font-normal">/ {demoMacros.protein.target}g ({demoMacros.protein.pct}%)</span>
                      </span>
                    </div>
                    <div className="w-full bg-[#EBF3EC] h-2.5 rounded-full overflow-hidden border border-[#1B3E09]/[0.04]">
                      <div className="h-full bg-[#1B3E09] rounded-full" style={{ width: `${demoMacros.protein.pct}%` }} />
                    </div>
                  </div>

                  {/* Carbs */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-bold text-[#1B3E09] flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-[#1B3E09]/80" />
                        <span>Carbs</span>
                      </span>
                      <span className="font-mono text-[#1B3E09] font-bold">
                        {demoMacros.carbs.consumed}g <span className="text-[#1B3E09]/60 font-normal">/ {demoMacros.carbs.target}g ({demoMacros.carbs.pct}%)</span>
                      </span>
                    </div>
                    <div className="w-full bg-[#EBF3EC] h-2.5 rounded-full overflow-hidden border border-[#1B3E09]/[0.04]">
                      <div className="h-full bg-[#1B3E09]/80 rounded-full" style={{ width: `${demoMacros.carbs.pct}%` }} />
                    </div>
                  </div>

                  {/* Fat */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-bold text-[#1B3E09] flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-[#1B3E09]/60" />
                        <span>Healthy Fats</span>
                      </span>
                      <span className="font-mono text-[#1B3E09] font-bold">
                        {demoMacros.fat.consumed}g <span className="text-[#1B3E09]/60 font-normal">/ {demoMacros.fat.target}g ({demoMacros.fat.pct}%)</span>
                      </span>
                    </div>
                    <div className="w-full bg-[#EBF3EC] h-2.5 rounded-full overflow-hidden border border-[#1B3E09]/[0.04]">
                      <div className="h-full bg-[#1B3E09]/60 rounded-full" style={{ width: `${demoMacros.fat.pct}%` }} />
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-[#1B3E09]/[0.06] flex items-center justify-between text-[11px] text-[#1B3E09]/75 font-medium">
                <span>Calculated with 1.8g protein per kg goal bodyweight</span>
                <span className="text-[#1B3E09] font-bold">Targets perfectly balanced</span>
              </div>
            </div>
          </div>

          {/* 4. TODAY'S MEAL LIST WITH CALORIE AND MACRO BREAKDOWN */}
          <div className="bg-[#F9FBF9] rounded-2xl p-5 border border-[#1B3E09]/[0.06] space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-[#1B3E09]/[0.06]">
              <span className="text-xs font-bold uppercase tracking-wider text-[#1B3E09]">
                Today's Logged Meals ({filteredMeals.length})
              </span>

              <div className="flex items-center gap-1 bg-white p-0.5 rounded-lg border border-[#1B3E09]/[0.06] text-xs">
                {(['all', 'breakfast', 'lunch', 'dinner', 'snack'] as const).map((filter) => (
                  <button
                    key={filter}
                    onClick={() => setActiveFilter(filter)}
                    className={`px-2.5 py-1 rounded capitalize font-medium cursor-pointer transition-colors ${
                      activeFilter === filter
                        ? 'bg-[#1B3E09] text-[#EBF3EC] font-bold shadow-xs'
                        : 'text-[#1B3E09]/70 hover:text-[#1B3E09]'
                    }`}
                  >
                    {filter}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2.5">
              {filteredMeals.map((meal) => (
                <div
                  key={meal.id}
                  className="p-3.5 rounded-xl bg-white border border-[#1B3E09]/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-[0_2px_8px_rgba(27,62,9,0.02)]"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#1B3E09] bg-[#EBF3EC] px-1.5 py-0.5 rounded border border-[#1B3E09]/[0.06]">
                        {meal.mealType}
                      </span>
                      <span className="font-bold text-[#1B3E09] text-sm truncate">{meal.name}</span>
                      <span className="text-[11px] text-[#1B3E09]/60 font-mono flex items-center gap-1">
                        <Clock className="w-3 h-3 text-[#1B3E09]/50" />
                        <span>{formatMealTimestamp(meal.time)}</span>
                      </span>
                    </div>
                    <p className="text-xs text-[#1B3E09]/70 font-medium">{meal.description}</p>
                  </div>

                  <div className="flex items-center gap-3 self-end sm:self-auto shrink-0">
                    <div className="text-right">
                      <div className="text-base font-black text-[#1B3E09] font-mono">{meal.calories} kcal</div>
                    </div>
                    <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold">
                      <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200/80">
                        Protein {meal.protein}g
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200/80">
                        Carbs {meal.carbs}g
                      </span>
                      <span className="px-2 py-0.5 rounded-md bg-sky-50 text-sky-800 border border-sky-200/80">
                        Fats {meal.fat}g
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* CTA Banner at bottom of Demo Dashboard */}
          <div className="bg-[#EBF3EC] p-4 sm:p-5 rounded-2xl border border-[#1B3E09]/[0.08] flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h3 className="font-black text-[#1B3E09] text-sm sm:text-base">Ready for your own automated WhatsApp dashboard?</h3>
              <p className="text-xs text-[#1B3E09]/75 mt-0.5 font-medium">
                Takes 60 seconds to personalize. No app download needed — just WhatsApp.
              </p>
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <button
                type="button"
                onClick={onOpenFunnel}
                className="flex-1 sm:flex-none px-5 py-2.5 rounded-xl bg-[#1B3E09] hover:bg-[#2A5C14] text-[#EBF3EC] hover:text-white font-black text-xs flex items-center justify-center gap-1.5 shadow-md shadow-[#1B3E09]/15 cursor-pointer transition-all active:scale-[0.98]"
              >
                <span>Start 5-Day Free Trial</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
