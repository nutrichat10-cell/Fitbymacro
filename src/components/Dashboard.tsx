import React, { useState, useEffect } from 'react';
import {
  Flame,
  Apple,
  Activity,
  TrendingUp,
  Calendar,
  MessageSquare,
  LogOut,
  ArrowLeft,
  Clock,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  History,
  Camera,
  Mic,
  Droplets,
  Plus,
  Minus,
  ChevronUp,
  Sparkles,
  X,
  Target,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';

interface MealRecord {
  id: number;
  time: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  source: 'Photo' | 'Voice' | 'Text';
}

interface DayData {
  dateKey: string; // e.g., '2026-10-01'
  dayName: string; // e.g., 'Thu'
  dayFullName: string; // e.g., 'Thursday'
  formattedDate: string; // e.g., 'Oct 1, 2026'
  isToday: boolean;
  caloriesConsumed: number;
  caloriesGoal: number;
  protein: number;
  proteinGoal: number;
  carbs: number;
  carbsGoal: number;
  fats: number;
  fatsGoal: number;
  status: 'on_track' | 'goal_met' | 'under';
  meals: MealRecord[];
}

interface DashboardProps {
  onLogout: () => void;
  onBackToLanding?: () => void;
  token?: string;
}

// 7-day memory history records
const INITIAL_HISTORICAL_DAYS: DayData[] = [
  {
    dateKey: '2026-09-25',
    dayName: 'Fri',
    dayFullName: 'Friday',
    formattedDate: 'Sep 25',
    isToday: false,
    caloriesConsumed: 2180,
    caloriesGoal: 2200,
    protein: 158,
    proteinGoal: 160,
    carbs: 212,
    carbsGoal: 210,
    fats: 68,
    fatsGoal: 70,
    status: 'goal_met',
    meals: [
      { id: 101, time: '08:15 AM', name: 'Scrambled eggs (3) & whole wheat toast', calories: 430, protein: 28, carbs: 34, fats: 20, source: 'Photo' },
      { id: 102, time: '01:00 PM', name: 'Tuna salad bowl with quinoa & olive oil', calories: 640, protein: 46, carbs: 55, fats: 22, source: 'Voice' },
      { id: 103, time: '05:20 PM', name: 'Cottage cheese with berries & almonds', calories: 290, protein: 26, carbs: 22, fats: 9, source: 'Text' },
      { id: 104, time: '08:30 PM', name: 'Grilled salmon, asparagus & roasted potatoes', calories: 820, protein: 58, carbs: 101, fats: 17, source: 'Photo' },
    ],
  },
  {
    dateKey: '2026-09-26',
    dayName: 'Sat',
    dayFullName: 'Saturday',
    formattedDate: 'Sep 26',
    isToday: false,
    caloriesConsumed: 2240,
    caloriesGoal: 2200,
    protein: 162,
    proteinGoal: 160,
    carbs: 220,
    carbsGoal: 210,
    fats: 71,
    fatsGoal: 70,
    status: 'goal_met',
    meals: [
      { id: 201, time: '09:30 AM', name: 'Protein banana pancakes with sugar-free syrup', calories: 510, protein: 38, carbs: 68, fats: 10, source: 'Photo' },
      { id: 202, time: '02:30 PM', name: 'Chicken burrito bowl with black beans & salsa', calories: 720, protein: 52, carbs: 78, fats: 22, source: 'Voice' },
      { id: 203, time: '06:00 PM', name: 'Apple slices with peanut butter', calories: 240, protein: 8, carbs: 28, fats: 13, source: 'Text' },
      { id: 204, time: '09:15 PM', name: 'Steak filet with broccoli & baked sweet potato', calories: 770, protein: 64, carbs: 46, fats: 26, source: 'Photo' },
    ],
  },
  {
    dateKey: '2026-09-27',
    dayName: 'Sun',
    dayFullName: 'Sunday',
    formattedDate: 'Sep 27',
    isToday: false,
    caloriesConsumed: 2050,
    caloriesGoal: 2200,
    protein: 152,
    proteinGoal: 160,
    carbs: 195,
    carbsGoal: 210,
    fats: 64,
    fatsGoal: 70,
    status: 'on_track',
    meals: [
      { id: 301, time: '09:00 AM', name: 'Greek omelette with feta and spinach', calories: 410, protein: 30, carbs: 12, fats: 26, source: 'Photo' },
      { id: 302, time: '01:45 PM', name: 'Turkey breast sandwich with avocado on rye', calories: 590, protein: 44, carbs: 54, fats: 18, source: 'Text' },
      { id: 303, time: '05:30 PM', name: 'Whey isolate shake & rice cakes', calories: 260, protein: 32, carbs: 24, fats: 2, source: 'Voice' },
      { id: 304, time: '08:00 PM', name: 'Baked cod with roasted veggies and brown rice', calories: 790, protein: 46, carbs: 105, fats: 18, source: 'Photo' },
    ],
  },
  {
    dateKey: '2026-09-28',
    dayName: 'Mon',
    dayFullName: 'Monday',
    formattedDate: 'Sep 28',
    isToday: false,
    caloriesConsumed: 2190,
    caloriesGoal: 2200,
    protein: 164,
    proteinGoal: 160,
    carbs: 208,
    carbsGoal: 210,
    fats: 67,
    fatsGoal: 70,
    status: 'goal_met',
    meals: [
      { id: 401, time: '08:00 AM', name: 'Overnight oats with chia seeds & whey protein', calories: 450, protein: 34, carbs: 56, fats: 9, source: 'Voice' },
      { id: 402, time: '12:30 PM', name: 'Chicken breast, basmati rice & steamed green beans', calories: 630, protein: 49, carbs: 62, fats: 14, source: 'Photo' },
      { id: 403, time: '04:30 PM', name: 'Mixed unsalted nuts & dried cranberries', calories: 280, protein: 9, carbs: 26, fats: 18, source: 'Text' },
      { id: 404, time: '08:15 PM', name: 'Lean beef stir fry with noodles & peppers', calories: 830, protein: 72, carbs: 64, fats: 26, source: 'Photo' },
    ],
  },
  {
    dateKey: '2026-09-29',
    dayName: 'Tue',
    dayFullName: 'Tuesday',
    formattedDate: 'Sep 29',
    isToday: false,
    caloriesConsumed: 2150,
    caloriesGoal: 2200,
    protein: 159,
    proteinGoal: 160,
    carbs: 202,
    carbsGoal: 210,
    fats: 66,
    fatsGoal: 70,
    status: 'goal_met',
    meals: [
      { id: 501, time: '08:20 AM', name: '2 boiled eggs, sourdough slice & tomato', calories: 380, protein: 22, carbs: 32, fats: 16, source: 'Photo' },
      { id: 502, time: '01:10 PM', name: 'Grilled salmon fillet with couscous & greens', calories: 680, protein: 50, carbs: 58, fats: 24, source: 'Voice' },
      { id: 503, time: '04:50 PM', name: 'Skyr yogurt with honey & blueberries', calories: 230, protein: 25, carbs: 24, fats: 2, source: 'Text' },
      { id: 504, time: '07:45 PM', name: 'Chicken breast with mashed sweet potato', calories: 860, protein: 62, carbs: 88, fats: 24, source: 'Photo' },
    ],
  },
  {
    dateKey: '2026-09-30',
    dayName: 'Wed',
    dayFullName: 'Wednesday',
    formattedDate: 'Sep 30',
    isToday: false,
    caloriesConsumed: 2140,
    caloriesGoal: 2200,
    protein: 165,
    proteinGoal: 160,
    carbs: 205,
    carbsGoal: 210,
    fats: 68,
    fatsGoal: 70,
    status: 'goal_met',
    meals: [
      { id: 601, time: '08:10 AM', name: 'Avocado toast (2 eggs, olive oil)', calories: 440, protein: 24, carbs: 34, fats: 24, source: 'Photo' },
      { id: 602, time: '01:00 PM', name: 'Turkey breast pasta with marinara & parmesan', calories: 690, protein: 54, carbs: 76, fats: 16, source: 'Voice' },
      { id: 603, time: '05:00 PM', name: 'Protein bar & espresso', calories: 220, protein: 21, carbs: 18, fats: 7, source: 'Text' },
      { id: 604, time: '08:20 PM', name: 'Grilled flank steak with grilled zucchini & rice', calories: 790, protein: 66, carbs: 77, fats: 21, source: 'Photo' },
    ],
  },
  {
    dateKey: '2026-10-01',
    dayName: 'Thu',
    dayFullName: 'Thursday',
    formattedDate: 'Today, Oct 1',
    isToday: true,
    caloriesConsumed: 1850,
    caloriesGoal: 2200,
    protein: 140,
    proteinGoal: 160,
    carbs: 190,
    carbsGoal: 210,
    fats: 65,
    fatsGoal: 70,
    status: 'on_track',
    meals: [
      { id: 701, time: '08:30 AM', name: 'Protein shake and oatmeal with berries', calories: 420, protein: 32, carbs: 52, fats: 8, source: 'Voice' },
      { id: 702, time: '01:15 PM', name: 'Grilled chicken breast, jasmine rice & avocado', calories: 650, protein: 48, carbs: 64, fats: 18, source: 'Photo' },
      { id: 703, time: '04:45 PM', name: 'Greek yogurt with walnuts and honeyed apple', calories: 310, protein: 22, carbs: 28, fats: 12, source: 'Text' },
      { id: 704, time: '07:30 PM', name: 'Grilled sirloin steak, sweet potato & green salad', calories: 470, protein: 38, carbs: 46, fats: 27, source: 'Photo' },
    ],
  },
];

const PRESET_MEALS = [
  { name: 'Overnight Oats with Chia & Blueberries', calories: 380, protein: 26, carbs: 48, fats: 8, source: 'Voice' as const },
  { name: 'Grilled Chicken, Jasmine Rice & Broccoli', calories: 540, protein: 48, carbs: 56, fats: 12, source: 'Photo' as const },
  { name: 'Whey Protein Isolate Shake & Banana', calories: 240, protein: 30, carbs: 26, fats: 2, source: 'Text' as const },
  { name: 'Greek Yogurt with Walnuts & Raw Honey', calories: 290, protein: 22, carbs: 24, fats: 11, source: 'Voice' as const },
];

export const Dashboard: React.FC<DashboardProps> = ({ onLogout, onBackToLanding, token }) => {
  const [historicalDays, setHistoricalDays] = useState<DayData[]>(INITIAL_HISTORICAL_DAYS);
  const [selectedDateKey, setSelectedDateKey] = useState<string>('2026-10-01');
  
  // Interactive Comfort Features:
  // 1. Goal Phase Preset: 'deficit' | 'maintain' | 'surplus'
  const [goalMode, setGoalMode] = useState<'deficit' | 'maintain' | 'surplus'>('maintain');
  
  // 2. Hydration Tracker: water glasses (out of 8)
  const [waterGlasses, setWaterGlasses] = useState<number>(6);
  
  // 3. Filter for meals: 'all' | 'Photo' | 'Voice' | 'Text'
  const [activeSourceFilter, setActiveSourceFilter] = useState<'all' | 'Photo' | 'Voice' | 'Text'>('all');
  
  // 4. Quick Meal Log Modal
  const [logModalOpen, setLogModalOpen] = useState<boolean>(false);
  const [customMealName, setCustomMealName] = useState<string>('');
  const [customCalories, setCustomCalories] = useState<string>('400');
  const [customProtein, setCustomProtein] = useState<string>('30');
  
  // 5. Toast Feedback Notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  
  // 6. Back-to-top floating visibility
  const [showScrollTop, setShowScrollTop] = useState<boolean>(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 200);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3200);
  };

  const selectedDay =
    historicalDays.find((d) => d.dateKey === selectedDateKey) ||
    historicalDays[historicalDays.length - 1];

  // Adjust calorie & macro goals dynamically based on selected goal mode
  const goalMultiplier = goalMode === 'deficit' ? 0.82 : goalMode === 'surplus' ? 1.14 : 1.0;
  const currentCaloriesGoal = Math.round(selectedDay.caloriesGoal * goalMultiplier);
  const currentProteinGoal = Math.round(selectedDay.proteinGoal * (goalMode === 'surplus' ? 1.1 : 1.0));
  const currentCarbsGoal = Math.round(selectedDay.carbsGoal * goalMultiplier);
  const currentFatsGoal = Math.round(selectedDay.fatsGoal * goalMultiplier);

  const caloriesRemaining = Math.max(0, currentCaloriesGoal - selectedDay.caloriesConsumed);
  const caloriesPercentage = Math.min(
    Math.round((selectedDay.caloriesConsumed / currentCaloriesGoal) * 100),
    100
  );

  const proteinPercentage = Math.min(
    Math.round((selectedDay.protein / currentProteinGoal) * 100),
    100
  );
  const carbsPercentage = Math.min(
    Math.round((selectedDay.carbs / currentCarbsGoal) * 100),
    100
  );
  const fatsPercentage = Math.min(
    Math.round((selectedDay.fats / currentFatsGoal) * 100),
    100
  );

  // Filtered meals
  const filteredMeals = selectedDay.meals.filter((m) => {
    if (activeSourceFilter === 'all') return true;
    return m.source === activeSourceFilter;
  });

  // Handle adding a meal
  const handleAddMeal = (mealData: { name: string; calories: number; protein: number; carbs: number; fats: number; source: 'Photo' | 'Voice' | 'Text' }) => {
    const newMeal: MealRecord = {
      id: Date.now(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      ...mealData,
    };

    setHistoricalDays((prev) =>
      prev.map((day) => {
        if (day.dateKey === selectedDateKey) {
          return {
            ...day,
            caloriesConsumed: day.caloriesConsumed + mealData.calories,
            protein: day.protein + mealData.protein,
            carbs: day.carbs + mealData.carbs,
            fats: day.fats + mealData.fats,
            meals: [newMeal, ...day.meals],
          };
        }
        return day;
      })
    );

    setLogModalOpen(false);
    triggerToast(`Logged "${mealData.name}" (+${mealData.calories} kcal)`);
  };

  const handleCustomMealSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customMealName.trim()) return;
    const cals = parseInt(customCalories, 10) || 350;
    const prot = parseInt(customProtein, 10) || 25;
    handleAddMeal({
      name: customMealName.trim(),
      calories: cals,
      protein: prot,
      carbs: Math.round(cals * 0.45 / 4),
      fats: Math.round(cals * 0.25 / 9),
      source: 'Text',
    });
    setCustomMealName('');
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div
      className="min-h-screen bg-[#F9FBF9] text-[#1B3E09] p-3 sm:p-5 lg:p-7 relative selection:bg-[#1B3E09] selection:text-[#EBF3EC]"
      dir="ltr"
    >
      {/* Toast Notification for instant comfortable feedback */}
      {toastMessage && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 animate-slide-up-smooth">
          <div className="bg-[#1B3E09] text-[#EBF3EC] px-4 py-2.5 rounded-2xl shadow-xl border border-[#EBF3EC]/20 flex items-center gap-2.5 text-xs font-bold">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{toastMessage}</span>
          </div>
        </div>
      )}

      {/* Ambient background glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-5xl h-96 bg-[#EBF3EC]/50 rounded-full blur-3xl pointer-events-none -z-10" />

      <div className="max-w-4xl mx-auto space-y-3.5 sm:space-y-4">
        {/* ========================================================= */}
        {/* 1. MINIMALIST FLOATING HEADER BAR                          */}
        {/* ========================================================= */}
        <header className="sticky top-2 sm:top-3 z-30 bg-white/90 backdrop-blur-md border border-[#1B3E09]/[0.06] rounded-2xl px-3 sm:px-4 py-2 sm:py-2.5 shadow-[0_8px_30px_rgb(0,0,0,0.04)] flex items-center justify-between gap-2 sm:gap-3 transition-all">
          {/* Left: Back button sewn to navigate to main site */}
          <div className="flex items-center gap-2">
            {onBackToLanding && (
              <button
                type="button"
                onClick={onBackToLanding}
                className="flex items-center gap-1.5 text-xs font-bold text-[#1B3E09]/75 hover:text-[#1B3E09] hover:bg-[#1B3E09]/5 px-2.5 py-1.5 rounded-xl transition-all cursor-pointer group active:scale-95"
                title="Return to Website"
                aria-label="Return to Website"
              >
                <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
                <span className="hidden sm:inline font-semibold">Website</span>
              </button>
            )}
          </div>

          {/* Middle: FITBYMACRO logo & all-caps typography */}
          <div className="flex items-center gap-2">
            <BrandLogo size="xs" showGlow={false} />
            <span className="font-black text-xs sm:text-sm tracking-widest uppercase text-[#1B3E09]">
              FITBYMACRO
            </span>
            {token && (
              <span className="text-[10px] font-mono font-bold bg-[#EBF3EC] text-[#1B3E09] px-2 py-0.5 rounded-full border border-[#1B3E09]/[0.06] hidden sm:inline-block">
                Token: {token}
              </span>
            )}
          </div>

          {/* Right: WhatsApp green button to return to bot chat + subtle logout */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            <a
              href="https://wa.me/your_whatsapp_bot_number"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 bg-[#25D366] hover:bg-[#20bd5a] text-white px-3 sm:px-3.5 py-1.5 rounded-xl font-bold transition-all text-xs cursor-pointer shadow-xs hover:shadow-sm active:scale-[0.98]"
              title="Return to WhatsApp bot chat"
            >
              <MessageSquare className="w-3.5 h-3.5 fill-white/20" />
              <span className="font-extrabold tracking-tight">WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={onLogout}
              className="p-1.5 rounded-xl text-[#1B3E09]/50 hover:text-[#1B3E09] hover:bg-[#1B3E09]/5 transition-colors cursor-pointer active:scale-95"
              title="Logout"
              aria-label="Logout"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </header>

        {/* ========================================================= */}
        {/* 2. DATE & DAY RECORDING + 7-DAY MEMORY HISTORY STRIP      */}
        {/* ========================================================= */}
        <section className="bg-white border border-[#1B3E09]/[0.08] rounded-2xl p-3 sm:p-3.5 shadow-2xs space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Calendar className="w-3.5 h-3.5 text-[#1B3E09]" />
              <h2 className="text-xs sm:text-sm font-black text-[#1B3E09] tracking-tight">
                {selectedDay.isToday ? (
                  <>Today · {selectedDay.dayFullName}, Oct 1</>
                ) : (
                  <>{selectedDay.dayFullName} · {selectedDay.formattedDate}</>
                )}
              </h2>
              {selectedDay.isToday ? (
                <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-[#1B3E09] text-[#EBF3EC]">
                  Live
                </span>
              ) : (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#EBF3EC] text-[#1B3E09]">
                  Historical Memory
                </span>
              )}
            </div>

            <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#1B3E09]/70">
              <History className="w-3.5 h-3.5 text-[#1B3E09]" />
              <span>7-Day Log</span>
            </div>
          </div>

          {/* Interactive Past 7-Day Memory Strip (Tap to view that day's full log) */}
          <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
            {historicalDays.map((day) => {
              const isSelected = day.dateKey === selectedDateKey;
              return (
                <button
                  key={day.dateKey}
                  type="button"
                  onClick={() => setSelectedDateKey(day.dateKey)}
                  className={`py-2 px-1 rounded-xl text-center transition-all duration-200 cursor-pointer flex flex-col items-center justify-between relative border active:scale-95 ${
                    isSelected
                      ? 'bg-[#1B3E09] text-[#EBF3EC] border-[#1B3E09] shadow-xs'
                      : 'bg-[#F9FBF9] hover:bg-[#EBF3EC]/60 text-[#1B3E09] border-[#1B3E09]/[0.08]'
                  }`}
                >
                  <span
                    className={`text-[10px] sm:text-xs font-bold leading-tight ${
                      isSelected ? 'text-[#EBF3EC]/80' : 'text-[#1B3E09]/60'
                    }`}
                  >
                    {day.dayName}
                  </span>

                  <span className="text-xs sm:text-sm font-black font-mono my-0.5">
                    {day.dateKey.split('-')[2]}
                  </span>

                  {/* Daily Goal Status Indicator */}
                  <span
                    className={`w-1.5 h-1.5 rounded-full transition-colors ${
                      day.isToday
                        ? isSelected
                          ? 'bg-[#00A884]'
                          : 'bg-[#00A884] animate-pulse'
                        : isSelected
                        ? 'bg-[#EBF3EC]'
                        : 'bg-[#1B3E09]/40'
                    }`}
                  />
                </button>
              );
            })}
          </div>
        </section>

        {/* ========================================================= */}
        {/* 3. AT-A-GLANCE FULL DAILY NUTRITION CARD (ALL ON ONE SCREEN)*/}
        {/* ========================================================= */}
        <section className="bg-[#EBF3EC] border border-[#1B3E09]/[0.08] rounded-2xl p-4 sm:p-5 shadow-sm text-[#1B3E09] space-y-3.5 transition-all">
          {/* Top Row: Goal Phase Switcher (Comfort Feature) */}
          <div className="flex items-center justify-between gap-2 border-b border-[#1B3E09]/[0.06] pb-2.5 flex-wrap">
            <div className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-[#1B3E09]/75">
              <Target className="w-3.5 h-3.5 text-[#1B3E09]" />
              <span>Target Phase:</span>
            </div>

            <div className="inline-flex p-0.5 bg-white rounded-xl border border-[#1B3E09]/[0.08] text-[11px] font-bold">
              <button
                type="button"
                onClick={() => setGoalMode('deficit')}
                className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                  goalMode === 'deficit'
                    ? 'bg-[#1B3E09] text-[#EBF3EC] shadow-2xs'
                    : 'text-[#1B3E09]/70 hover:text-[#1B3E09]'
                }`}
              >
                Deficit
              </button>
              <button
                type="button"
                onClick={() => setGoalMode('maintain')}
                className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                  goalMode === 'maintain'
                    ? 'bg-[#1B3E09] text-[#EBF3EC] shadow-2xs'
                    : 'text-[#1B3E09]/70 hover:text-[#1B3E09]'
                }`}
              >
                Maintain
              </button>
              <button
                type="button"
                onClick={() => setGoalMode('surplus')}
                className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                  goalMode === 'surplus'
                    ? 'bg-[#1B3E09] text-[#EBF3EC] shadow-2xs'
                    : 'text-[#1B3E09]/70 hover:text-[#1B3E09]'
                }`}
              >
                Surplus
              </button>
            </div>
          </div>

          {/* Main Calorie Progress Row */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <div className="flex items-center gap-1.5">
                <div className="w-6 h-6 rounded-lg bg-[#1B3E09] text-[#EBF3EC] flex items-center justify-center">
                  <Flame className="w-3.5 h-3.5 fill-[#EBF3EC]/20" />
                </div>
                <span className="text-xs font-black tracking-tight uppercase">
                  Calories
                </span>
                <span className="text-[10px] font-mono text-[#1B3E09]/75 font-bold">
                  ({caloriesPercentage}%)
                </span>
              </div>

              <span className="text-[11px] font-extrabold bg-white px-2.5 py-0.5 rounded-lg border border-[#1B3E09]/[0.08] shadow-2xs">
                {selectedDay.isToday ? (
                  `${caloriesRemaining} kcal remaining`
                ) : (
                  `${selectedDay.caloriesConsumed} / ${currentCaloriesGoal} kcal`
                )}
              </span>
            </div>

            {/* High-visibility Calorie Bar with smooth spring width */}
            <div className="flex items-baseline justify-between mb-1.5">
              <div className="text-2xl sm:text-3xl font-black font-mono tracking-tight text-[#1B3E09]">
                {selectedDay.caloriesConsumed.toLocaleString()}{' '}
                <span className="text-xs sm:text-sm font-semibold text-[#1B3E09]/75">
                  / {currentCaloriesGoal.toLocaleString()} kcal
                </span>
              </div>
              <span className="text-[10px] font-bold text-[#1B3E09]/80 uppercase tracking-wide">
                Target: {currentCaloriesGoal} kcal
              </span>
            </div>

            <div className="w-full bg-white/70 h-2.5 rounded-full overflow-hidden border border-[#1B3E09]/[0.08]">
              <div
                className="bg-[#1B3E09] h-full rounded-full transition-all duration-700 ease-out"
                style={{ width: `${caloriesPercentage}%` }}
              />
            </div>
          </div>

          {/* 3 Macro Gauges side-by-side on ALL screens (Clean 3-column micro-grid) */}
          <div className="grid grid-cols-3 gap-2 sm:gap-3 pt-3 border-t border-[#1B3E09]/[0.08]">
            {/* 1. Protein */}
            <div className="bg-white rounded-xl p-2.5 sm:p-3 border border-[#1B3E09]/[0.08] flex flex-col justify-between shadow-2xs hover:shadow-xs transition-shadow">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-black uppercase tracking-wider text-[#1B3E09]">
                  Protein
                </span>
                <Apple className="w-3 h-3 text-[#1B3E09]/60" />
              </div>

              <div className="text-base sm:text-lg font-black font-mono text-[#1B3E09] leading-tight">
                {selectedDay.protein}g
              </div>

              <div className="text-[10px] font-semibold text-[#1B3E09]/70 leading-none mt-0.5">
                Goal: {currentProteinGoal}g
              </div>

              <div className="w-full bg-[#F9FBF9] h-1.5 rounded-full mt-2 overflow-hidden border border-[#1B3E09]/[0.06]">
                <div
                  className="bg-[#1B3E09] h-full rounded-full transition-all duration-700 ease-out"
                  style={{ width: `${proteinPercentage}%` }}
                />
              </div>

              <span className="text-[9.5px] font-bold text-[#1B3E09] mt-1.5 leading-none block">
                {selectedDay.protein >= currentProteinGoal ? (
                  <span className="text-emerald-800">Goal met ✓</span>
                ) : (
                  `${currentProteinGoal - selectedDay.protein}g left`
                )}
              </span>
            </div>

            {/* 2. Carbs */}
            <div className="bg-white rounded-xl p-2.5 sm:p-3 border border-[#1B3E09]/[0.08] flex flex-col justify-between shadow-2xs hover:shadow-xs transition-shadow">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-black uppercase tracking-wider text-[#1B3E09]">
                  Carbs
                </span>
                <Activity className="w-3 h-3 text-[#1B3E09]/60" />
              </div>

              <div className="text-base sm:text-lg font-black font-mono text-[#1B3E09] leading-tight">
                {selectedDay.carbs}g
              </div>

              <div className="text-[10px] font-semibold text-[#1B3E09]/70 leading-none mt-0.5">
                Goal: {currentCarbsGoal}g
              </div>

              <div className="w-full bg-[#F9FBF9] h-1.5 rounded-full mt-2 overflow-hidden border border-[#1B3E09]/[0.06]">
                <div
                  className="bg-[#1B3E09] h-full rounded-full transition-all duration-700 ease-out"
                  style={{ width: `${carbsPercentage}%` }}
                />
              </div>

              <span className="text-[9.5px] font-bold text-[#1B3E09] mt-1.5 leading-none block">
                {currentCarbsGoal - selectedDay.carbs}g left
              </span>
            </div>

            {/* 3. Fats */}
            <div className="bg-white rounded-xl p-2.5 sm:p-3 border border-[#1B3E09]/[0.08] flex flex-col justify-between shadow-2xs hover:shadow-xs transition-shadow">
              <div className="flex items-center justify-between mb-1">
                <span className="text-[10px] font-black uppercase tracking-wider text-[#1B3E09]">
                  Fats
                </span>
                <TrendingUp className="w-3 h-3 text-[#1B3E09]/60" />
              </div>

              <div className="text-base sm:text-lg font-black font-mono text-[#1B3E09] leading-tight">
                {selectedDay.fats}g
              </div>

              <div className="text-[10px] font-semibold text-[#1B3E09]/70 leading-none mt-0.5">
                Goal: {currentFatsGoal}g
              </div>

              <div className="w-full bg-[#F9FBF9] h-1.5 rounded-full mt-2 overflow-hidden border border-[#1B3E09]/[0.06]">
                <div
                  className="bg-[#1B3E09] h-full rounded-full transition-all duration-700 ease-out"
                  style={{ width: `${fatsPercentage}%` }}
                />
              </div>

              <span className="text-[9.5px] font-bold text-[#1B3E09] mt-1.5 leading-none block">
                {currentFatsGoal - selectedDay.fats}g left
              </span>
            </div>
          </div>
        </section>

        {/* ========================================================= */}
        {/* 4. DAILY HYDRATION TRACKER (COMFORT & WELLNESS FEATURE)    */}
        {/* ========================================================= */}
        <section className="bg-white border border-[#1B3E09]/[0.08] rounded-2xl p-3.5 sm:p-4 shadow-2xs flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-sky-50 text-sky-700 border border-sky-200/50 flex items-center justify-center shrink-0">
              <Droplets className="w-4 h-4 fill-sky-500/20" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-black text-[#1B3E09] tracking-tight">
                  Daily Hydration
                </span>
                <span className="text-[11px] font-mono font-bold text-[#1B3E09]/70">
                  {waterGlasses} / 8 cups ({Math.round(waterGlasses * 250)} ml)
                </span>
              </div>
              {/* Droplets interactive progress bar */}
              <div className="flex items-center gap-1 mt-1">
                {[1, 2, 3, 4, 5, 6, 7, 8].map((cup) => (
                  <button
                    key={cup}
                    type="button"
                    onClick={() => {
                      setWaterGlasses(cup);
                      triggerToast(`Hydration set to ${cup} glasses (${cup * 250} ml)`);
                    }}
                    className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                      cup <= waterGlasses ? 'w-4 bg-sky-500 shadow-2xs' : 'w-2.5 bg-sky-100 hover:bg-sky-200'
                    }`}
                    title={`Set to ${cup} glasses`}
                    aria-label={`Set to ${cup} glasses`}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => {
                if (waterGlasses > 0) {
                  setWaterGlasses((w) => w - 1);
                  triggerToast('Decreased water log -1 glass');
                }
              }}
              disabled={waterGlasses <= 0}
              className="w-7 h-7 rounded-lg border border-[#1B3E09]/[0.08] text-[#1B3E09] hover:bg-[#EBF3EC] disabled:opacity-40 flex items-center justify-center cursor-pointer active:scale-95 transition-all"
              title="Remove 1 glass"
            >
              <Minus className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={() => {
                if (waterGlasses < 12) {
                  setWaterGlasses((w) => w + 1);
                  triggerToast('+1 glass of water logged (+250 ml) 💧');
                }
              }}
              className="w-7 h-7 rounded-lg bg-[#1B3E09] text-white hover:bg-[#2A5C14] flex items-center justify-center cursor-pointer active:scale-95 transition-all shadow-xs"
              title="Add 1 glass"
            >
              <Plus className="w-3 h-3" />
            </button>
          </div>
        </section>

        {/* ========================================================= */}
        {/* 5. DAY-SPECIFIC RECORDED MEALS MEMORY LOG                  */}
        {/* ========================================================= */}
        <section className="bg-white border border-[#1B3E09]/[0.08] rounded-2xl p-4 sm:p-5 shadow-2xs space-y-3">
          <div className="flex items-center justify-between pb-2.5 border-b border-[#1B3E09]/[0.06] gap-2 flex-wrap">
            <div className="flex items-center gap-2">
              <span className="text-xs font-black uppercase tracking-wider text-[#1B3E09]">
                Logged Meals ({filteredMeals.length})
              </span>
              <span className="text-[11px] text-[#1B3E09]/60 font-medium hidden sm:inline">
                for {selectedDay.formattedDate}
              </span>
            </div>

            <div className="flex items-center gap-2">
              {/* Filter Pills for Comfort */}
              <div className="flex items-center gap-1 bg-[#F9FBF9] p-0.5 rounded-lg border border-[#1B3E09]/[0.08] text-[10px] font-bold">
                {(['all', 'Photo', 'Voice', 'Text'] as const).map((source) => (
                  <button
                    key={source}
                    type="button"
                    onClick={() => setActiveSourceFilter(source)}
                    className={`px-2 py-0.5 rounded-md transition-all cursor-pointer ${
                      activeSourceFilter === source
                        ? 'bg-[#1B3E09] text-[#EBF3EC]'
                        : 'text-[#1B3E09]/60 hover:text-[#1B3E09]'
                    }`}
                  >
                    {source}
                  </button>
                ))}
              </div>

              {/* Quick Log Button (Motion/Experience Feature) */}
              <button
                type="button"
                onClick={() => setLogModalOpen(true)}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-[#1B3E09] bg-[#EBF3EC] hover:bg-[#1B3E09] hover:text-[#EBF3EC] px-2.5 py-1 rounded-lg border border-[#1B3E09]/[0.08] transition-all cursor-pointer active:scale-95 shadow-2xs"
              >
                <Plus className="w-3 h-3" />
                <span>Quick Log</span>
              </button>
            </div>
          </div>

          <div className="space-y-2">
            {filteredMeals.map((meal) => (
              <div
                key={meal.id}
                className="bg-[#F9FBF9] border border-[#1B3E09]/[0.08] rounded-xl p-2.5 sm:p-3 flex items-center justify-between gap-2.5 hover:border-[#1B3E09]/30 hover:bg-white transition-all text-xs group"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span className="font-mono text-[10px] font-bold bg-white text-[#1B3E09] px-2 py-1 rounded-md border border-[#1B3E09]/[0.08] shrink-0 group-hover:border-[#1B3E09]/30 transition-colors">
                    {meal.time}
                  </span>

                  <div className="min-w-0">
                    <p className="font-black text-[#1B3E09] text-xs sm:text-sm truncate leading-tight">
                      {meal.name}
                    </p>
                    <span className="text-[10px] text-[#1B3E09]/60 font-medium">
                      via {meal.source}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="font-black text-xs font-mono text-[#1B3E09] bg-[#EBF3EC] px-2 py-1 rounded-lg border border-[#1B3E09]/[0.08]">
                    {meal.calories} kcal
                  </span>
                  <span className="hidden sm:inline-block text-[11px] font-semibold text-[#1B3E09]/80 bg-white px-2 py-0.5 rounded border border-[#1B3E09]/[0.08]">
                    {meal.protein}g P · {meal.carbs}g C · {meal.fats}g F
                  </span>
                </div>
              </div>
            ))}

            {filteredMeals.length === 0 && (
              <div className="py-6 text-center text-xs text-[#1B3E09]/60 font-medium bg-[#F9FBF9] rounded-xl border border-dashed border-[#1B3E09]/[0.08]">
                No meals found for this filter.
              </div>
            )}
          </div>
        </section>

        {/* Quick Log Action Bar */}
        <div className="bg-[#EBF3EC]/60 border border-[#1B3E09]/[0.08] rounded-2xl p-3 sm:p-4 flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-[#1B3E09]">
            <CheckCircle2 className="w-4 h-4 text-[#1B3E09] shrink-0" />
            <span className="font-bold">
              Send a photo, voice, or text to Fitbymacro on WhatsApp to log food.
            </span>
          </div>

          <a
            href="https://wa.me/your_whatsapp_bot_number"
            target="_blank"
            rel="noopener noreferrer"
            className="bg-[#1B3E09] hover:bg-[#2A5C14] text-[#EBF3EC] hover:text-white px-3.5 py-2 rounded-xl font-black shrink-0 transition-all shadow-xs flex items-center gap-1.5 cursor-pointer active:scale-95"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Open WhatsApp</span>
          </a>
        </div>
      </div>

      {/* Floating Scroll to Top button for comfort */}
      {showScrollTop && (
        <button
          type="button"
          onClick={scrollToTop}
          className="fixed bottom-5 right-5 z-40 p-2.5 rounded-full bg-white/95 text-[#1B3E09] border border-[#1B3E09]/[0.08] shadow-lg hover:bg-[#EBF3EC] transition-all cursor-pointer animate-slide-up-smooth active:scale-90"
          title="Back to top"
          aria-label="Back to top"
        >
          <ChevronUp className="w-4 h-4" />
        </button>
      )}

      {/* ========================================================= */}
      {/* 6. QUICK LOG MODAL SHEET (COMFORT & MOVEMENT)              */}
      {/* ========================================================= */}
      {logModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-slide-up-smooth">
          <div className="bg-white border border-[#1B3E09]/[0.08] rounded-3xl p-5 sm:p-6 w-full max-w-md shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#1B3E09]/[0.06]">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#1B3E09]" />
                <h3 className="font-black text-sm text-[#1B3E09]">
                  Log Meal to Live WhatsApp Sync
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setLogModalOpen(false)}
                className="p-1 rounded-lg text-[#1B3E09]/60 hover:text-[#1B3E09] hover:bg-[#1B3E09]/5 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Quick 1-tap presets */}
            <div>
              <span className="text-[11px] font-bold text-[#1B3E09]/70 uppercase tracking-wider block mb-2">
                1-Tap Smart Presets
              </span>
              <div className="space-y-1.5">
                {PRESET_MEALS.map((preset) => (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() => handleAddMeal(preset)}
                    className="w-full text-left p-2.5 rounded-xl bg-[#F9FBF9] hover:bg-[#EBF3EC] border border-[#1B3E09]/[0.06] hover:border-[#1B3E09]/25 flex items-center justify-between gap-2 text-xs transition-all cursor-pointer active:scale-[0.99]"
                  >
                    <span className="font-bold text-[#1B3E09] truncate">{preset.name}</span>
                    <span className="font-mono font-bold text-[#1B3E09] bg-white px-2 py-0.5 rounded border border-[#1B3E09]/[0.06] shrink-0">
                      {preset.calories} kcal
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Input Form */}
            <form onSubmit={handleCustomMealSubmit} className="pt-2 border-t border-[#1B3E09]/[0.06] space-y-3">
              <span className="text-[11px] font-bold text-[#1B3E09]/70 uppercase tracking-wider block">
                Or Custom Food Entry
              </span>
              <input
                type="text"
                placeholder="Food description (e.g. 2 Boiled Eggs & Sourdough)"
                value={customMealName}
                onChange={(e) => setCustomMealName(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-[#1B3E09]/[0.08] bg-[#F9FBF9] focus:bg-white focus:outline-hidden focus:border-[#1B3E09] transition-colors"
              />
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] font-bold text-[#1B3E09]/60 block mb-0.5">
                    Calories (kcal)
                  </label>
                  <input
                    type="number"
                    value={customCalories}
                    onChange={(e) => setCustomCalories(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs rounded-xl border border-[#1B3E09]/[0.08] bg-[#F9FBF9] focus:bg-white focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-[#1B3E09]/60 block mb-0.5">
                    Protein (g)
                  </label>
                  <input
                    type="number"
                    value={customProtein}
                    onChange={(e) => setCustomProtein(e.target.value)}
                    className="w-full px-3 py-1.5 text-xs rounded-xl border border-[#1B3E09]/[0.08] bg-[#F9FBF9] focus:bg-white focus:outline-hidden"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl font-bold text-xs bg-[#1B3E09] hover:bg-[#2A5C14] text-[#EBF3EC] transition-all cursor-pointer shadow-xs active:scale-95"
              >
                Add to Today's Memory
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

