export type ServicePlatform = 'whatsapp' | 'telegram';

export type FitnessGoal =
  | 'weight_loss'
  | 'muscle_gain'
  | 'maintenance'
  | 'lose_weight'
  | 'build_muscle'
  | 'maintain'
  | 'organization';

export type ActivityLevel =
  | 'low'
  | 'light'
  | 'moderate'
  | 'high'
  | 'very_high'
  | 'sedentary'
  | 'lightly_active'
  | 'active'
  | 'very_active';

export type WeightLossPace = 'slow_healthy' | 'moderate' | 'fast' | 'maintain';

export type Sex = 'male' | 'female' | 'other';

export interface OnboardingData {
  goal: FitnessGoal | null;
  activityLevel: ActivityLevel | null;
  servicePlatform?: ServicePlatform;
  weightLossPace?: WeightLossPace;
  sex?: Sex;
  age?: number;
  heightCm?: number;
  weightKg?: number;
  goalWeightKg?: number;
  targetWeightKg?: number;
  progressRateKgPerWeek?: number;
  weeklyPoundsChange?: number; // e.g. -1, -0.5, 0, 0.5, 1 lb/week
  bmr?: number;
  bmi?: number;
  maintenanceCalories?: number;
  name: string;
  phoneCountryCode: string;
  phoneNumber: string;
  email?: string;
  targetDailyCalories?: number;
  targetProteinGrams?: number;
  subscriptionPlan?: 'monthly' | 'yearly';
}

export interface PricingPlan {
  id: 'trial' | 'monthly' | 'annual';
  name: string;
  badge?: string;
  price: string;
  period: string;
  billingNote: string;
  description: string;
  features: string[];
  ctaText: string;
  highlighted?: boolean;
}

export interface Testimonial {
  id: string;
  name: string;
  location: string;
  avatar: string;
  result: string;
  quote: string;
  rating: number;
  streakDays: number;
  highlightTag: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category?: string;
}

export interface DemoMeal {
  id: string;
  title: string;
  userMessage: string;
  hasPhoto?: boolean;
  photoUrl?: string;
  hasAudio?: boolean;
  audioDuration?: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  confidence: number;
  summary: string;
  breakdown: { item: string; portion: string; cals: number; p: number }[];
  dailyProgress: {
    consumed: number;
    target: number;
    percentage: number;
  };
}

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

export interface UserDashboardData {
  user: {
    id: string;
    name: string;
    firstName?: string;
    lastName?: string;
    phoneNumber: string;
    goalPace: string;
    joinedDate: string;
    goal?: string | null;
    status?: 'trial' | 'active' | 'pending_payment' | 'expired' | 'canceled';
    trialEndsAt?: string | null;
    subscriptionPlan?: 'monthly' | 'yearly';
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
  meals: MealItem[];
  lastSyncedAt: string;
}
