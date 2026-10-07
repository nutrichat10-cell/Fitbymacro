import { Sex, ActivityLevel } from '../types';

export const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, { factor: number; label: string; description: string }> = {
  low: {
    factor: 1.2,
    label: 'Low',
    description: 'Sedentary, desk job, minimal daily movement',
  },
  light: {
    factor: 1.375,
    label: 'Light',
    description: 'Light exercise 1-2 days/week, 5,000-7,000 steps',
  },
  moderate: {
    factor: 1.55,
    label: 'Moderate',
    description: 'Moderate training 3-4 days/week or active on feet',
  },
  high: {
    factor: 1.725,
    label: 'High',
    description: 'Intense training 5-6 days/week or physical labor',
  },
  very_high: {
    factor: 1.9,
    label: 'Very High',
    description: 'Athlete, daily heavy training or heavy physical work',
  },
  sedentary: {
    factor: 1.2,
    label: 'Low',
    description: 'Little or no exercise, desk job',
  },
  lightly_active: {
    factor: 1.375,
    label: 'Light',
    description: 'Light exercise 1-3 days/week, daily walks',
  },
  active: {
    factor: 1.55,
    label: 'Moderate',
    description: 'Moderate exercise 3-5 days/week, gym or running',
  },
  very_active: {
    factor: 1.725,
    label: 'High',
    description: 'Hard exercise 6-7 days/week, physical job or intense training',
  },
};

/**
 * Calculates Basal Metabolic Rate using the Mifflin St. Jeor equation.
 * Men: BMR = (10 × weight in kg) + (6.25 × height in cm) - (5 × age in years) + 5
 * Women: BMR = (10 × weight in kg) + (6.25 × height in cm) - (5 × age in years) - 161
 */
export function calculateMifflinStJeorBMR(
  sex: Sex,
  weightKg: number,
  heightCm: number,
  ageYears: number
): number {
  if (weightKg <= 0 || heightCm <= 0 || ageYears <= 0) return 0;
  const base = 10 * weightKg + 6.25 * heightCm - 5 * ageYears;
  let bmr = base;
  if (sex === 'male') {
    bmr = base + 5;
  } else if (sex === 'female') {
    bmr = base - 161;
  } else {
    bmr = base - 78; // average between male and female
  }
  return Math.round(Math.max(bmr, 800));
}

/**
 * Calculates Total Daily Energy Expenditure (maintenance calories)
 */
export function calculateTDEE(bmr: number, activityLevel: ActivityLevel): number {
  const multiplier = ACTIVITY_MULTIPLIERS[activityLevel]?.factor || 1.375;
  return Math.round(bmr * multiplier);
}

/**
 * Calculates Body Mass Index (BMI) = weight (kg) / (height (m))^2
 */
export function calculateBMI(weightKg: number, heightCm: number): number {
  if (weightKg <= 0 || heightCm <= 0) return 0;
  const heightMeters = heightCm / 100;
  const bmi = weightKg / (heightMeters * heightMeters);
  return parseFloat(bmi.toFixed(1));
}

/**
 * Minimum safe BMI threshold established by World Health Organization (WHO)
 */
export const MIN_SAFE_BMI = 18.5;
export const MAX_RECOMMENDED_DEFICIT = 1000; // max 2 lbs/week safe deficit

/**
 * Calculates the lowest safe weight target for a given height based on BMI >= 18.5
 */
export function getMinimumSafeWeightKg(heightCm: number): number {
  if (heightCm <= 0) return 0;
  const heightMeters = heightCm / 100;
  const minWeight = MIN_SAFE_BMI * (heightMeters * heightMeters);
  return parseFloat(minWeight.toFixed(1));
}

export function getBmiCategory(bmi: number): {
  label: string;
  colorClass: string;
  badgeClass: string;
} {
  if (bmi < 18.5) {
    return {
      label: 'Underweight',
      colorClass: 'text-amber-400',
      badgeClass: 'bg-amber-950/70 text-amber-300 border-amber-500/40',
    };
  }
  if (bmi < 25) {
    return {
      label: 'Normal weight',
      colorClass: 'text-emerald-400',
      badgeClass: 'bg-emerald-950/70 text-emerald-300 border-emerald-500/40',
    };
  }
  if (bmi < 30) {
    return {
      label: 'Overweight',
      colorClass: 'text-yellow-400',
      badgeClass: 'bg-yellow-950/70 text-yellow-300 border-yellow-500/40',
    };
  }
  return {
    label: 'Obese',
    colorClass: 'text-rose-400',
    badgeClass: 'bg-rose-950/70 text-rose-300 border-rose-500/40',
  };
}

/**
 * Calculates target calories based on desired weekly weight change (pounds per week).
 * 500 kcal deficit or surplus per pound of weight change per week.
 */
export function calculateGoalCalories(
  tdee: number,
  weeklyPoundsChange: number // e.g. -1 for 1 lb loss/wk, +1 for 1 lb gain/wk
): {
  targetCalories: number;
  dailyAdjustment: number;
  isSafe: boolean;
  warning?: string;
} {
  // 500 kcal per pound of weight change per week
  const dailyAdjustment = Math.round(weeklyPoundsChange * 500);
  const rawTarget = tdee + dailyAdjustment;

  // Minimum floor: safe minimum recommended is 1200 for women, 1500 for men
  const minSafeFloor = 1200;
  const isSafe = rawTarget >= minSafeFloor;

  let warning: string | undefined;
  if (rawTarget < minSafeFloor) {
    warning = `For safety and metabolic health, we do not recommend dropping below ${minSafeFloor} calories/day.`;
  }

  return {
    targetCalories: Math.max(rawTarget, minSafeFloor),
    dailyAdjustment,
    isSafe,
    warning,
  };
}
