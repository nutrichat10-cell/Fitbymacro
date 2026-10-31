export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface Lesson {
  id: string;
  trackId: string;
  title: string;
  shortDesc: string;
  readTime: string;
  objective: string;
  explanation: string[];
  keyTakeaways: string[];
  practicalExamples: {
    title: string;
    description: string;
    macroImpact?: string;
  }[];
  quiz: QuizQuestion;
}

export interface AcademyTrack {
  id: string;
  title: string;
  iconName: string;
  description: string;
  color: string;
  lessons: Lesson[];
}

export const ACADEMY_TRACKS: AcademyTrack[] = [
  {
    id: 'macronutrients',
    title: 'Macronutrients: Protein, Carbs & Fats',
    iconName: 'Flame',
    description: 'Master the three macro energy sources that fuel your metabolism, build tissue, and sustain health.',
    color: '#1B3E09',
    lessons: [
      {
        id: 'protein-fundamentals',
        trackId: 'macronutrients',
        title: 'Protein: The Building Block of Lean Mass',
        shortDesc: 'Why dietary protein is essential for recovery, satiety, and metabolic rate.',
        readTime: '4 min',
        objective: 'Understand how protein repairs body tissues, stimulates muscle protein synthesis, and suppresses excessive hunger.',
        explanation: [
          'Dietary protein provides 4 calories per gram and is composed of 20 amino acids, 9 of which are essential (meaning the human body cannot synthesize them and must obtain them through food).',
          'Unlike carbohydrates and fats, protein cannot be stored as an energy reservoir in the body. It is constantly utilized for enzyme synthesis, immune function, cell turnover, and skeletal muscle repair.',
          'Protein possesses the highest Thermic Effect of Food (TEF) at approximately 20–30%. This means your body expends roughly 20 to 30 calories simply digesting, absorbing, and metabolizing every 100 calories of protein consumed.',
          'Additionally, protein triggers the release of peptide YY (PYY) and GLP-1 while reducing levels of ghrelin (the hunger hormone), making it the single most satiating macronutrient per calorie.'
        ],
        keyTakeaways: [
          '4 calories per gram; highest thermic effect (20–30%).',
          '9 essential amino acids must come from food.',
          'Optimal target for active individuals: 1.6 to 2.2 grams per kilogram of body weight.'
        ],
        practicalExamples: [
          {
            title: 'Complete Animal Proteins',
            description: 'Chicken breast, turkey, eggs, wild salmon, and Greek yogurt provide all 9 essential amino acids in optimal ratios for muscle protein synthesis.',
            macroImpact: '150g grilled chicken = ~36g protein, 0g carbs, 4g fats'
          },
          {
            title: 'High-Protein Plant Combinations',
            description: 'Pairing legumes (lentils, black beans) with whole grains (brown rice, quinoa) or consuming tofu, tempeh, and edamame achieves complete amino acid profiles.',
            macroImpact: '1 cup cooked lentils + 1/2 cup quinoa = ~24g protein, 60g carbs, 3g fats'
          }
        ],
        quiz: {
          id: 'q-protein',
          question: 'What percentage of the calories in dietary protein are burned through digestion (Thermic Effect of Food)?',
          options: ['0–3%', '5–10%', '20–30%', '45–50%'],
          correctIndex: 2,
          explanation: 'Protein has a high Thermic Effect of Food of 20–30%, meaning about a quarter of its energy is spent purely during digestion and metabolic processing.'
        }
      },
      {
        id: 'carbs-energy',
        trackId: 'macronutrients',
        title: 'Carbohydrates: Primary Metabolic Fuel',
        shortDesc: 'Demystifying complex vs simple carbs, fiber, and glycogen replenishment.',
        readTime: '4 min',
        objective: 'Differentiate between simple sugars and complex fiber-rich carbohydrates, and learn how glycogen powers daily vitality.',
        explanation: [
          'Carbohydrates yield 4 calories per gram and are your central nervous system and brain’s preferred energy source. During moderate to high-intensity physical activity, carbs are the most efficient fuel.',
          'When consumed, carbs break down into glucose. Excess glucose is stored in skeletal muscle and the liver as glycogen (roughly 400–600 grams total storage in an average adult).',
          'The quality of carbohydrates matters significantly. Complex carbohydrates contain long starch chains and dietary fiber, slowing gastric emptying, stabilizing blood sugar, and feeding the gut microbiome.',
          'Refined carbohydrates and added sugars enter the bloodstream rapidly, causing rapid spikes and crashes in insulin and energy, which often lead to premature hunger.'
        ],
        keyTakeaways: [
          '4 calories per gram; stored in muscle and liver as glycogen.',
          'Focus on whole-food complex carbs: oats, sweet potatoes, quinoa, berries, legumes.',
          'Dietary fiber (minimum 25–35g/day) improves cholesterol and digestive health.'
        ],
        practicalExamples: [
          {
            title: 'Sustained Morning Fuel',
            description: 'Old-fashioned rolled oats cooked with water or milk, topped with blueberries and chia seeds, digest slowly over 3–4 hours.',
            macroImpact: '1/2 cup dry oats + 1/2 cup berries = 32g complex carbs, 6g fiber'
          },
          {
            title: 'Rapid Glycogen Recovery',
            description: 'A ripe banana eaten within 45 minutes after an intense workout rapidly restores depleted muscle glycogen without gastrointestinal distress.',
            macroImpact: '1 medium banana = 27g carbs, 3g fiber, 450mg potassium'
          }
        ],
        quiz: {
          id: 'q-carbs',
          question: 'Where does the human body primarily store usable carbohydrate reserves?',
          options: ['In adipose fat tissue', 'In the liver and skeletal muscle tissue', 'In bone marrow', 'In the kidneys'],
          correctIndex: 1,
          explanation: 'Carbohydrates are stored as glycogen in liver tissue (~100g) and skeletal muscle tissue (~400-500g) to supply blood glucose and power muscular contraction.'
        }
      },
      {
        id: 'dietary-fats',
        trackId: 'macronutrients',
        title: 'Dietary Fats: Hormones & Cellular Structure',
        shortDesc: 'Why healthy fats are crucial for brain function, vitamin absorption, and hormone synthesis.',
        readTime: '4 min',
        objective: 'Understand why fat is not an enemy, how it supports lipid-soluble vitamins, and which fatty acids promote cardiovascular health.',
        explanation: [
          'Dietary fat is energy-dense, supplying 9 calories per gram. Far from being something to eliminate, fats are essential for steroid hormone production (including testosterone and estrogen) and cell membrane integrity.',
          'Vitamins A, D, E, and K are fat-soluble. Without sufficient dietary lipid intake, your intestinal tract cannot absorb these vital micronutrients effectively.',
          'Monounsaturated fats (found in extra virgin olive oil, avocados, almonds) and polyunsaturated omega-3 fatty acids (found in salmon, walnuts, flaxseeds) reduce systemic inflammation and support heart health.',
          'Trans fats and excessively oxidized industrial oils should be minimized, as they promote systemic inflammation and elevate LDL cholesterol.'
        ],
        keyTakeaways: [
          '9 calories per gram (highest caloric density).',
          'Essential for absorbing vitamins A, D, E, and K.',
          'Prioritize monounsaturated fats (EVOO, avocado) and omega-3s (fatty fish, chia).'
        ],
        practicalExamples: [
          {
            title: 'Cardioprotective Cooking',
            description: 'Dressing fresh leafy greens with 1 tablespoon of cold-pressed Extra Virgin Olive Oil boosts carotenoid absorption by over 300%.',
            macroImpact: '1 tbsp olive oil = ~14g healthy monounsaturated fat (120 kcal)'
          },
          {
            title: 'Omega-3 Rich Snacking',
            description: 'A small handful (28g) of raw walnuts delivers 2.5g of plant-based alpha-linolenic acid (ALA) for cellular health.',
            macroImpact: '1 oz walnuts = ~18g fats, 4g protein, 2g fiber'
          }
        ],
        quiz: {
          id: 'q-fats',
          question: 'Which group of vitamins requires dietary fat to be properly absorbed by the body?',
          options: ['Vitamins B and C', 'Vitamins A, D, E, and K', 'Calcium and Iron', 'Potassium and Sodium'],
          correctIndex: 1,
          explanation: 'Vitamins A, D, E, and K are fat-soluble, meaning dietary fats are strictly required as a transport medium for their intestinal absorption.'
        }
      }
    ]
  },
  {
    id: 'micronutrients',
    title: 'Micronutrients & Food Diversity',
    iconName: 'Apple',
    description: 'Vitamins, minerals, polyphenols, and the profound health power of "eating the rainbow".',
    color: '#2A5C14',
    lessons: [
      {
        id: 'vitamins-minerals-primer',
        trackId: 'micronutrients',
        title: 'Vitamins & Minerals: Cellular Sparkplugs',
        shortDesc: 'How micro-compounds regulate enzymatic reactions, immunity, and energy metabolism.',
        readTime: '3 min',
        objective: 'Understand the distinct roles of vitamins and minerals in energy conversion and immune resilience.',
        explanation: [
          'While macronutrients supply caloric fuel, micronutrients act as essential co-factors: without them, cells cannot convert that fuel into ATP (cellular energy).',
          'Key minerals include electrolytes (sodium, potassium, magnesium) that control neuromuscular contraction and fluid balance, plus trace elements like iron (oxygen transport in hemoglobin) and zinc (immune defense).',
          'B-complex vitamins (thiamine, riboflavin, niacin, B6, B12, folate) are required for mitochondrial respiration and the metabolic breakdown of carbohydrates, proteins, and fats.'
        ],
        keyTakeaways: [
          'Micronutrients do not contain calories, but are required to convert calories into energy.',
          'Nutrient deficiencies often manifest as chronic fatigue, brain fog, or impaired recovery.',
          'Real, whole foods provide synergistic co-factors that synthetic pills cannot replicate.'
        ],
        practicalExamples: [
          {
            title: 'Iron + Vitamin C Synergy',
            description: 'Pairing plant-based non-heme iron (spinach, lentils) with vitamin C (lemon juice, bell peppers) triples iron absorption.',
            macroImpact: 'Spinach salad with lemon vinaigrette'
          }
        ],
        quiz: {
          id: 'q-micro',
          question: 'Do vitamins and minerals directly supply calories to the body?',
          options: ['Yes, 4 calories per gram', 'Yes, 9 calories per gram', 'No, they have zero calories but regulate energy metabolism', 'Only B vitamins supply calories'],
          correctIndex: 2,
          explanation: 'Micronutrients contain zero calories. They act as essential biochemical catalysts allowing enzymes to extract energy from protein, carbs, and fats.'
        }
      },
      {
        id: 'eat-the-rainbow',
        trackId: 'micronutrients',
        title: 'Eat the Rainbow: The Phytonutrient Advantage',
        shortDesc: 'How pigments in colorful plant foods protect against cellular oxidative stress.',
        readTime: '3 min',
        objective: 'Identify the bioactive compounds linked to different natural plant colors and how to incorporate them daily.',
        explanation: [
          'The bright natural colors in fruits and vegetables are not decorative: they are phytochemicals synthesized by plants to defend against environmental stressors.',
          'Red foods (tomatoes, watermelon) are rich in lycopene for heart health. Orange/Yellow (carrots, sweet potatoes) deliver beta-carotene for vision and skin epithelial tissue.',
          'Green foods (kale, broccoli, herbs) contain lutein, folate, and sulforaphane. Blue/Purple (blueberries, blackberries) contain anthocyanins that protect cognitive brain tissue.',
          'Aiming for 30 distinct plant varieties per week is one of the strongest scientific predictors of diverse, robust gut microbiota.'
        ],
        keyTakeaways: [
          'Different colors = distinct bioactive protective phytonutrients.',
          'Target at least 3 distinct natural colors on your plate at every main meal.',
          'Diverse plants feed distinct beneficial bacteria in your microbiome.'
        ],
        practicalExamples: [
          {
            title: 'Rainbow Salad Bowl',
            description: 'Dark leafy spinach (green) + shredded purple cabbage (purple) + grated carrots (orange) + diced red bell pepper (red) + pumpkin seeds (zinc).',
            macroImpact: 'High volume, ~8g fiber, <150 calories'
          }
        ],
        quiz: {
          id: 'q-rainbow',
          question: 'Which phytonutrient group gives blueberries and blackberries their distinctive dark purple/blue hue and cognitive benefits?',
          options: ['Anthocyanins', 'Lycopene', 'Chlorophyll', 'Beta-carotene'],
          correctIndex: 0,
          explanation: 'Anthocyanins are powerful antioxidant flavonoids responsible for the deep red, purple, and blue pigments in berries and dark plants.'
        }
      }
    ]
  },
  {
    id: 'balanced-meals',
    title: 'Balanced Meals & Portion Awareness',
    iconName: 'Scale',
    description: 'Visual plate methods, portion intuition without compulsive weighing, and metabolic harmony.',
    color: '#1B3E09',
    lessons: [
      {
        id: 'healthy-plate-method',
        trackId: 'balanced-meals',
        title: 'The Visual Plate Framework',
        shortDesc: 'How to structure any plate anywhere in the world without a food scale.',
        readTime: '4 min',
        objective: 'Learn the universal visual quarter-plate method to assemble satisfying, nutrient-dense meals at home or in restaurants.',
        explanation: [
          'You do not need to carry a digital food scale to every dinner to achieve consistent macro targets. The visual plate method offers reliable visual intuition.',
          '1/2 of your plate: Colorful non-starchy vegetables (greens, tomatoes, cucumbers, peppers, roasted zucchini). Provides high volume, fiber, and micronutrients for under 100 kcal.',
          '1/4 of your plate: High-quality protein (chicken breast, fish, lean beef, tofu, eggs). Roughly the size and thickness of your palm (~25–35g protein).',
          '1/4 of your plate: Complex carbohydrates or starchy roots (quinoa, brown rice, sweet potatoes, whole grain pasta). Roughly the volume of a cupped fist.',
          'Add a thumb-sized portion of healthy fats: 1 tbsp extra virgin olive oil, 1/4 avocado, or a small handful of raw nuts/seeds.'
        ],
        keyTakeaways: [
          '1/2 plate vegetables + 1/4 plate lean protein + 1/4 plate complex carbs + 1 thumb healthy fat.',
          'Hand portion guides: Palm = Protein (~30g), Fist = Veggies, Cupped hand = Carbs, Thumb = Fat.',
          'Creates a natural calorie ceiling while maximizing satiety and nutrient density.'
        ],
        practicalExamples: [
          {
            title: 'Mediterranean Salmon Plate',
            description: 'Half plate arugula and cherry tomatoes dressed with balsamic; one palm wild salmon filet (140g); one cupped hand cooked quinoa; 1/4 sliced avocado.',
            macroImpact: '~520 kcal (38g P, 35g C, 24g F)'
          }
        ],
        quiz: {
          id: 'q-plate',
          question: 'Under the visual plate method, what fraction of your main plate should be composed of colorful non-starchy vegetables?',
          options: ['1/8 of the plate', '1/4 of the plate', '1/2 of the plate', 'None, vegetables should be a separate snack'],
          correctIndex: 2,
          explanation: 'Devoting half of your plate to colorful vegetables provides high-volume satiety, dietary fiber, and micronutrients with very modest caloric impact.'
        }
      }
    ]
  },
  {
    id: 'food-labels',
    title: 'Food Labels & Nutrition Literacy',
    iconName: 'FileText',
    description: 'Deciphering serving sizes, the 5/20 rule, added sugars, and marketing claims.',
    color: '#2A5C14',
    lessons: [
      {
        id: 'anatomy-of-a-label',
        trackId: 'food-labels',
        title: 'Mastering the Nutrition Facts Panel',
        shortDesc: 'How to read beyond front-of-package marketing and verify real nutritional facts.',
        readTime: '4 min',
        objective: 'Decode serving size tricks, identify hidden sugars, and apply the 5/20 rule to evaluate Daily Values (%DV).',
        explanation: [
          'Front-of-package claims like "Made with real fruit", "Gluten-Free", or "All Natural" are marketing statements, not regulatory certifications of healthfulness.',
          'Step 1: Check the Serving Size and Servings Per Container. Many snack packages that appear to be single-serving actually contain 2 or 2.5 servings, doubling the real calories and sugar.',
          'Step 2: Apply the 5/20 Rule for % Daily Value (%DV). 5% DV or less is low (good for sodium, added sugars, saturated fat); 20% DV or more is high (great for fiber, calcium, vitamin D, iron).',
          'Step 3: Read the Ingredients List. Ingredients are listed in descending order by weight. If sugar (or its aliases like dextrose, maltose, high fructose corn syrup, cane juice) appears in the top 3, the product is primarily sugar.'
        ],
        keyTakeaways: [
          'Always multiply calories and macros by the real number of servings you consume.',
          '5% DV is low; 20% DV is high.',
          'Ingredients are strictly ordered by descending weight.'
        ],
        practicalExamples: [
          {
            title: 'The Protein Bar Reality Check',
            description: 'A bar advertising "20g Protein!" on the front may also conceal 28g of added sugar and 320 calories, similar to a candy bar with protein powder.',
            macroImpact: 'Read the back panel: verify protein-to-calorie ratio (>1g protein per 10 kcal is ideal).'
          }
        ],
        quiz: {
          id: 'q-label',
          question: 'According to the nutritional 5/20 rule, a % Daily Value of 20% or more indicates:',
          options: ['The food is dangerously high in chemicals', 'The food provides a HIGH amount of that nutrient per serving', 'The food contains 20 servings per container', 'The item is low in nutritional value'],
          correctIndex: 1,
          explanation: 'The 5/20 rule states that 5% DV or less is low, while 20% DV or higher is high. Use this to seek high fiber/vitamins and low added sugar/sodium.'
        }
      }
    ]
  },
  {
    id: 'mindful-eating',
    title: 'Hunger, Fullness & Mindful Habits',
    iconName: 'Heart',
    description: 'The hunger scale, slowing down, tuning into satiety hormones, and emotional eating.',
    color: '#1B3E09',
    lessons: [
      {
        id: 'hunger-fullness-scale',
        trackId: 'mindful-eating',
        title: 'The 1-to-10 Hunger & Fullness Scale',
        shortDesc: 'How to avoid both extreme ravenous bingeing and uncomfortable post-meal sluggishness.',
        readTime: '3 min',
        objective: 'Develop internal interoceptive awareness using the 1–10 scale to start eating at level 3–4 and stop at level 6–7.',
        explanation: [
          'Eating sustainably is not only about what you eat, but how and why you eat. Waiting until you are ravenous (Level 1–2: shaky, irritable, desperate) triggers primitive survival mechanisms that drive cravings for calorie-dense fats and sugars.',
          'It takes approximately 15 to 20 minutes for stretch receptors in your stomach wall and hormones like leptin and CCK to signal to the hypothalamus that you have had enough.',
          'Level 3: Gently hungry, stomach rumbling, ready to eat without urgency.',
          'Level 7: Satisfied, energized, comfortably full without sluggishness or physical distension.'
        ],
        keyTakeaways: [
          'Start eating around Level 3–4; pause eating around Level 6–7.',
          'Slow down: chew thoroughly and put your fork down between bites.',
          'Avoid screens while eating to allow cognitive registration of food sensory cues.'
        ],
        practicalExamples: [
          {
            title: 'The 20-Minute Meal Practice',
            description: 'Set a casual timer. Savor each bite, note textures and flavors, and pause midway to assess your hunger level.',
            macroImpact: 'Often reduces unneeded caloric intake by 15–20% naturally.'
          }
        ],
        quiz: {
          id: 'q-hunger',
          question: 'Approximately how long does it take for satiety signals from the stomach to reach the brain during a meal?',
          options: ['Instantaneously (under 10 seconds)', '15 to 20 minutes', '45 to 60 minutes', '2 hours'],
          correctIndex: 1,
          explanation: 'It takes 15 to 20 minutes for gastrointestinal peptide hormones and mechanical gastric stretch receptors to communicate satiety to the brain.'
        }
      }
    ]
  },
  {
    id: 'hydration-habits',
    title: 'Hydration, Energy & Daily Rhythm',
    iconName: 'Droplets',
    description: 'Water balance, cognitive performance, sleep-nutrition connection, and habit stacking.',
    color: '#2A5C14',
    lessons: [
      {
        id: 'hydration-metabolism',
        trackId: 'hydration-habits',
        title: 'Hydration: The Unsung Metabolic Accelerator',
        shortDesc: 'Why even mild dehydration mimics hunger and reduces metabolic throughput.',
        readTime: '3 min',
        objective: 'Understand how water status impacts cognitive focus, cellular lipolysis, and false hunger signals.',
        explanation: [
          'The human brain is roughly 75% water. A fluid deficit of just 1–2% of body weight measurably decreases cognitive alertness, executive function, and physical endurance.',
          'The thirst mechanism in the brain (regulated by the hypothalamus) shares neurological pathways with hunger. Frequently, mid-afternoon "cravings" are simply dehydration.',
          'Drinking 500ml of cool water has been demonstrated in clinical trials to induce temporary water-induced thermogenesis, slightly elevating metabolic expenditure.',
          'Check your urine color: pale straw yellow indicates optimal hydration; dark amber indicates a significant fluid deficit.'
        ],
        keyTakeaways: [
          'Drink a large glass of water immediately upon waking to counter overnight fluid loss.',
          'Aim for 30–40ml of water per kilogram of body weight daily (adjusted for sweat loss).',
          'Before snacking, drink a glass of water and wait 10 minutes to verify genuine hunger.'
        ],
        practicalExamples: [
          {
            title: 'Morning Rehydration Habit',
            description: 'Place a 500ml water bottle by your nightstand. Drink it before your morning coffee to rehydrate cellular fluid volume.',
            macroImpact: 'Zero calories, instant cognitive and metabolic boost'
          }
        ],
        quiz: {
          id: 'q-water',
          question: 'What is the most reliable, practical daily indicator of healthy hydration status?',
          options: ['Waiting until your mouth feels completely dry', 'Pale straw-yellow urine color', 'Counting exactly 8 small glasses', 'Drinking only during meals'],
          correctIndex: 1,
          explanation: 'Urine color (pale straw or very light yellow) is the most reliable visual indicator of adequate cellular hydration status.'
        }
      }
    ]
  }
];
