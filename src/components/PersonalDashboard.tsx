import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Flame,
  Utensils,
  Zap,
  Activity,
  CheckCircle2,
  Copy,
  ExternalLink,
  RefreshCw,
  Plus,
  Camera,
  Mic,
  MessageSquare,
  Sparkles,
  ShieldCheck,
  AlertCircle,
  Clock,
  Calendar,
  ChevronRight,
  TrendingUp,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { UserDashboardData, MealItem } from '../types';

interface PersonalDashboardProps {
  token: string;
  onBackToLanding: () => void;
  onOpenFunnel: () => void;
  onChangeToken?: (newToken: string) => void;
}

export const PersonalDashboard: React.FC<PersonalDashboardProps> = ({
  token,
  onBackToLanding,
  onOpenFunnel,
  onChangeToken,
}) => {
  const [data, setData] = useState<UserDashboardData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [activeMealFilter, setActiveMealFilter] = useState<'all' | 'breakfast' | 'lunch' | 'dinner' | 'snack'>('all');
  const [showSimulateModal, setShowSimulateModal] = useState<boolean>(false);
  const [customTokenInput, setCustomTokenInput] = useState<string>('');
  const [simulating, setSimulating] = useState<boolean>(false);

  // New simulated meal form
  const [simMealName, setSimMealName] = useState<string>('Whey Protein Shake & Banana');
  const [simMealType, setSimMealType] = useState<'breakfast' | 'lunch' | 'dinner' | 'snack'>('snack');
  const [simCalories, setSimCalories] = useState<number>(280);
  const [simProtein, setSimProtein] = useState<number>(30);
  const [simCarbs, setSimCarbs] = useState<number>(32);
  const [simFat, setSimFat] = useState<number>(3);
  const [simLoggedVia, setSimLoggedVia] = useState<'whatsapp_photo' | 'whatsapp_text' | 'whatsapp_voice'>('whatsapp_photo');

  // Fetch verified user dashboard from the backend
  const fetchDashboardData = async (currentToken: string) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/dashboard?token=${encodeURIComponent(currentToken)}`);
      const json = await response.json();

      if (!response.ok || !json.success) {
        throw new Error(json.error || 'Failed to verify token with backend server.');
      }

      setData(json.data);
    } catch (err: any) {
      setError(err.message || 'Unable to connect to your personal dashboard.');
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchDashboardData(token);
    } else {
      setLoading(false);
      setError('Missing access token. Please open your dashboard with your private WhatsApp link.');
    }
  }, [token]);

  const handleCopyLink = () => {
    const fullUrl = `${window.location.origin}${window.location.pathname}?token=${encodeURIComponent(token)}`;
    navigator.clipboard.writeText(fullUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handleSimulateMeal = async (e: React.FormEvent) => {
    e.preventDefault();
    setSimulating(true);

    try {
      const response = await fetch(`/api/dashboard/meal?token=${encodeURIComponent(token)}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: simMealName,
          mealType: simMealType,
          calories: simCalories,
          protein: simProtein,
          carbs: simCarbs,
          fat: simFat,
          loggedVia: simLoggedVia,
          description: `Simulated live WhatsApp log: "${simMealName}" via ${simLoggedVia.replace('_', ' ')}.`,
        }),
      });

      const resJson = await response.json();
      if (resJson.success && resJson.data) {
        setData(resJson.data);
        setShowSimulateModal(false);
      }
    } catch (err) {
      console.error('Error simulating meal log:', err);
    } finally {
      setSimulating(false);
    }
  };

  // If loading
  if (loading) {
    return (
      <div className="min-h-screen bg-[#08090A] text-white flex flex-col items-center justify-center p-4">
        <div className="flex flex-col items-center gap-4 text-center max-w-sm">
          <div className="relative">
            <BrandLogo size="lg" />
            <div className="absolute inset-0 rounded-full border-2 border-emerald-500 border-t-transparent animate-spin" />
          </div>
          <div>
            <h2 className="text-xl font-bold tracking-tight">Verifying Private Dashboard Token...</h2>
            <p className="text-xs text-stone-400 mt-1">
              Communicating with backend server to securely retrieve your WhatsApp nutrition profile.
            </p>
          </div>
        </div>
      </div>
    );
  }

  // If token is invalid or missing
  if (error || !data) {
    return (
      <div className="min-h-screen bg-[#08090A] text-white flex flex-col justify-between p-4 sm:p-8">
        <header className="max-w-4xl mx-auto w-full flex items-center justify-between py-4 border-b border-white/10">
          <button
            onClick={onBackToLanding}
            className="flex items-center gap-2 text-xs font-semibold text-stone-300 hover:text-emerald-400 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Public Landing Page</span>
          </button>
          <BrandLogo size="sm" />
        </header>

        <main className="max-w-md mx-auto w-full my-12 bg-[#10131A] rounded-3xl p-6 sm:p-8 border border-white/15 shadow-2xl text-center">
          <div className="w-16 h-16 rounded-2xl bg-rose-950/60 border border-rose-500/30 text-rose-400 flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-8 h-8" />
          </div>

          <h2 className="text-2xl font-black text-white tracking-tight">Access Restricted</h2>
          <p className="text-sm text-stone-300 mt-2 leading-relaxed">
            {error || 'Invalid or missing dashboard access token.'}
          </p>

          <div className="mt-5 p-4 rounded-xl bg-stone-900/90 border border-white/10 text-left text-xs text-stone-300 space-y-2">
            <div className="font-semibold text-stone-200 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>How Private Dashboard Links Work:</span>
            </div>
            <p className="text-stone-400 text-[11px] leading-relaxed">
              Every Fitbymacro subscriber receives a dedicated, secret dashboard link directly in their WhatsApp chat upon activating their trial.
            </p>
          </div>

          {/* Quick options to test demo or enter token */}
          <div className="space-y-3 mt-6">
            <button
              type="button"
              onClick={() => {
                if (onChangeToken) onChangeToken('demo_user');
              }}
              className="w-full py-3.5 px-4 rounded-xl font-bold text-sm bg-[#25D366] hover:bg-[#20bd5a] text-stone-950 flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 cursor-pointer transition-all active:scale-[0.98]"
            >
              <span>Access with Verified Demo Token (Alex Morgan)</span>
              <ChevronRight className="w-4 h-4" />
            </button>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (customTokenInput.trim() && onChangeToken) {
                  onChangeToken(customTokenInput.trim());
                }
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                placeholder="Enter personal token (e.g. demo_user)"
                value={customTokenInput}
                onChange={(e) => setCustomTokenInput(e.target.value)}
                className="flex-1 px-3 py-2.5 rounded-xl border border-white/15 bg-stone-950 text-xs text-white placeholder-stone-500 focus:outline-hidden focus:ring-1 focus:ring-emerald-400"
              />
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl text-xs font-bold bg-stone-800 hover:bg-stone-700 text-stone-200 border border-white/10 cursor-pointer transition-colors"
              >
                Verify
              </button>
            </form>

            <button
              type="button"
              onClick={onBackToLanding}
              className="w-full py-2.5 text-xs text-stone-400 hover:text-stone-200 transition-colors cursor-pointer"
            >
              Return to Public Landing Page
            </button>
          </div>
        </main>

        <footer className="text-center text-xs text-stone-400 py-4">
          Fitbymacro AI WhatsApp Nutrition Assistant • Privacy-First Architecture
        </footer>
      </div>
    );
  }

  // Calculate percentage of goal consumed
  const percentConsumed = Math.min(100, Math.round((data.summary.consumed / data.summary.dailyGoal) * 100));
  const remainingCals = Math.max(0, data.summary.dailyGoal - data.summary.consumed);

  // Filtered meals
  const filteredMeals = data.meals.filter((meal) => {
    if (activeMealFilter === 'all') return true;
    return meal.mealType === activeMealFilter;
  });

  // Calculate macro percentages
  const proteinPercent = Math.min(100, Math.round((data.macros.protein.consumed / data.macros.protein.target) * 100));
  const carbsPercent = Math.min(100, Math.round((data.macros.carbs.consumed / data.macros.carbs.target) * 100));
  const fatPercent = Math.min(100, Math.round((data.macros.fat.consumed / data.macros.fat.target) * 100));

  // Progress ring circumference math (r=68, strokeWidth=12 -> circ = 2 * PI * 68 = 427.25)
  const radius = 68;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentConsumed / 100) * circumference;

  return (
    <div className="min-h-screen bg-[#0D1210] text-[#F2F5F1] flex flex-col selection:bg-[#A8C9B0] selection:text-[#0D1210]">
      {/* Top Banner indicating Private Verified Dashboard */}
      <div className="bg-[#151D18] border-b border-[#A8C9B0]/25 px-4 py-2 text-center text-xs text-[#A8C9B0] flex items-center justify-center gap-2 flex-wrap">
        <span className="flex h-2 w-2 relative">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#A8C9B0] opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-[#A8C9B0]"></span>
        </span>
        <span className="font-semibold">Private Personal Dashboard:</span>
        <span className="text-[#A6B0AA]">Verified via backend token ({token})</span>
        <span className="hidden sm:inline text-[#A6B0AA]/50">•</span>
        <span className="hidden sm:inline text-[#A6B0AA]">Live synchronized with your WhatsApp</span>
      </div>

      {/* Main Navbar for Dashboard */}
      <header className="sticky top-0 z-30 bg-[#0D1210]/95 backdrop-blur-md border-b border-[#A8C9B0]/15 px-4 sm:px-8 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={onBackToLanding}
            className="flex items-center gap-1.5 text-xs font-semibold text-[#A6B0AA] hover:text-[#F2F5F1] bg-[#151D18] hover:bg-[#1E2922] px-3 py-1.5 rounded-lg border border-[#A8C9B0]/20 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Landing Page</span>
          </button>
          <div className="flex items-center gap-2.5">
            <BrandLogo size="sm" />
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm sm:text-base font-black text-[#F2F5F1] tracking-tight">{data.user.name}'s Dashboard</h1>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#25D366] bg-emerald-950/90 px-2 py-0.5 rounded border border-emerald-500/30">
                  Active Member
                </span>
              </div>
              <p className="text-[11px] text-stone-400 flex items-center gap-1.5">
                <MessageSquare className="w-3 h-3 text-[#25D366]" />
                <span>{data.user.phoneNumber}</span>
                <span className="text-stone-600">•</span>
                <span className="text-stone-400">{data.user.goalPace}</span>
              </p>
            </div>
          </div>
        </div>

        {/* Right action controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={handleCopyLink}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-stone-900 hover:bg-stone-800 border border-white/15 text-xs font-semibold text-stone-200 transition-colors cursor-pointer"
            title="Bookmark or copy your private dashboard link"
          >
            {copiedLink ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-stone-400" />}
            <span>{copiedLink ? 'Copied Link!' : 'Bookmark Link'}</span>
          </button>

          <button
            onClick={() => setShowSimulateModal(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-500/40 text-xs font-bold text-emerald-300 transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden sm:inline">Simulate WhatsApp Log</span>
            <span className="sm:hidden">+ Meal</span>
          </button>
        </div>
      </header>

      {/* Main Dashboard Container */}
      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6 sm:space-y-8 flex-1">
        {/* Date & Live Sync Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#10131A] p-4 rounded-2xl border border-white/10 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-stone-900 border border-white/10 flex items-center justify-center text-emerald-400">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-sm sm:text-base text-white">Today's Nutrition Summary</span>
                <span className="text-xs text-stone-400 font-mono">
                  {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                </span>
              </div>
              <p className="text-xs text-stone-400 flex items-center gap-1.5 mt-0.5">
                <span className="w-2 h-2 rounded-full bg-[#25D366]" />
                <span>Last updated: {data.lastSyncedAt}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <button
              onClick={() => fetchDashboardData(token)}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-stone-900 hover:bg-stone-800 text-stone-300 text-xs font-medium border border-white/10 transition-colors cursor-pointer"
            >
              <RefreshCw className="w-3 h-3 text-stone-400" />
              <span>Refresh</span>
            </button>
            <div className="px-3 py-1.5 rounded-lg bg-emerald-950/60 border border-emerald-500/30 text-emerald-300 text-xs font-medium flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#25D366]" />
              <span>Target calibrated with Mifflin St. Jeor</span>
            </div>
          </div>
        </div>

        {/* 1. SUMMARY CARDS (Daily Goal, Consumed, Remaining, Burned) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {/* Daily Goal */}
          <div className="bg-[#10131A] p-4 sm:p-5 rounded-2xl border border-white/10 shadow-sm relative overflow-hidden group hover:border-emerald-500/30 transition-all">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-stone-400">Daily Goal</span>
              <div className="w-8 h-8 rounded-xl bg-emerald-950/60 text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
                <Flame className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2.5 flex items-baseline gap-1.5">
              <span className="text-2xl sm:text-3xl font-black text-white font-mono">{data.summary.dailyGoal.toLocaleString()}</span>
              <span className="text-xs text-stone-400 font-medium">kcal</span>
            </div>
            <p className="text-[11px] text-stone-400 mt-1">Calorie budget for target pace</p>
          </div>

          {/* Consumed */}
          <div className="bg-[#10131A] p-4 sm:p-5 rounded-2xl border border-white/10 shadow-sm relative overflow-hidden group hover:border-emerald-500/30 transition-all">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-stone-400">Consumed</span>
              <div className="w-8 h-8 rounded-xl bg-teal-950/60 text-teal-400 border border-teal-500/30 flex items-center justify-center">
                <Utensils className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2.5 flex items-baseline gap-1.5">
              <span className="text-2xl sm:text-3xl font-black text-emerald-400 font-mono">{data.summary.consumed.toLocaleString()}</span>
              <span className="text-xs text-stone-400 font-medium">kcal</span>
            </div>
            <div className="mt-1 flex items-center gap-1 text-[11px] text-stone-400">
              <span className="font-semibold text-emerald-400">{percentConsumed}%</span>
              <span>of daily limit</span>
            </div>
          </div>

          {/* Remaining */}
          <div className="bg-[#10131A] p-4 sm:p-5 rounded-2xl border border-white/10 shadow-sm relative overflow-hidden group hover:border-emerald-500/30 transition-all">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-stone-400">Remaining</span>
              <div className="w-8 h-8 rounded-xl bg-amber-950/60 text-amber-400 border border-amber-500/30 flex items-center justify-center">
                <Zap className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2.5 flex items-baseline gap-1.5">
              <span className="text-2xl sm:text-3xl font-black text-white font-mono">{remainingCals.toLocaleString()}</span>
              <span className="text-xs text-stone-400 font-medium">kcal</span>
            </div>
            <p className="text-[11px] text-stone-400 mt-1">
              {remainingCals > 0 ? 'Safe runway for dinner & snacks' : 'Limit reached for today'}
            </p>
          </div>

          {/* Burned */}
          <div className="bg-[#10131A] p-4 sm:p-5 rounded-2xl border border-white/10 shadow-sm relative overflow-hidden group hover:border-emerald-500/30 transition-all">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-stone-400">Burned</span>
              <div className="w-8 h-8 rounded-xl bg-rose-950/60 text-rose-400 border border-rose-500/30 flex items-center justify-center">
                <Activity className="w-4 h-4" />
              </div>
            </div>
            <div className="mt-2.5 flex items-baseline gap-1.5">
              <span className="text-2xl sm:text-3xl font-black text-rose-400 font-mono">{data.summary.burned.toLocaleString()}</span>
              <span className="text-xs text-stone-400 font-medium">kcal</span>
            </div>
            <p className="text-[11px] text-stone-400 mt-1">Exercise & active calorie expenditure</p>
          </div>
        </div>

        {/* 2. PROGRESS RING & MACRO BREAKDOWN (Two-Column Interactive Block) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Circular Progress Ring */}
          <div className="lg:col-span-5 bg-[#10131A] rounded-3xl p-6 sm:p-7 border border-white/10 shadow-sm flex flex-col items-center justify-center text-center relative overflow-hidden">
            <div className="w-full flex items-center justify-between mb-4 pb-2 border-b border-white/10">
              <span className="text-xs font-bold uppercase tracking-wider text-stone-400">Daily Calorie Balance</span>
              <span className="text-xs font-semibold text-emerald-400 bg-emerald-950/80 px-2.5 py-0.5 rounded-full border border-emerald-500/30">
                {percentConsumed}% Logged
              </span>
            </div>

            {/* SVG Ring */}
            <div className="relative w-48 h-48 sm:w-56 sm:h-56 my-2 flex items-center justify-center">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 160 160">
                {/* Background Ring */}
                <circle
                  cx="80"
                  cy="80"
                  r={radius}
                  stroke="currentColor"
                  strokeWidth="12"
                  className="text-stone-800"
                  fill="transparent"
                />
                {/* Progress Ring with Gradient */}
                <circle
                  cx="80"
                  cy="80"
                  r={radius}
                  stroke="url(#ringGradient)"
                  strokeWidth="12"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  className="transition-all duration-700 ease-out"
                  fill="transparent"
                />
                <defs>
                  <linearGradient id="ringGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#10B981" />
                    <stop offset="50%" stopColor="#14B8A6" />
                    <stop offset="100%" stopColor="#25D366" />
                  </linearGradient>
                </defs>
              </svg>

              {/* Inside Ring Content */}
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-3xl sm:text-4xl font-black text-white font-mono tracking-tight">
                  {data.summary.consumed}
                </span>
                <span className="text-[11px] font-bold text-stone-400 uppercase tracking-wider">
                  / {data.summary.dailyGoal} kcal
                </span>
                <span className="text-xs text-emerald-400 font-semibold mt-1">
                  {remainingCals} kcal left
                </span>
              </div>
            </div>

            {/* Motivational Pace Tag */}
            <div className="mt-3 w-full bg-stone-900/90 rounded-xl p-3 border border-white/10 flex items-center justify-between text-xs">
              <span className="text-stone-300 font-medium">Projected Outcome:</span>
              <span className="text-emerald-400 font-bold flex items-center gap-1">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>On Pace ({data.user.goalPace})</span>
              </span>
            </div>
          </div>

          {/* 3. MACRO BREAKDOWN (Protein, Carbs, Fat with Progress Bars) */}
          <div className="lg:col-span-7 bg-[#10131A] rounded-3xl p-6 sm:p-7 border border-white/10 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4 pb-2 border-b border-white/10">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-stone-400">Macro Targets</span>
                  <span className="text-[10px] text-stone-400 bg-stone-900 px-2 py-0.5 rounded border border-white/10">
                    Grams & Percentages
                  </span>
                </div>
                <span className="text-xs text-stone-400">1.8g protein per kg goal</span>
              </div>

              <div className="space-y-5">
                {/* Protein Bar */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                      <span className="font-bold text-white text-sm">Protein</span>
                      <span className="text-stone-400 text-[11px]">(Muscle preservation & satiety)</span>
                    </div>
                    <div className="flex items-center gap-1.5 font-mono">
                      <span className="font-bold text-emerald-300 text-sm">{data.macros.protein.consumed}g</span>
                      <span className="text-stone-400">/ {data.macros.protein.target}g</span>
                      <span className="text-[11px] text-stone-400 font-sans font-bold">({proteinPercent}%)</span>
                    </div>
                  </div>
                  <div className="w-full bg-stone-900 h-3 rounded-full overflow-hidden border border-white/10">
                    <div
                      className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-500"
                      style={{ width: `${proteinPercent}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[10px] text-stone-400">
                    <span>{Math.round(data.macros.protein.consumed * 4)} kcal from protein</span>
                    <span>{Math.max(0, data.macros.protein.target - data.macros.protein.consumed)}g remaining</span>
                  </div>
                </div>

                {/* Carbohydrates Bar */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                      <span className="font-bold text-white text-sm">Carbohydrates</span>
                      <span className="text-stone-400 text-[11px]">(Glycogen & daily energy)</span>
                    </div>
                    <div className="flex items-center gap-1.5 font-mono">
                      <span className="font-bold text-amber-300 text-sm">{data.macros.carbs.consumed}g</span>
                      <span className="text-stone-400">/ {data.macros.carbs.target}g</span>
                      <span className="text-[11px] text-stone-400 font-sans font-bold">({carbsPercent}%)</span>
                    </div>
                  </div>
                  <div className="w-full bg-stone-900 h-3 rounded-full overflow-hidden border border-white/10">
                    <div
                      className="h-full bg-gradient-to-r from-amber-500 to-yellow-400 rounded-full transition-all duration-500"
                      style={{ width: `${carbsPercent}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[10px] text-stone-400">
                    <span>{Math.round(data.macros.carbs.consumed * 4)} kcal from carbs</span>
                    <span>{Math.max(0, data.macros.carbs.target - data.macros.carbs.consumed)}g remaining</span>
                  </div>
                </div>

                {/* Dietary Fats Bar */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full bg-purple-400" />
                      <span className="font-bold text-white text-sm">Healthy Fats</span>
                      <span className="text-stone-400 text-[11px]">(Hormonal balance & cell function)</span>
                    </div>
                    <div className="flex items-center gap-1.5 font-mono">
                      <span className="font-bold text-purple-300 text-sm">{data.macros.fat.consumed}g</span>
                      <span className="text-stone-400">/ {data.macros.fat.target}g</span>
                      <span className="text-[11px] text-stone-400 font-sans font-bold">({fatPercent}%)</span>
                    </div>
                  </div>
                  <div className="w-full bg-stone-900 h-3 rounded-full overflow-hidden border border-white/10">
                    <div
                      className="h-full bg-gradient-to-r from-purple-500 to-rose-400 rounded-full transition-all duration-500"
                      style={{ width: `${fatPercent}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[10px] text-stone-400">
                    <span>{Math.round(data.macros.fat.consumed * 9)} kcal from fats</span>
                    <span>{Math.max(0, data.macros.fat.target - data.macros.fat.consumed)}g remaining</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Quick Advice */}
            <div className="mt-5 pt-3 border-t border-white/10 flex items-center justify-between text-xs text-stone-400">
              <span className="flex items-center gap-1.5 text-stone-300">
                <Sparkles className="w-3.5 h-3.5 text-[#25D366]" />
                <span>Tip: Aim for at least 30g protein at your next meal to hit target.</span>
              </span>
              <button
                type="button"
                onClick={() => setShowSimulateModal(true)}
                className="text-emerald-400 hover:text-emerald-300 font-semibold cursor-pointer underline text-[11px]"
              >
                + Log via WhatsApp
              </button>
            </div>
          </div>
        </div>

        {/* 4. TODAY'S MEAL LIST WITH CALORIE & MACRO BREAKDOWN FOR EACH MEAL */}
        <div className="bg-[#10131A] rounded-3xl p-6 sm:p-7 border border-white/10 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/10">
            <div>
              <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
                <span>Today's Logged Meals</span>
                <span className="text-xs font-mono font-bold text-emerald-300 bg-emerald-950 px-2 py-0.5 rounded-full border border-emerald-800">
                  {data.meals.length} Meals
                </span>
              </h2>
              <p className="text-xs text-stone-400 mt-0.5">
                Automatically identified from your WhatsApp photos, voice memos, and text messages.
              </p>
            </div>

            {/* Filter Tabs */}
            <div className="flex items-center gap-1 bg-stone-900/80 p-1 rounded-xl border border-white/10 text-xs overflow-x-auto">
              {(['all', 'breakfast', 'lunch', 'dinner', 'snack'] as const).map((filter) => (
                <button
                  key={filter}
                  onClick={() => setActiveMealFilter(filter)}
                  className={`px-3 py-1.5 rounded-lg capitalize font-medium transition-colors cursor-pointer ${
                    activeMealFilter === filter
                      ? 'bg-emerald-500 text-stone-950 font-bold shadow-xs'
                      : 'text-stone-400 hover:text-white'
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>

          {/* Meals Cards Grid / List */}
          <div className="space-y-3">
            {filteredMeals.length === 0 ? (
              <div className="text-center py-8 text-stone-400 text-sm">
                No {activeMealFilter !== 'all' ? activeMealFilter : ''} meals logged yet today.
              </div>
            ) : (
              filteredMeals.map((meal) => {
                const getBadgeIcon = (method: string) => {
                  if (method === 'whatsapp_photo') return <Camera className="w-3 h-3 text-emerald-400" />;
                  if (method === 'whatsapp_voice') return <Mic className="w-3 h-3 text-teal-400" />;
                  return <MessageSquare className="w-3 h-3 text-emerald-400" />;
                };

                const getBadgeLabel = (method: string) => {
                  if (method === 'whatsapp_photo') return 'WhatsApp Photo';
                  if (method === 'whatsapp_voice') return 'WhatsApp Voice';
                  return 'WhatsApp Text';
                };

                return (
                  <div
                    key={meal.id}
                    className="p-4 sm:p-5 rounded-2xl bg-[#141822] border border-white/10 hover:border-white/20 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    {/* Left Meal Details */}
                    <div className="space-y-1.5 flex-1 min-w-0">
                      <div className="flex items-center gap-2.5 flex-wrap">
                        <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-500/30">
                          {meal.mealType}
                        </span>
                        <h3 className="font-bold text-white text-base truncate">{meal.name}</h3>
                        <span className="text-xs text-stone-400 flex items-center gap-1 font-mono">
                          <Clock className="w-3 h-3 text-stone-500" />
                          <span>{meal.time}</span>
                        </span>
                      </div>

                      {meal.description && (
                        <p className="text-xs text-stone-400 leading-relaxed max-w-2xl">{meal.description}</p>
                      )}

                      <div className="flex items-center gap-2 pt-0.5">
                        <span className="inline-flex items-center gap-1 text-[11px] text-stone-400 bg-stone-900/90 px-2 py-0.5 rounded-md border border-white/10">
                          {getBadgeIcon(meal.loggedVia)}
                          <span>{getBadgeLabel(meal.loggedVia)}</span>
                        </span>
                      </div>
                    </div>

                    {/* Right Calories & Macro Breakdown for this specific meal */}
                    <div className="flex items-center gap-3 sm:gap-6 border-t md:border-t-0 pt-3 md:pt-0 border-white/10 shrink-0">
                      {/* Total Calories */}
                      <div className="text-left md:text-right">
                        <div className="text-lg sm:text-xl font-black text-white font-mono">{meal.calories}</div>
                        <div className="text-[10px] text-stone-400 uppercase tracking-wider font-semibold">Calories</div>
                      </div>

                      {/* Specific Macros (Protein / Carbs / Fat) */}
                      <div className="flex items-center gap-2 sm:gap-3 bg-stone-900/80 p-2.5 rounded-xl border border-white/10">
                        {/* Protein */}
                        <div className="text-center px-1">
                          <div className="text-xs font-bold font-mono text-emerald-300">{meal.protein}g</div>
                          <div className="text-[10px] text-stone-400">Protein</div>
                        </div>
                        <div className="w-px h-6 bg-white/10" />
                        {/* Carbs */}
                        <div className="text-center px-1">
                          <div className="text-xs font-bold font-mono text-amber-300">{meal.carbs}g</div>
                          <div className="text-[10px] text-stone-400">Carbs</div>
                        </div>
                        <div className="w-px h-6 bg-white/10" />
                        {/* Fat */}
                        <div className="text-center px-1">
                          <div className="text-xs font-bold font-mono text-purple-300">{meal.fat}g</div>
                          <div className="text-[10px] text-stone-400">Fat</div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* WhatsApp Bot Direct Connection Card */}
        <div className="bg-gradient-to-r from-emerald-950/60 via-[#10131A] to-teal-950/60 rounded-3xl p-6 border border-emerald-500/30 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#25D366] text-stone-950 flex items-center justify-center font-bold text-xl shadow-lg shrink-0">
              <MessageSquare className="w-6 h-6 fill-stone-950" />
            </div>
            <div>
              <h3 className="font-extrabold text-white text-base">Want to log your next meal right now?</h3>
              <p className="text-xs text-stone-300 mt-0.5">
                Simply send a quick photo, audio recording, or text to your Fitbymacro WhatsApp bot.
              </p>
            </div>
          </div>

          <a
            href={`https://wa.me/19863056931?text=Hey%20Fitbymacro!%20Logging%20my%20next%20meal%20for%20my%20dashboard%20(${data.user.name}).`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto px-5 py-3 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-stone-950 font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 active:scale-[0.98] transition-all cursor-pointer shrink-0"
          >
            <span>Open WhatsApp Chat</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      </main>

      {/* Interactive Modal to Simulate WhatsApp Meal Logging */}
      {showSimulateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/80 backdrop-blur-md animate-fade-in">
          <div className="bg-[#10131A] text-white w-full max-w-md rounded-3xl p-6 border border-white/15 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-white/10">
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-lg bg-emerald-950 text-emerald-400 border border-emerald-500/30">
                  <MessageSquare className="w-4 h-4" />
                </span>
                <h3 className="text-base font-bold text-white">Simulate WhatsApp Meal</h3>
              </div>
              <button
                onClick={() => setShowSimulateModal(false)}
                className="text-stone-400 hover:text-white text-xs cursor-pointer"
              >
                ✕ Close
              </button>
            </div>

            <p className="text-xs text-stone-400">
              Simulates sending a meal to your WhatsApp bot. Watch your summary cards, circular ring, and macro bars update in real time!
            </p>

            <form onSubmit={handleSimulateMeal} className="space-y-3.5 text-xs">
              <div>
                <label className="block text-stone-300 font-semibold mb-1">Meal Title</label>
                <input
                  type="text"
                  required
                  value={simMealName}
                  onChange={(e) => setSimMealName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-stone-900 border border-white/15 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-stone-300 font-semibold mb-1">Meal Slot</label>
                  <select
                    value={simMealType}
                    onChange={(e) => setSimMealType(e.target.value as any)}
                    className="w-full px-2.5 py-2 rounded-xl bg-stone-900 border border-white/15 text-white"
                  >
                    <option value="breakfast">Breakfast</option>
                    <option value="lunch">Lunch</option>
                    <option value="dinner">Dinner</option>
                    <option value="snack">Snack</option>
                  </select>
                </div>

                <div>
                  <label className="block text-stone-300 font-semibold mb-1">WhatsApp Channel</label>
                  <select
                    value={simLoggedVia}
                    onChange={(e) => setSimLoggedVia(e.target.value as any)}
                    className="w-full px-2.5 py-2 rounded-xl bg-stone-900 border border-white/15 text-white"
                  >
                    <option value="whatsapp_photo">📸 Photo Log</option>
                    <option value="whatsapp_voice">🎙️ Voice Memo</option>
                    <option value="whatsapp_text">💬 Text Message</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2">
                <div>
                  <label className="block text-stone-400 text-[11px] mb-1">Calories</label>
                  <input
                    type="number"
                    value={simCalories}
                    onChange={(e) => setSimCalories(Number(e.target.value))}
                    className="w-full px-2 py-1.5 rounded-lg bg-stone-900 border border-white/15 text-white text-center font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-stone-400 text-[11px] mb-1">Protein (g)</label>
                  <input
                    type="number"
                    value={simProtein}
                    onChange={(e) => setSimProtein(Number(e.target.value))}
                    className="w-full px-2 py-1.5 rounded-lg bg-stone-900 border border-white/15 text-emerald-300 text-center font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-stone-400 text-[11px] mb-1">Carbs (g)</label>
                  <input
                    type="number"
                    value={simCarbs}
                    onChange={(e) => setSimCarbs(Number(e.target.value))}
                    className="w-full px-2 py-1.5 rounded-lg bg-stone-900 border border-white/15 text-amber-300 text-center font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-stone-400 text-[11px] mb-1">Fat (g)</label>
                  <input
                    type="number"
                    value={simFat}
                    onChange={(e) => setSimFat(Number(e.target.value))}
                    className="w-full px-2 py-1.5 rounded-lg bg-stone-900 border border-white/15 text-purple-300 text-center font-mono font-bold"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={simulating}
                className="w-full mt-2 py-3 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-stone-950 font-bold flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-emerald-500/20 active:scale-[0.98] transition-all"
              >
                <span>{simulating ? 'Syncing to backend...' : 'Log & Sync to Personal Dashboard'}</span>
                <CheckCircle2 className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
