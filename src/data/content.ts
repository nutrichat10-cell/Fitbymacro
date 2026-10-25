import { FitnessGoal, ActivityLevel, PricingPlan, Testimonial, FaqItem, DemoMeal } from '../types';

export const GOAL_OPTIONS: {
  id: FitnessGoal;
  title: string;
  subtitle: string;
  iconName: string;
  calorieDeficitSurplus: string;
}[] = [
  {
    id: 'lose_weight',
    title: 'Lose Weight & Fat',
    subtitle: 'Sustainable calorie deficit without feeling starved or giving up treats',
    iconName: 'Flame',
    calorieDeficitSurplus: '-400 kcal deficit',
  },
  {
    id: 'build_muscle',
    title: 'Build Lean Muscle',
    subtitle: 'High-protein targets and optimal fuel for strength and recovery',
    iconName: 'Dumbbell',
    calorieDeficitSurplus: '+250 kcal surplus',
  },
  {
    id: 'maintain',
    title: 'Maintain & Eat Healthier',
    subtitle: 'Balanced nutrition, gut health, and daily mindful eating habits',
    iconName: 'HeartPulse',
    calorieDeficitSurplus: 'Balanced maintenance',
  },
  {
    id: 'organization',
    title: 'Effortless Food Organization',
    subtitle: 'Stop forgetting what you ate without spending hours in clumsy apps',
    iconName: 'Sparkles',
    calorieDeficitSurplus: 'Mindful tracking',
  },
];

export const ACTIVITY_OPTIONS: {
  id: ActivityLevel;
  title: string;
  description: string;
  multiplierText: string;
}[] = [
  {
    id: 'sedentary',
    title: 'Sedentary',
    description: 'Desk job, light walking, under 5,000 steps/day',
    multiplierText: 'Baseline metabolic rate',
  },
  {
    id: 'lightly_active',
    title: 'Lightly Active',
    description: '1-3 light workouts/week or 6,000–9,000 steps/day',
    multiplierText: '+15% calorie allowance',
  },
  {
    id: 'very_active',
    title: 'Very Active',
    description: '4+ intense training sessions/week or physical active job',
    multiplierText: '+30% calorie allowance',
  },
];

export const TESTIMONIALS: Testimonial[] = [
  {
    id: '1',
    name: 'Sarah Jenkins',
    location: 'London, UK',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    result: '-18 lbs in 12 weeks',
    quote: "I finally know what I'm actually eating without hating the process. Traditional logging felt like a second full-time job. With Fitbymacro, I just snap a photo of my plate on WhatsApp and I'm done in 3 seconds.",
    rating: 5,
    streakDays: 84,
    highlightTag: 'Busy Mom & Project Lead',
  },
  {
    id: '2',
    name: 'Marcus Vance',
    location: 'Austin, TX',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    result: '+8 lbs lean muscle',
    quote: "Hitting 160g of protein every day used to mean typing 20 individual ingredients into clumsy databases. Now I just voice-note: 'Had a double scoop whey shake with oats and peanut butter.' The macro breakdown is shockingly accurate.",
    rating: 5,
    streakDays: 112,
    highlightTag: 'CrossFit Athlete',
  },
  {
    id: '3',
    name: 'Elena Rostova',
    location: 'Toronto, Canada',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80',
    result: 'Zero scale anxiety',
    quote: "No weighing every grain of rice. When I eat out with clients or friends at restaurants, I just send a quick picture or text. Fitbymacro gives me peaceful control over my diet without restrictive guilt.",
    rating: 5,
    streakDays: 61,
    highlightTag: 'Management Consultant',
  },
  {
    id: '4',
    name: 'David Kim',
    location: 'San Francisco, CA',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
    result: '-22 lbs overall',
    quote: "The WhatsApp format is genius. I already open WhatsApp 50 times a day to message friends and family, so logging never feels like homework. The daily 9 PM summary keeps me honest and motivated.",
    rating: 5,
    streakDays: 95,
    highlightTag: 'Software Engineer',
  },
];

export const PRICING_PLANS: PricingPlan[] = [
  {
    id: 'monthly',
    name: 'Fitbymacro Full Access',
    badge: '⭐ 5 Days Free • No Credit Card',
    price: '$5',
    period: '/ month',
    billingNote: '5 days free, then $5/month. Cancel anytime in 1 click.',
    description: 'The complete, effortless WhatsApp nutrition tracker with AI photo, voice, and text logging.',
    features: [
      '5-day completely free trial',
      'Then only $5 / month (no hidden fees)',
      'Instant access directly in WhatsApp',
      'Unlimited meal photo, voice note & text logging',
      'Accurate Calorie, Protein, Carb & Fat breakdown',
      'End-of-day nutritional summary & progress streaks',
      '24/7 AI response in under 5 seconds',
      'Cancel anytime with zero lock-in',
    ],
    ctaText: 'Start 5-Day Free Trial',
    highlighted: true,
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-1',
    question: 'How does Fitbymacro work on WhatsApp & Telegram?',
    answer: 'Fitbymacro is an effortless nutrition assistant built directly into WhatsApp and Telegram—the messaging apps you already use every day. There is no separate app to install, no passwords to remember, and no cumbersome database search forms. Simply snap a photo of your plate, record a quick voice note, or text what you ate. Fitbymacro’s multimodal AI identifies your ingredients, estimates portion weights, detects hidden cooking oils, and calculates exact calories, protein, carbs, and fats in under 5 seconds.',
  },
  {
    id: 'faq-2',
    question: 'Do I need to enter a credit card to start the 5-day free trial?',
    answer: 'No credit card or payment information is required upfront to start your 5-day free trial. You receive immediate, unrestricted access to all features—including photo macro logging, voice note transcription, daily nutritional summaries, and your online Personal Dashboard. After 5 days, if you love Fitbymacro, you can continue for just $5/month. If not, your trial expires automatically with zero obligations and no surprise charges.',
  },
  {
    id: 'faq-3',
    question: 'How accurate is the AI at recognizing meals, portions, and hidden oils?',
    answer: 'Fitbymacro uses multimodal vision models trained on extensive nutritional databases, restaurant menus, and real-world home cooking. It accurately identifies ingredients, portion volumes, and automatically accounts for dressings and cooking oils that traditional trackers miss. If your meal had a specific ingredient variance, you can reply with a natural adjustment (e.g., "only ate half" or "used 1 tablespoon olive oil"), and your log updates immediately.',
  },
  {
    id: 'faq-4',
    question: 'Can I log meals using voice notes, photos, and regular text?',
    answer: 'Yes! All three methods are fully supported at all times. You can snap a photo when eating at home or dining out, speak a natural 5-second voice memo while on the go (e.g., "Had two scrambled eggs on sourdough with half an avocado and an Americano"), or type a quick list of ingredients. You can mix and match logging methods throughout your day seamlessly.',
  },
  {
    id: 'faq-5',
    question: 'How are my personalized calorie and macronutrient targets calculated?',
    answer: 'When you get started, our smart BMR & Macro Calculator calculates your baseline metabolic rate using the scientifically validated Mifflin-St Jeor equation. We tailor your daily targets based on your biological sex, age, height, current weight, activity level, and primary goal (weight loss, lean muscle gain, or healthy maintenance). You can also customize or adjust your targets anytime from your Personal Dashboard.',
  },
  {
    id: 'faq-6',
    question: 'How does the online Personal Dashboard work alongside messaging?',
    answer: 'While your day-to-day logging happens friction-free inside WhatsApp or Telegram, you also have private access to your web-based Personal Dashboard. The dashboard provides an interactive overview of your daily calorie progress, macro percentages, meal history with photos, and consistency streaks—updating in real time with every message you log.',
  },
  {
    id: 'faq-7',
    question: 'Does Fitbymacro recognize restaurant meals and takeout dishes?',
    answer: 'Yes! Whether you are dining at popular chains (such as Chipotle, Sweetgreen, or local favorites), ordering takeout, eating home-cooked meals, or grabbing packaged snacks, Fitbymacro recognizes menu items and standard recipes. Just snap a photo or text the dish name to receive an immediate nutritional breakdown.',
  },
  {
    id: 'faq-8',
    question: 'What is the price after the trial, and can I cancel anytime?',
    answer: 'After your 5-day free trial, full access is just $5 per month (less than the price of a single coffee). There are no contracts, lock-in periods, or hidden cancellation fees. You can cancel your subscription at any time with a single click from your Personal Dashboard or by emailing our team at nutrichat10@gmail.com.',
  },
  {
    id: 'faq-9',
    question: 'Is my personal health and nutrition data kept private and secure?',
    answer: 'Your privacy is our top priority. All conversations, photos, and nutritional records are protected with bank-grade 256-bit encryption. We never sell your personal information or share your private health and diet data with third parties or advertisers.',
  },
];

export const DEMO_PRESETS: DemoMeal[] = [
  {
    id: 'text-chicken-rice',
    title: '💬 1-Click Example',
    userMessage: 'Grilled chicken breast (150g), 1 cup jasmine rice, and steamed broccoli with 1 tsp olive oil',
    calories: 514,
    protein: 53,
    carbs: 49,
    fats: 10,
    confidence: 99,
    summary: 'Parsed 150g grilled chicken breast, 1 cup jasmine rice, broccoli & olive oil.',
    breakdown: [
      { item: 'Grilled chicken breast', portion: '150g', cals: 248, p: 46 },
      { item: 'Steamed jasmine rice', portion: '1 cup (150g)', cals: 195, p: 4 },
      { item: 'Steamed broccoli', portion: '1 cup (90g)', cals: 31, p: 3 },
      { item: 'Extra virgin olive oil', portion: '1 tsp (4.5g)', cals: 40, p: 0 },
    ],
    dailyProgress: {
      consumed: 1420,
      target: 2050,
      percentage: 69,
    },
  },
  {
    id: 'photo-eggs',
    title: '📸 Photo: Eggs & Avocado',
    userMessage: 'Breakfast: 2 poached eggs on sourdough with avocado 🥑',
    hasPhoto: true,
    photoUrl: 'https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=600&q=80',
    calories: 520,
    protein: 42,
    carbs: 38,
    fats: 14,
    confidence: 96,
    summary: 'Identified 2 poached eggs, sourdough bread, avocado & olive oil.',
    breakdown: [
      { item: 'Poached eggs (2 eggs)', portion: '100g', cals: 144, p: 26 },
      { item: 'Sourdough toast (1 thick slice)', portion: '65g', cals: 160, p: 6 },
      { item: 'Avocado & olive oil drizzle', portion: '60g', cals: 216, p: 10 },
    ],
    dailyProgress: {
      consumed: 1680,
      target: 2100,
      percentage: 80,
    },
  },
  {
    id: 'voice-salmon',
    title: '🎙️ Voice: Salmon Rice Bowl',
    userMessage: 'Lunch: Grilled wild salmon with jasmine rice and edamame',
    hasAudio: true,
    audioDuration: '0:06',
    calories: 640,
    protein: 48,
    carbs: 54,
    fats: 22,
    confidence: 95,
    summary: 'Transcribed voice note: High-protein wild salmon bowl with complex carbs.',
    breakdown: [
      { item: 'Grilled salmon fillet', portion: '180g', cals: 360, p: 38 },
      { item: 'Steamed jasmine rice', portion: '150g', cals: 195, p: 4 },
      { item: 'Edamame & sesame garnish', portion: '60g', cals: 85, p: 6 },
    ],
    dailyProgress: {
      consumed: 1220,
      target: 2100,
      percentage: 58,
    },
  },
];
