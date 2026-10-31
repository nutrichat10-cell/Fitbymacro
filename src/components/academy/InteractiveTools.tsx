import React, { useState } from 'react';
import {
  Flame,
  Scale,
  FileText,
  Utensils,
  Info,
  HelpCircle,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Sparkles,
  Zap,
  Heart,
  Droplets
} from 'lucide-react';

export const InteractiveTools: React.FC = () => {
  const [activeTool, setActiveTool] = useState<'calories-vs-macros' | 'macro-roles' | 'label-reader' | 'meal-composer'>('calories-vs-macros');

  // Tool 1: Calories vs Macros state
  const [proteinGrams, setProteinGrams] = useState<number>(35);
  const [carbsGrams, setCarbsGrams] = useState<number>(45);
  const [fatsGrams, setFatsGrams] = useState<number>(15);

  const proteinKcal = proteinGrams * 4;
  const carbsKcal = carbsGrams * 4;
  const fatsKcal = fatsGrams * 9;
  const totalKcal = proteinKcal + carbsKcal + fatsKcal;

  const proteinPct = totalKcal > 0 ? Math.round((proteinKcal / totalKcal) * 100) : 0;
  const carbsPct = totalKcal > 0 ? Math.round((carbsKcal / totalKcal) * 100) : 0;
  const fatsPct = totalKcal > 0 ? Math.round((fatsKcal / totalKcal) * 100) : 0;

  // Tool 2: Macro Roles Tab
  const [selectedMacroRole, setSelectedMacroRole] = useState<'protein' | 'carbs' | 'fats'>('protein');

  // Tool 3: Label Hotspot
  const [activeLabelHotspot, setActiveLabelHotspot] = useState<string>('serving');

  // Tool 4: Meal Composer state
  const INGREDIENT_OPTIONS = {
    proteins: [
      { id: 'chicken', name: 'Grilled Chicken Breast', portion: '150g', kcal: 245, p: 46, c: 0, f: 5, icon: '🍗' },
      { id: 'salmon', name: 'Wild Atlantic Salmon', portion: '140g', kcal: 290, p: 35, c: 0, f: 16, icon: '🐟' },
      { id: 'tofu', name: 'Extra Firm Tofu', portion: '180g', kcal: 160, p: 18, c: 4, f: 9, icon: '🌱' },
      { id: 'greek-yogurt', name: 'Plain 0% Greek Yogurt', portion: '200g', kcal: 120, p: 20, c: 7, f: 0, icon: '🥣' }
    ],
    carbs: [
      { id: 'quinoa', name: 'Cooked Quinoa', portion: '150g', kcal: 180, p: 6, c: 32, f: 3, fiber: 4, icon: '🌾' },
      { id: 'sweet-potato', name: 'Roasted Sweet Potato', portion: '160g', kcal: 145, p: 3, c: 33, f: 0, fiber: 5, icon: '🍠' },
      { id: 'brown-rice', name: 'Steamed Brown Rice', portion: '150g', kcal: 170, p: 4, c: 36, f: 1.5, fiber: 2.5, icon: '🍚' },
      { id: 'lentils', name: 'Cooked Green Lentils', portion: '160g', kcal: 185, p: 14, c: 32, f: 1, fiber: 12, icon: '🫘' }
    ],
    fats: [
      { id: 'evoo', name: 'Extra Virgin Olive Oil', portion: '1 tbsp (14g)', kcal: 120, p: 0, c: 0, f: 14, icon: '🫒' },
      { id: 'avocado', name: 'Fresh Hass Avocado', portion: '1/2 fruit (75g)', kcal: 120, p: 1.5, c: 6, f: 11, fiber: 5, icon: '🥑' },
      { id: 'almonds', name: 'Raw Crushed Almonds', portion: '1 oz (28g)', kcal: 165, p: 6, c: 6, f: 14, fiber: 3.5, icon: '🌰' },
      { id: 'none', name: 'No Added Fat', portion: '0g', kcal: 0, p: 0, c: 0, f: 0, icon: '❌' }
    ],
    veggies: [
      { id: 'spinach', name: 'Baby Spinach & Arugula', portion: '100g', kcal: 23, p: 2.8, c: 3.6, f: 0.4, fiber: 2.2, icon: '🥬' },
      { id: 'broccoli', name: 'Steamed Tenderstem Broccoli', portion: '150g', kcal: 50, p: 4, c: 10, f: 0.6, fiber: 4, icon: '🥦' },
      { id: 'med-salad', name: 'Cucumber, Tomato & Herbs', portion: '150g', kcal: 32, p: 1.2, c: 6.8, f: 0.3, fiber: 2, icon: '🥗' }
    ]
  };

  const [selectedProtein, setSelectedProtein] = useState(INGREDIENT_OPTIONS.proteins[0]);
  const [selectedCarb, setSelectedCarb] = useState(INGREDIENT_OPTIONS.carbs[0]);
  const [selectedFat, setSelectedFat] = useState(INGREDIENT_OPTIONS.fats[0]);
  const [selectedVeggie, setSelectedVeggie] = useState(INGREDIENT_OPTIONS.veggies[0]);

  const mealKcal = selectedProtein.kcal + selectedCarb.kcal + selectedFat.kcal + selectedVeggie.kcal;
  const mealProtein = Math.round((selectedProtein.p + selectedCarb.p + selectedFat.p + selectedVeggie.p) * 10) / 10;
  const mealCarbs = Math.round((selectedProtein.c + selectedCarb.c + selectedFat.c + selectedVeggie.c) * 10) / 10;
  const mealFats = Math.round((selectedProtein.f + selectedCarb.f + selectedFat.f + selectedVeggie.f) * 10) / 10;

  return (
    <div className="space-y-8 text-[#1B3E09]">
      {/* Tool Selector Tabs */}
      <div className="bg-[#FAF8F5] border border-[#1B3E09]/10 rounded-2xl p-1.5 flex flex-wrap gap-1.5 shadow-2xs">
        {[
          { id: 'calories-vs-macros', label: 'Calories vs Macros', icon: Flame },
          { id: 'macro-roles', label: '3-Macro Deep Dive', icon: Zap },
          { id: 'label-reader', label: 'Interactive Nutrition Label', icon: FileText },
          { id: 'meal-composer', label: 'Plate & Meal Composer', icon: Utensils }
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTool === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTool(tab.id as any)}
              className={`flex-1 min-w-[140px] py-2.5 px-3.5 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                isActive
                  ? 'bg-[#1B3E09] text-white shadow-xs'
                  : 'text-[#1B3E09]/70 hover:text-[#1B3E09] hover:bg-[#EBF3EC]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ========================================================= */}
      {/* TOOL 1: CALORIES VS MACROS (The Energy Math)              */}
      {/* ========================================================= */}
      {activeTool === 'calories-vs-macros' && (
        <div className="bg-white border border-[#1B3E09]/10 rounded-3xl p-5 sm:p-8 space-y-6 shadow-sm animate-fade-in">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-[#1B3E09]/60 mb-1">
              <Flame className="w-3.5 h-3.5 text-[#1B3E09]" />
              <span>Interactive Math Tool</span>
            </div>
            <h3
              className="text-2xl sm:text-3xl font-black tracking-tight text-[#1B3E09]"
              style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
            >
              How Calories Are Built From Macros
            </h3>
            <p className="text-sm text-[#1B3E09]/75 mt-1 max-w-2xl">
              Calories are simply a measure of heat energy. Every calorie in food comes from one of three macronutrients. Drag the sliders below to see the exact biochemical math in real time.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            {/* Sliders Column */}
            <div className="lg:col-span-7 space-y-5 bg-[#F9FBF9] border border-[#1B3E09]/[0.08] rounded-2xl p-4 sm:p-6">
              {/* Protein Slider */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-emerald-600 inline-block" />
                    Protein (4 kcal / gram)
                  </span>
                  <span className="font-mono font-black text-sm text-[#1B3E09] bg-white px-2.5 py-0.5 rounded-lg border border-[#1B3E09]/10">
                    {proteinGrams}g ({proteinKcal} kcal)
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="120"
                  value={proteinGrams}
                  onChange={(e) => setProteinGrams(Number(e.target.value))}
                  className="w-full accent-emerald-700 cursor-pointer h-2 bg-[#EBF3EC] rounded-lg"
                />
              </div>

              {/* Carbohydrates Slider */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-amber-500 inline-block" />
                    Carbohydrates (4 kcal / gram)
                  </span>
                  <span className="font-mono font-black text-sm text-[#1B3E09] bg-white px-2.5 py-0.5 rounded-lg border border-[#1B3E09]/10">
                    {carbsGrams}g ({carbsKcal} kcal)
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="150"
                  value={carbsGrams}
                  onChange={(e) => setCarbsGrams(Number(e.target.value))}
                  className="w-full accent-amber-600 cursor-pointer h-2 bg-[#EBF3EC] rounded-lg"
                />
              </div>

              {/* Dietary Fats Slider */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm flex items-center gap-2">
                    <span className="w-3 h-3 rounded-full bg-rose-500 inline-block" />
                    Fats (9 kcal / gram)
                  </span>
                  <span className="font-mono font-black text-sm text-[#1B3E09] bg-white px-2.5 py-0.5 rounded-lg border border-[#1B3E09]/10">
                    {fatsGrams}g ({fatsKcal} kcal)
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="80"
                  value={fatsGrams}
                  onChange={(e) => setFatsGrams(Number(e.target.value))}
                  className="w-full accent-rose-600 cursor-pointer h-2 bg-[#EBF3EC] rounded-lg"
                />
              </div>
            </div>

            {/* Total Energy & Distribution Card */}
            <div className="lg:col-span-5 bg-[#EBF3EC] border border-[#1B3E09]/15 rounded-2xl p-6 text-center space-y-4">
              <span className="text-xs font-black uppercase tracking-wider text-[#1B3E09]/70 block">
                Total Energy Value
              </span>
              <div className="font-mono font-black text-4xl sm:text-5xl text-[#1B3E09]">
                {totalKcal} <span className="text-lg font-bold text-[#1B3E09]/70">kcal</span>
              </div>

              {/* Ratio Distribution Bar */}
              <div className="w-full h-4 rounded-full overflow-hidden flex bg-white/60 p-0.5 border border-[#1B3E09]/10">
                <div style={{ width: `${proteinPct}%` }} className="bg-emerald-600 h-full rounded-l-full transition-all" title={`Protein: ${proteinPct}%`} />
                <div style={{ width: `${carbsPct}%` }} className="bg-amber-500 h-full transition-all" title={`Carbs: ${carbsPct}%`} />
                <div style={{ width: `${fatsPct}%` }} className="bg-rose-500 h-full rounded-r-full transition-all" title={`Fats: ${fatsPct}%`} />
              </div>

              <div className="flex justify-between text-xs font-bold text-[#1B3E09]/80 pt-1">
                <span className="text-emerald-700">Protein: {proteinPct}%</span>
                <span className="text-amber-700">Carbs: {carbsPct}%</span>
                <span className="text-rose-700">Fats: {fatsPct}%</span>
              </div>

              <div className="pt-3 border-t border-[#1B3E09]/15 text-[11px] text-[#1B3E09]/75 text-left leading-relaxed">
                💡 <strong>Notice:</strong> Because fat has 9 kcal/gram compared to 4 kcal for protein and carbs, a small amount of fat significantly moves total caloric energy.
              </div>
            </div>
          </div>

          {/* Educational Insight: Why 100 kcal of Protein != 100 kcal of Sugar */}
          <div className="bg-[#FAF8F5] border border-[#1B3E09]/10 rounded-2xl p-5 space-y-3">
            <div className="flex items-center gap-2 font-black text-sm text-[#1B3E09]">
              <Info className="w-4 h-4 text-[#1B3E09] shrink-0" />
              <span>Why a Calorie is Not Just a Calorie: The Thermic Effect of Food (TEF)</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-[#1B3E09]/80 leading-relaxed">
              <div className="bg-white p-3.5 rounded-xl border border-[#1B3E09]/[0.08] space-y-1">
                <strong className="text-[#1B3E09] block">100 Calories of Lean Chicken (Protein)</strong>
                <p>
                  Your digestive tract consumes ~25 calories simply breaking peptide bonds and processing amino acids. Only ~75 calories are net usable energy. Ghrelin drops sharply and satiety lasts hours.
                </p>
              </div>
              <div className="bg-white p-3.5 rounded-xl border border-[#1B3E09]/[0.08] space-y-1">
                <strong className="text-[#1B3E09] block">100 Calories of Soda (Simple Sugars)</strong>
                <p>
                  Digestion consumes only ~3 calories. Liquid glucose rushes into circulation, eliciting a rapid insulin spike, followed by a blood sugar drop that signals hunger again in under 45 minutes.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* TOOL 2: MACRONUTRIENT FUNCTIONAL ROLES                    */}
      {/* ========================================================= */}
      {activeTool === 'macro-roles' && (
        <div className="bg-white border border-[#1B3E09]/10 rounded-3xl p-5 sm:p-8 space-y-6 shadow-sm animate-fade-in">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-[#1B3E09]/60 mb-1">
              <Zap className="w-3.5 h-3.5 text-[#1B3E09]" />
              <span>Biological Function Explainer</span>
            </div>
            <h3
              className="text-2xl sm:text-3xl font-black tracking-tight text-[#1B3E09]"
              style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
            >
              How Each Macronutrient Powers Your Body
            </h3>
            <p className="text-sm text-[#1B3E09]/75 mt-1 max-w-2xl">
              Each macronutrient plays unique, non-negotiable physiological roles. Click on each nutrient to inspect what it does, how it affects satiety, and optimal sources.
            </p>
          </div>

          {/* Macro selector buttons */}
          <div className="grid grid-cols-3 gap-2 sm:gap-4">
            {[
              { id: 'protein' as const, name: 'Protein', energy: '4 kcal/g', color: 'border-emerald-600', activeBg: 'bg-emerald-800 text-white' },
              { id: 'carbs' as const, name: 'Carbohydrates', energy: '4 kcal/g', color: 'border-amber-500', activeBg: 'bg-amber-700 text-white' },
              { id: 'fats' as const, name: 'Healthy Fats', energy: '9 kcal/g', color: 'border-rose-500', activeBg: 'bg-rose-800 text-white' }
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setSelectedMacroRole(m.id)}
                className={`p-3.5 sm:p-4 rounded-2xl border-2 text-center transition-all cursor-pointer ${
                  selectedMacroRole === m.id
                    ? `${m.activeBg} shadow-sm border-transparent`
                    : 'bg-[#F9FBF9] text-[#1B3E09] border-[#1B3E09]/10 hover:bg-[#EBF3EC]'
                }`}
              >
                <div className="font-black text-sm sm:text-base">{m.name}</div>
                <div className="text-[11px] opacity-80 font-mono mt-0.5">{m.energy}</div>
              </button>
            ))}
          </div>

          {/* Detailed Card for Selected Macro */}
          <div className="bg-[#FAF8F5] border border-[#1B3E09]/10 rounded-2xl p-5 sm:p-7 space-y-5">
            {selectedMacroRole === 'protein' && (
              <div className="space-y-4 animate-fade-in">
                <div className="flex items-center justify-between pb-3 border-b border-[#1B3E09]/10">
                  <h4 className="text-xl font-black text-[#1B3E09]">Protein: Structure, Repair & Satiety</h4>
                  <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-black">
                    Satiety Index: 10/10 (Highest)
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  <div className="bg-white p-4 rounded-xl border border-[#1B3E09]/10 space-y-1">
                    <span className="font-bold text-[#1B3E09] uppercase tracking-wider text-[11px] block">Primary Role</span>
                    <p className="text-[#1B3E09]/80 leading-relaxed">
                      Supplies essential amino acids to synthesize muscle tissue, enzymes, skin collagen, antibodies, and neurotransmitters.
                    </p>
                  </div>
                  <div className="bg-white p-4 rounded-xl border border-[#1B3E09]/10 space-y-1">
                    <span className="font-bold text-[#1B3E09] uppercase tracking-wider text-[11px] block">When Under-Consuming</span>
                    <p className="text-[#1B3E09]/80 leading-relaxed">
                      Muscle loss during weight loss, brittle hair and nails, persistent cravings, delayed post-exercise recovery, reduced immune response.
                    </p>
                  </div>
                  <div className="bg-white p-4 rounded-xl border border-[#1B3E09]/10 space-y-1">
                    <span className="font-bold text-[#1B3E09] uppercase tracking-wider text-[11px] block">Gold-Standard Sources</span>
                    <p className="text-[#1B3E09]/80 leading-relaxed">
                      Wild salmon, skinless chicken/turkey, eggs, Greek yogurt, cottage cheese, tofu, tempeh, lentils, edamame.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {selectedMacroRole === 'carbs' && (
              <div className="space-y-4 animate-fade-in">
                <div className="flex items-center justify-between pb-3 border-b border-[#1B3E09]/10">
                  <h4 className="text-xl font-black text-[#1B3E09]">Carbohydrates: High-Octane Energy & Fiber</h4>
                  <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-black">
                    Satiety Index: 7/10 (High for Whole/Fiber)
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  <div className="bg-white p-4 rounded-xl border border-[#1B3E09]/10 space-y-1">
                    <span className="font-bold text-[#1B3E09] uppercase tracking-wider text-[11px] block">Primary Role</span>
                    <p className="text-[#1B3E09]/80 leading-relaxed">
                      Supplies blood glucose for brain cognition and stored glycogen for fast-twitch muscular contractions during workouts and intense activity.
                    </p>
                  </div>
                  <div className="bg-white p-4 rounded-xl border border-[#1B3E09]/10 space-y-1">
                    <span className="font-bold text-[#1B3E09] uppercase tracking-wider text-[11px] block">When Under-Consuming</span>
                    <p className="text-[#1B3E09]/80 leading-relaxed">
                      Brain fog, sudden loss of explosive workout power, irritable mood, low dietary fiber intake leading to constipation and altered gut microbiome.
                    </p>
                  </div>
                  <div className="bg-white p-4 rounded-xl border border-[#1B3E09]/10 space-y-1">
                    <span className="font-bold text-[#1B3E09] uppercase tracking-wider text-[11px] block">Gold-Standard Sources</span>
                    <p className="text-[#1B3E09]/80 leading-relaxed">
                      Rolled oats, sweet potatoes, quinoa, berries, apples, black beans, lentils, whole-grain sourdough.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {selectedMacroRole === 'fats' && (
              <div className="space-y-4 animate-fade-in">
                <div className="flex items-center justify-between pb-3 border-b border-[#1B3E09]/10">
                  <h4 className="text-xl font-black text-[#1B3E09]">Dietary Fats: Hormones & Nutrient Carrier</h4>
                  <span className="px-3 py-1 rounded-full bg-rose-100 text-rose-800 text-xs font-black">
                    Satiety Index: 8/10 (Slows Digestion)
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  <div className="bg-white p-4 rounded-xl border border-[#1B3E09]/10 space-y-1">
                    <span className="font-bold text-[#1B3E09] uppercase tracking-wider text-[11px] block">Primary Role</span>
                    <p className="text-[#1B3E09]/80 leading-relaxed">
                      Building blocks for steroid hormones (testosterone, progesterone), phospholipid cell membranes, and absorption of fat-soluble vitamins (A, D, E, K).
                    </p>
                  </div>
                  <div className="bg-white p-4 rounded-xl border border-[#1B3E09]/10 space-y-1">
                    <span className="font-bold text-[#1B3E09] uppercase tracking-wider text-[11px] block">When Under-Consuming</span>
                    <p className="text-[#1B3E09]/80 leading-relaxed">
                      Hormonal disruption (e.g. amenorrhea in women, low testosterone in men), dry skin, impaired vitamin absorption, and persistent food fixation.
                    </p>
                  </div>
                  <div className="bg-white p-4 rounded-xl border border-[#1B3E09]/10 space-y-1">
                    <span className="font-bold text-[#1B3E09] uppercase tracking-wider text-[11px] block">Gold-Standard Sources</span>
                    <p className="text-[#1B3E09]/80 leading-relaxed">
                      Extra virgin olive oil, avocados, raw walnuts and almonds, chia and flax seeds, whole eggs, fatty cold-water fish.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* TOOL 3: INTERACTIVE NUTRITION LABEL LITERACY               */}
      {/* ========================================================= */}
      {activeTool === 'label-reader' && (
        <div className="bg-white border border-[#1B3E09]/10 rounded-3xl p-5 sm:p-8 space-y-6 shadow-sm animate-fade-in">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-[#1B3E09]/60 mb-1">
              <FileText className="w-3.5 h-3.5 text-[#1B3E09]" />
              <span>Interactive Label Decoder</span>
            </div>
            <h3
              className="text-2xl sm:text-3xl font-black tracking-tight text-[#1B3E09]"
              style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
            >
              How to Read a Food Label Like a Pro
            </h3>
            <p className="text-sm text-[#1B3E09]/75 mt-1 max-w-2xl">
              Food packaging is designed to sell. The Nutrition Facts panel is where the truth resides. Click on any section of the label below to learn what to look for and avoid common manufacturer tricks.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
            {/* Interactive Label Display */}
            <div className="md:col-span-6 bg-white border-4 border-black p-4 rounded-xl max-w-sm mx-auto w-full font-sans select-none shadow-md">
              <h4 className="text-3xl font-black tracking-tight border-b-8 border-black pb-1 leading-none">
                Nutrition Facts
              </h4>

              {/* Hotspot: Serving Size */}
              <button
                type="button"
                onClick={() => setActiveLabelHotspot('serving')}
                className={`w-full text-left p-1.5 transition-colors rounded-lg cursor-pointer border-b border-black ${
                  activeLabelHotspot === 'serving' ? 'bg-amber-100 ring-2 ring-amber-500' : 'hover:bg-neutral-100'
                }`}
              >
                <div className="flex justify-between font-bold text-sm">
                  <span>8 servings per container</span>
                </div>
                <div className="flex justify-between font-black text-base">
                  <span>Serving size</span>
                  <span>2/3 cup (55g)</span>
                </div>
              </button>

              {/* Hotspot: Calories */}
              <button
                type="button"
                onClick={() => setActiveLabelHotspot('calories')}
                className={`w-full text-left p-1.5 transition-colors rounded-lg cursor-pointer border-b-4 border-black ${
                  activeLabelHotspot === 'calories' ? 'bg-amber-100 ring-2 ring-amber-500' : 'hover:bg-neutral-100'
                }`}
              >
                <div className="flex justify-between items-baseline">
                  <div>
                    <span className="text-xs font-bold block">Amount per serving</span>
                    <span className="text-3xl font-black">Calories</span>
                  </div>
                  <span className="text-4xl font-black font-mono">230</span>
                </div>
              </button>

              {/* Hotspot: 5/20 Rule / % Daily Value */}
              <button
                type="button"
                onClick={() => setActiveLabelHotspot('daily-value')}
                className={`w-full text-right p-1 font-bold text-xs border-b border-black cursor-pointer transition-colors ${
                  activeLabelHotspot === 'daily-value' ? 'bg-amber-100 ring-2 ring-amber-500' : 'hover:bg-neutral-100'
                }`}
              >
                % Daily Value*
              </button>

              {/* Hotspot: Fats */}
              <button
                type="button"
                onClick={() => setActiveLabelHotspot('fats')}
                className={`w-full text-left p-1 text-xs border-b border-neutral-300 cursor-pointer transition-colors ${
                  activeLabelHotspot === 'fats' ? 'bg-amber-100 ring-2 ring-amber-500' : 'hover:bg-neutral-100'
                }`}
              >
                <div className="flex justify-between">
                  <span><strong>Total Fat</strong> 8g</span>
                  <span className="font-bold">10%</span>
                </div>
                <div className="flex justify-between pl-4 text-neutral-600">
                  <span>Saturated Fat 1g</span>
                  <span>5%</span>
                </div>
              </button>

              {/* Hotspot: Sodium */}
              <button
                type="button"
                onClick={() => setActiveLabelHotspot('sodium')}
                className={`w-full text-left p-1 text-xs border-b border-neutral-300 cursor-pointer transition-colors ${
                  activeLabelHotspot === 'sodium' ? 'bg-amber-100 ring-2 ring-amber-500' : 'hover:bg-neutral-100'
                }`}
              >
                <div className="flex justify-between">
                  <span><strong>Sodium</strong> 160mg</span>
                  <span className="font-bold">7%</span>
                </div>
              </button>

              {/* Hotspot: Carbs & Added Sugar */}
              <button
                type="button"
                onClick={() => setActiveLabelHotspot('sugars')}
                className={`w-full text-left p-1 text-xs border-b border-neutral-300 cursor-pointer transition-colors ${
                  activeLabelHotspot === 'sugars' ? 'bg-amber-100 ring-2 ring-amber-500' : 'hover:bg-neutral-100'
                }`}
              >
                <div className="flex justify-between">
                  <span><strong>Total Carbohydrate</strong> 37g</span>
                  <span className="font-bold">13%</span>
                </div>
                <div className="flex justify-between pl-4 text-neutral-600">
                  <span>Dietary Fiber 4g</span>
                  <span className="font-bold">14%</span>
                </div>
                <div className="flex justify-between pl-4 font-bold text-rose-700 bg-rose-50 rounded">
                  <span>Incl. 10g Added Sugars</span>
                  <span>20%</span>
                </div>
              </button>

              {/* Hotspot: Protein */}
              <button
                type="button"
                onClick={() => setActiveLabelHotspot('protein')}
                className={`w-full text-left p-1 text-xs border-b-4 border-black cursor-pointer transition-colors ${
                  activeLabelHotspot === 'protein' ? 'bg-amber-100 ring-2 ring-amber-500' : 'hover:bg-neutral-100'
                }`}
              >
                <div className="flex justify-between">
                  <span><strong>Protein</strong> 3g</span>
                  <span className="font-mono text-neutral-400">—</span>
                </div>
              </button>

              {/* Hotspot: Ingredients */}
              <button
                type="button"
                onClick={() => setActiveLabelHotspot('ingredients')}
                className={`w-full text-left p-2 mt-2 rounded bg-neutral-50 text-[10px] text-neutral-700 leading-tight border border-neutral-200 cursor-pointer transition-colors ${
                  activeLabelHotspot === 'ingredients' ? 'bg-amber-100 ring-2 ring-amber-500' : 'hover:bg-neutral-100'
                }`}
              >
                <strong>INGREDIENTS:</strong> Whole Grain Oats, Cane Sugar, Canola Oil, Honey, Molasses, Natural Flavor, Sea Salt.
              </button>
            </div>

            {/* Explanation Panel for Selected Hotspot */}
            <div className="md:col-span-6 bg-[#FAF8F5] border border-[#1B3E09]/10 rounded-2xl p-5 sm:p-6 space-y-4">
              <span className="text-xs font-black uppercase tracking-wider text-[#1B3E09]/60">
                Nutrition Literacy Insight
              </span>

              {activeLabelHotspot === 'serving' && (
                <div className="space-y-3 animate-fade-in">
                  <h5 className="text-lg font-black text-[#1B3E09]">1. The Serving Size Trap</h5>
                  <p className="text-xs text-[#1B3E09]/80 leading-relaxed">
                    All numbers on the panel apply to <strong>one single serving</strong>. If you eat the entire package and it contains 8 servings, multiply every calorie, fat, and sugar number by 8! Always inspect servings before eating.
                  </p>
                  <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 font-medium">
                    ⚠️ <strong>Common Trick:</strong> A medium-sized bag of potato chips may list 150 calories on the front, but state "Servings: 3.5" on the back—meaning the bag contains 525 calories.
                  </div>
                </div>
              )}

              {activeLabelHotspot === 'calories' && (
                <div className="space-y-3 animate-fade-in">
                  <h5 className="text-lg font-black text-[#1B3E09]">2. Verifying Calories From Macros</h5>
                  <p className="text-xs text-[#1B3E09]/80 leading-relaxed">
                    Calories are mathematically derived from: (Total Fat × 9) + (Total Carbs × 4) + (Protein × 4).
                  </p>
                  <div className="p-3 bg-white border border-[#1B3E09]/10 rounded-xl text-xs space-y-1 font-mono">
                    <div>8g Fat × 9 = 72 kcal</div>
                    <div>37g Carbs × 4 = 148 kcal</div>
                    <div>3g Protein × 4 = 12 kcal</div>
                    <div className="font-bold border-t border-[#1B3E09]/10 pt-1 text-[#1B3E09]">
                      Total: 72 + 148 + 12 = 232 kcal (~230 kcal on label)
                    </div>
                  </div>
                </div>
              )}

              {activeLabelHotspot === 'daily-value' && (
                <div className="space-y-3 animate-fade-in">
                  <h5 className="text-lg font-black text-[#1B3E09]">3. The Universal 5/20 Rule</h5>
                  <p className="text-xs text-[#1B3E09]/80 leading-relaxed">
                    % Daily Value (%DV) helps you evaluate whether a food is high or low in a specific nutrient based on a standard 2,000-calorie daily reference diet.
                  </p>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-950">
                      <strong>5% DV or less</strong> is LOW. Look for this in saturated fat, sodium, and added sugars.
                    </div>
                    <div className="p-2.5 bg-blue-50 border border-blue-200 rounded-xl text-blue-950">
                      <strong>20% DV or more</strong> is HIGH. Look for this in dietary fiber, calcium, iron, and potassium.
                    </div>
                  </div>
                </div>
              )}

              {activeLabelHotspot === 'fats' && (
                <div className="space-y-3 animate-fade-in">
                  <h5 className="text-lg font-black text-[#1B3E09]">4. Saturated vs Unsaturated Fats</h5>
                  <p className="text-xs text-[#1B3E09]/80 leading-relaxed">
                    Total fat includes healthy unsaturated fats. Look at the breakdown: if Saturated Fat is low and Trans Fat is 0g, the remaining fat comes from healthy monounsaturated and polyunsaturated lipids.
                  </p>
                </div>
              )}

              {activeLabelHotspot === 'sodium' && (
                <div className="space-y-3 animate-fade-in">
                  <h5 className="text-lg font-black text-[#1B3E09]">5. Sodium & Processed Foods</h5>
                  <p className="text-xs text-[#1B3E09]/80 leading-relaxed">
                    Most dietary sodium does not come from the salt shaker; over 70% comes from packaged bread, sauces, cured meats, and canned soups as preservatives. Aim to stay under 2,300mg per day.
                  </p>
                </div>
              )}

              {activeLabelHotspot === 'sugars' && (
                <div className="space-y-3 animate-fade-in">
                  <h5 className="text-lg font-black text-rose-800">6. Added Sugars vs Natural Sugars</h5>
                  <p className="text-xs text-[#1B3E09]/80 leading-relaxed">
                    The single most important line to check on any carbohydrate food! Natural sugars in whole fruit or plain milk come packaged with fiber, water, and calcium. <strong>Added Sugars</strong> are refined empty calories that spike insulin.
                  </p>
                  <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-950 font-bold">
                    Target: Keep added sugars under 25g/day (women) or 36g/day (men).
                  </div>
                </div>
              )}

              {activeLabelHotspot === 'protein' && (
                <div className="space-y-3 animate-fade-in">
                  <h5 className="text-lg font-black text-[#1B3E09]">7. Protein Density Ratio</h5>
                  <p className="text-xs text-[#1B3E09]/80 leading-relaxed">
                    To evaluate if a food is genuinely high in protein: divide total calories by protein grams. If you get 10 or less (e.g. 100 kcal / 10g protein = 10), it is a great lean protein source. If 230 kcal / 3g protein = 76, it is primarily a carb/fat food.
                  </p>
                </div>
              )}

              {activeLabelHotspot === 'ingredients' && (
                <div className="space-y-3 animate-fade-in">
                  <h5 className="text-lg font-black text-[#1B3E09]">8. Ingredients List: Order by Weight</h5>
                  <p className="text-xs text-[#1B3E09]/80 leading-relaxed">
                    By law, ingredients are listed from greatest to least by weight. In the sample above, Cane Sugar is the 2nd ingredient, plus Honey and Molasses are listed later—meaning sugar is a primary component despite front-label claims of "Healthy Oats".
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* TOOL 4: MEAL COMPOSER & PLATE BUILDER                     */}
      {/* ========================================================= */}
      {activeTool === 'meal-composer' && (
        <div className="bg-white border border-[#1B3E09]/10 rounded-3xl p-5 sm:p-8 space-y-6 shadow-sm animate-fade-in">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-[#1B3E09]/60 mb-1">
              <Utensils className="w-3.5 h-3.5 text-[#1B3E09]" />
              <span>Plate Composer Simulation</span>
            </div>
            <h3
              className="text-2xl sm:text-3xl font-black tracking-tight text-[#1B3E09]"
              style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
            >
              Build a Balanced Mediterranean Plate
            </h3>
            <p className="text-sm text-[#1B3E09]/75 mt-1 max-w-2xl">
              Select one item from each component below to assemble a balanced meal and watch how ingredients combine to shape total calories, protein, and energy density.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Selection Grid */}
            <div className="lg:col-span-8 space-y-4">
              {/* Protein choice */}
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-[#1B3E09]/80 block mb-1.5">
                  1. Choose Lean Protein Base
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {INGREDIENT_OPTIONS.proteins.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => setSelectedProtein(p)}
                      className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                        selectedProtein.id === p.id
                          ? 'bg-[#1B3E09] text-white border-[#1B3E09] shadow-xs'
                          : 'bg-[#F9FBF9] text-[#1B3E09] border-[#1B3E09]/10 hover:bg-[#EBF3EC]'
                      }`}
                    >
                      <div className="text-xl mb-1">{p.icon}</div>
                      <div className="font-bold text-xs leading-snug">{p.name}</div>
                      <div className={`text-[10px] mt-0.5 ${selectedProtein.id === p.id ? 'text-white/80' : 'text-[#1B3E09]/60'}`}>
                        {p.portion} · {p.p}g P
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Complex Carb choice */}
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-[#1B3E09]/80 block mb-1.5">
                  2. Choose Complex Carbohydrate & Fiber
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {INGREDIENT_OPTIONS.carbs.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setSelectedCarb(c)}
                      className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                        selectedCarb.id === c.id
                          ? 'bg-[#1B3E09] text-white border-[#1B3E09] shadow-xs'
                          : 'bg-[#F9FBF9] text-[#1B3E09] border-[#1B3E09]/10 hover:bg-[#EBF3EC]'
                      }`}
                    >
                      <div className="text-xl mb-1">{c.icon}</div>
                      <div className="font-bold text-xs leading-snug">{c.name}</div>
                      <div className={`text-[10px] mt-0.5 ${selectedCarb.id === c.id ? 'text-white/80' : 'text-[#1B3E09]/60'}`}>
                        {c.portion} · {c.c}g C
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Healthy Fat choice */}
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-[#1B3E09]/80 block mb-1.5">
                  3. Choose Healthy Fat Source
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {INGREDIENT_OPTIONS.fats.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setSelectedFat(f)}
                      className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                        selectedFat.id === f.id
                          ? 'bg-[#1B3E09] text-white border-[#1B3E09] shadow-xs'
                          : 'bg-[#F9FBF9] text-[#1B3E09] border-[#1B3E09]/10 hover:bg-[#EBF3EC]'
                      }`}
                    >
                      <div className="text-xl mb-1">{f.icon}</div>
                      <div className="font-bold text-xs leading-snug">{f.name}</div>
                      <div className={`text-[10px] mt-0.5 ${selectedFat.id === f.id ? 'text-white/80' : 'text-[#1B3E09]/60'}`}>
                        {f.portion} · {f.f}g F
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Vegetables choice */}
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-[#1B3E09]/80 block mb-1.5">
                  4. Choose Non-Starchy Vegetables
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {INGREDIENT_OPTIONS.veggies.map((v) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedVeggie(v)}
                      className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                        selectedVeggie.id === v.id
                          ? 'bg-[#1B3E09] text-white border-[#1B3E09] shadow-xs'
                          : 'bg-[#F9FBF9] text-[#1B3E09] border-[#1B3E09]/10 hover:bg-[#EBF3EC]'
                      }`}
                    >
                      <div className="text-xl mb-1">{v.icon}</div>
                      <div className="font-bold text-xs leading-snug">{v.name}</div>
                      <div className={`text-[10px] mt-0.5 ${selectedVeggie.id === v.id ? 'text-white/80' : 'text-[#1B3E09]/60'}`}>
                        {v.portion} · High fiber
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Total Nutritional Profile Card */}
            <div className="lg:col-span-4 bg-[#EBF3EC] border border-[#1B3E09]/15 rounded-2xl p-5 space-y-4">
              <span className="text-xs font-black uppercase tracking-wider text-[#1B3E09]/70 block">
                Composed Meal Breakdown
              </span>

              <div className="space-y-1">
                <div className="text-3xl font-black font-mono text-[#1B3E09]">
                  {mealKcal} <span className="text-sm font-bold text-[#1B3E09]/70">kcal</span>
                </div>
                <p className="text-xs text-[#1B3E09]/80">
                  Approximate total energy for this balanced plate.
                </p>
              </div>

              <div className="space-y-2 pt-2 border-t border-[#1B3E09]/10">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-emerald-800">🍗 Protein</span>
                  <span className="font-mono">{mealProtein}g</span>
                </div>
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-amber-800">🌾 Carbohydrates</span>
                  <span className="font-mono">{mealCarbs}g</span>
                </div>
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-rose-800">🥑 Fats</span>
                  <span className="font-mono">{mealFats}g</span>
                </div>
              </div>

              {/* Satiety Rating Evaluation */}
              <div className="bg-white/80 p-3 rounded-xl border border-[#1B3E09]/10 space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#1B3E09]">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>Satiety Balance: Excellent</span>
                </div>
                <p className="text-[11px] text-[#1B3E09]/75 leading-relaxed">
                  Combining lean protein ({mealProtein}g) with complex fiber and monounsaturated lipids provides steady blood sugar stability without insulin crashes.
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setSelectedProtein(INGREDIENT_OPTIONS.proteins[0]);
                  setSelectedCarb(INGREDIENT_OPTIONS.carbs[0]);
                  setSelectedFat(INGREDIENT_OPTIONS.fats[0]);
                  setSelectedVeggie(INGREDIENT_OPTIONS.veggies[0]);
                }}
                className="w-full py-2 px-3 text-xs font-bold text-[#1B3E09]/70 hover:text-[#1B3E09] hover:bg-white/60 rounded-lg flex items-center justify-center gap-1 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset to Classic Plate</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mandatory Educational Disclaimer */}
      <div className="bg-[#FAF8F5] border border-[#1B3E09]/10 rounded-2xl p-3.5 flex items-start gap-2.5 text-xs text-[#1B3E09]/75">
        <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>Educational Notice:</strong> All values, calculations, and macronutrient distributions displayed in these interactive tools are general educational approximations for nutritional literacy. They do not constitute personalized medical diagnosis or clinical dietetics advice.
        </p>
      </div>
    </div>
  );
};
