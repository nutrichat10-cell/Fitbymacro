import React, { useState } from 'react';
import {
  Camera,
  MessageSquare,
  Mic,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  Sliders,
  RotateCcw,
  Plus,
  Trash2,
  Info,
  ShieldAlert,
  ArrowRight
} from 'lucide-react';

interface AnalyzedIngredient {
  id: string;
  name: string;
  estimatedGrams: number;
  unit: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  confidence: number; // 0 - 100
  confidenceReason: string;
}

interface SampleMeal {
  id: string;
  title: string;
  inputMode: 'photo' | 'text' | 'voice';
  rawInput: string;
  imagePreview?: string;
  ingredients: AnalyzedIngredient[];
  pipelineNote: string;
}

const SAMPLE_MEALS: SampleMeal[] = [
  {
    id: 'salmon-bowl',
    title: 'Mediterranean Salmon & Quinoa Bowl',
    inputMode: 'photo',
    rawInput: 'Photo captured: Overhead 45-degree angle bowl with grilled fish, grain base, avocado, and vegetables.',
    imagePreview: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80',
    pipelineNote: 'Visual segmentation identified salmon fillet surface texture, quinoa grain granularity, and sliced avocado curvature.',
    ingredients: [
      {
        id: 'i1',
        name: 'Atlantic Salmon (Grilled)',
        estimatedGrams: 140,
        unit: 'g',
        calories: 290,
        protein: 34,
        carbs: 0,
        fats: 16,
        confidence: 94,
        confidenceReason: 'Clear crosshatch grill marks and distinct pink-orange pigment profile.'
      },
      {
        id: 'i2',
        name: 'Cooked Tricolor Quinoa',
        estimatedGrams: 130,
        unit: 'g',
        calories: 156,
        protein: 5.5,
        carbs: 28,
        fats: 2.5,
        confidence: 88,
        confidenceReason: 'Visible spiral germ rings consistent with cooked quinoa seeds.'
      },
      {
        id: 'i3',
        name: 'Fresh Avocado Slices',
        estimatedGrams: 50,
        unit: 'g',
        calories: 80,
        protein: 1,
        carbs: 4,
        fats: 7.5,
        confidence: 92,
        confidenceReason: 'Distinctive crescent shape and pale-green to dark-green gradient.'
      },
      {
        id: 'i4',
        name: 'Olive Oil & Lemon Dressing',
        estimatedGrams: 12,
        unit: 'ml',
        calories: 105,
        protein: 0,
        carbs: 0.5,
        fats: 11.5,
        confidence: 68,
        confidenceReason: 'Moderate uncertainty: Liquid surface sheen detected, but exact depth/pooling volume is partially obscured.'
      }
    ]
  },
  {
    id: 'egg-toast',
    title: 'Avocado Toast with Poached Egg',
    inputMode: 'text',
    rawInput: '2 poached eggs on 1 slice toasted sourdough bread with half a smashed avocado and chili flakes',
    ingredients: [
      {
        id: 'e1',
        name: 'Poached Large Eggs (2 eggs)',
        estimatedGrams: 100,
        unit: 'g',
        calories: 144,
        protein: 12.6,
        carbs: 0.8,
        fats: 9.8,
        confidence: 98,
        confidenceReason: 'Explicit count specified: standard USDA large egg benchmark used.'
      },
      {
        id: 'e2',
        name: 'Sourdough Bread Toast (1 thick slice)',
        estimatedGrams: 55,
        unit: 'g',
        calories: 140,
        protein: 5,
        carbs: 26,
        fats: 1,
        confidence: 85,
        confidenceReason: 'Slice thickness can vary between artisanal bakery (65g) and commercial bread (45g).'
      },
      {
        id: 'e3',
        name: 'Hass Avocado (1/2 fruit)',
        estimatedGrams: 75,
        unit: 'g',
        calories: 120,
        protein: 1.5,
        carbs: 6,
        fats: 11,
        confidence: 90,
        confidenceReason: 'Standard medium Hass avocado yields ~150g edible flesh total.'
      }
    ],
    pipelineNote: 'NLP entity extraction recognized explicit quantities ("2 poached eggs", "1 slice", "half avocado").'
  },
  {
    id: 'voice-lunch',
    title: 'Chicken Caesar Salad Voice Note',
    inputMode: 'voice',
    rawInput: 'Voice Memo (0:08): "Hey coach, for lunch I had a grilled chicken Caesar salad with parmesan shavings and light dressing, no croutons."',
    ingredients: [
      {
        id: 'v1',
        name: 'Grilled Chicken Breast Slices',
        estimatedGrams: 160,
        unit: 'g',
        calories: 260,
        protein: 48,
        carbs: 0,
        fats: 6,
        confidence: 89,
        confidenceReason: 'Standard entrée salad portion for chicken breast averages 150-170g.'
      },
      {
        id: 'v2',
        name: 'Romaine Lettuce Base',
        estimatedGrams: 120,
        unit: 'g',
        calories: 20,
        protein: 1.5,
        carbs: 4,
        fats: 0.3,
        confidence: 95,
        confidenceReason: 'High fiber, low caloric density greens.'
      },
      {
        id: 'v3',
        name: 'Shaved Aged Parmesan Cheese',
        estimatedGrams: 20,
        unit: 'g',
        calories: 85,
        protein: 7,
        carbs: 0.5,
        fats: 6,
        confidence: 82,
        confidenceReason: 'Restaurant shaved portions typically range between 15g and 25g.'
      },
      {
        id: 'v4',
        name: 'Caesar Dressing ("Light" specified)',
        estimatedGrams: 25,
        unit: 'ml',
        calories: 95,
        protein: 0.5,
        carbs: 2,
        fats: 9.5,
        confidence: 72,
        confidenceReason: 'User explicitly requested "light" dressing; standardized light Caesar emulsion applied.'
      }
    ],
    pipelineNote: 'Automatic Speech Recognition (ASR) transcribed audio into tokens, parsed negative modifier ("no croutons").'
  }
];

export const AiMealUnderstanding: React.FC = () => {
  const [selectedMealIndex, setSelectedMealIndex] = useState<number>(0);
  const [editableIngredients, setEditableIngredients] = useState<AnalyzedIngredient[]>(SAMPLE_MEALS[0].ingredients);
  const [customTextInput, setCustomTextInput] = useState<string>('');
  const [isSimulatingAnalysis, setIsSimulatingAnalysis] = useState<boolean>(false);

  const activeMeal = SAMPLE_MEALS[selectedMealIndex];

  // Switch meal sample
  const handleSelectSample = (idx: number) => {
    setSelectedMealIndex(idx);
    setEditableIngredients(SAMPLE_MEALS[idx].ingredients);
    setCustomTextInput('');
  };

  // Adjust portion size interactively
  const handleAdjustGrams = (id: string, deltaPercent: number) => {
    setEditableIngredients((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const factor = 1 + deltaPercent;
        const newGrams = Math.max(5, Math.round(item.estimatedGrams * factor));
        const ratio = newGrams / item.estimatedGrams;
        return {
          ...item,
          estimatedGrams: newGrams,
          calories: Math.round(item.calories * ratio),
          protein: Math.round(item.protein * ratio * 10) / 10,
          carbs: Math.round(item.carbs * ratio * 10) / 10,
          fats: Math.round(item.fats * ratio * 10) / 10
        };
      })
    );
  };

  // Remove an ingredient
  const handleRemoveIngredient = (id: string) => {
    setEditableIngredients((prev) => prev.filter((item) => item.id !== id));
  };

  // Reset to original sample
  const handleReset = () => {
    setEditableIngredients(SAMPLE_MEALS[selectedMealIndex].ingredients);
  };

  // Calculate live total macros
  const totalCalories = editableIngredients.reduce((acc, cur) => acc + cur.calories, 0);
  const totalProtein = Math.round(editableIngredients.reduce((acc, cur) => acc + cur.protein, 0) * 10) / 10;
  const totalCarbs = Math.round(editableIngredients.reduce((acc, cur) => acc + cur.carbs, 0) * 10) / 10;
  const totalFats = Math.round(editableIngredients.reduce((acc, cur) => acc + cur.fats, 0) * 10) / 10;

  // Custom text simulation
  const handleAnalyzeCustomText = () => {
    if (!customTextInput.trim()) return;
    setIsSimulatingAnalysis(true);
    setTimeout(() => {
      // Create sensible mock ingredients based on input
      const items: AnalyzedIngredient[] = [
        {
          id: 'custom-1',
          name: customTextInput.trim(),
          estimatedGrams: 220,
          unit: 'g',
          calories: 380,
          protein: 26,
          carbs: 35,
          fats: 14,
          confidence: 76,
          confidenceReason: 'Semantic analysis matched key food terms. Exact portion is estimated from standard recipe norms.'
        }
      ];
      setEditableIngredients(items);
      setIsSimulatingAnalysis(false);
    }, 600);
  };

  return (
    <div className="space-y-8 text-[#1B3E09]">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 text-xs font-black uppercase tracking-wider text-[#1B3E09]/60 mb-1">
          <Sparkles className="w-3.5 h-3.5 text-[#1B3E09]" />
          <span>Multimodal AI Transparency</span>
        </div>
        <h3
          className="text-2xl sm:text-3xl font-black tracking-tight text-[#1B3E09]"
          style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
        >
          How AI Estimates Nutrition From Photos, Audio & Text
        </h3>
        <p className="text-sm text-[#1B3E09]/75 mt-1 max-w-3xl leading-relaxed">
          AI does not "guess" in a vacuum. It combines computer vision, natural language processing, volumetric reference heuristics, and empirical food composition databases. Explore below to see how inputs are decomposed, confidence scores are calculated, and how human corrections refine accuracy.
        </p>
      </div>

      {/* Input Mode Selector */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {SAMPLE_MEALS.map((sample, idx) => {
          const isSelected = selectedMealIndex === idx && !customTextInput;
          return (
            <button
              key={sample.id}
              type="button"
              onClick={() => handleSelectSample(idx)}
              className={`p-4 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                isSelected
                  ? 'bg-[#1B3E09] text-white border-[#1B3E09] shadow-sm ring-2 ring-[#1B3E09]/20'
                  : 'bg-white text-[#1B3E09] border-[#1B3E09]/10 hover:bg-[#EBF3EC]'
              }`}
            >
              <div className="flex items-center gap-2 mb-2">
                <div
                  className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs ${
                    isSelected ? 'bg-white/20 text-white' : 'bg-[#EBF3EC] text-[#1B3E09]'
                  }`}
                >
                  {sample.inputMode === 'photo' && <Camera className="w-4 h-4" />}
                  {sample.inputMode === 'text' && <MessageSquare className="w-4 h-4" />}
                  {sample.inputMode === 'voice' && <Mic className="w-4 h-4" />}
                </div>
                <span className="text-[10px] font-black uppercase tracking-wider opacity-75">
                  {sample.inputMode === 'photo' ? 'Photo Analysis' : sample.inputMode === 'text' ? 'Text Parsing' : 'Voice Memo'}
                </span>
              </div>
              <div className="font-bold text-sm leading-snug">{sample.title}</div>
            </button>
          );
        })}
      </div>

      {/* Custom Text Prompt Input Box */}
      <div className="bg-[#FAF8F5] border border-[#1B3E09]/10 rounded-2xl p-4 sm:p-5 space-y-3">
        <label className="text-xs font-bold uppercase tracking-wider text-[#1B3E09]/80 block">
          Or Test Custom Meal Description:
        </label>
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="text"
            placeholder="e.g. 2 scrambled eggs with 1 slice sourdough toast and half avocado"
            value={customTextInput}
            onChange={(e) => setCustomTextInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleAnalyzeCustomText()}
            className="flex-1 py-2.5 px-4 rounded-xl border border-[#1B3E09]/15 bg-white text-sm text-[#1B3E09] focus:outline-hidden focus:border-[#1B3E09]"
          />
          <button
            type="button"
            onClick={handleAnalyzeCustomText}
            disabled={isSimulatingAnalysis || !customTextInput.trim()}
            className="px-5 py-2.5 rounded-xl bg-[#1B3E09] hover:bg-[#2A5C14] disabled:opacity-40 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 cursor-pointer shrink-0 transition-all"
          >
            {isSimulatingAnalysis ? 'Parsing...' : 'Analyze Meal'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* AI Processing Pipeline Visualizer */}
      <div className="bg-[#F9FBF9] border border-[#1B3E09]/[0.08] rounded-2xl p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between text-xs font-bold text-[#1B3E09]/70">
          <span>AI Pipeline Processing:</span>
          <span className="font-mono text-[11px] text-[#1B3E09]">Latency: ~1.2s</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs">
          <div className="p-2.5 bg-white rounded-xl border border-[#1B3E09]/[0.06] space-y-0.5">
            <div className="font-black text-[#1B3E09] text-[11px]">1. Semantic Extraction</div>
            <div className="text-[10px] text-[#1B3E09]/70">Identifies food entities & modifiers</div>
          </div>
          <div className="p-2.5 bg-white rounded-xl border border-[#1B3E09]/[0.06] space-y-0.5">
            <div className="font-black text-[#1B3E09] text-[11px]">2. Volume / Weight Heuristic</div>
            <div className="text-[10px] text-[#1B3E09]/70">Estimates gram volume vs vessel</div>
          </div>
          <div className="p-2.5 bg-white rounded-xl border border-[#1B3E09]/[0.06] space-y-0.5">
            <div className="font-black text-[#1B3E09] text-[11px]">3. Nutritional DB Lookup</div>
            <div className="text-[10px] text-[#1B3E09]/70">Maps raw grams to validated macros</div>
          </div>
          <div className="p-2.5 bg-white rounded-xl border border-[#1B3E09]/[0.06] space-y-0.5">
            <div className="font-black text-[#1B3E09] text-[11px]">4. Uncertainty Calibration</div>
            <div className="text-[10px] text-[#1B3E09]/70">Calculates confidence % for hidden fats</div>
          </div>
        </div>
        <p className="text-[11px] text-[#1B3E09]/75 italic pt-1 border-t border-[#1B3E09]/[0.06]">
          "{activeMeal.pipelineNote}"
        </p>
      </div>

      {/* Main Results & Interactive Correction Area */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Identified Ingredients & Interactive Adjusters */}
        <div className="lg:col-span-8 space-y-3.5">
          <div className="flex items-center justify-between">
            <h4 className="font-black text-base text-[#1B3E09]">
              Identified Ingredients & Estimated Portions
            </h4>
            <button
              type="button"
              onClick={handleReset}
              className="text-xs font-bold text-[#1B3E09]/60 hover:text-[#1B3E09] inline-flex items-center gap-1 cursor-pointer transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Portions</span>
            </button>
          </div>

          <div className="space-y-3">
            {editableIngredients.map((item) => (
              <div
                key={item.id}
                className="bg-white border border-[#1B3E09]/10 rounded-2xl p-4 space-y-3 shadow-2xs hover:border-[#1B3E09]/20 transition-all"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="font-black text-sm sm:text-base text-[#1B3E09]">
                      {item.name}
                    </div>
                    <div className="text-xs text-[#1B3E09]/70 font-mono mt-0.5">
                      Estimated: <strong className="text-[#1B3E09] font-black">{item.estimatedGrams}{item.unit}</strong> · {item.calories} kcal
                    </div>
                  </div>

                  {/* Confidence Badge */}
                  <div className="text-right shrink-0">
                    <span
                      className={`inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                        item.confidence >= 90
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : item.confidence >= 80
                          ? 'bg-blue-50 text-blue-800 border-blue-200'
                          : 'bg-amber-50 text-amber-900 border-amber-200'
                      }`}
                    >
                      {item.confidence >= 90 ? 'High' : item.confidence >= 80 ? 'Good' : 'Moderate'} Confidence: {item.confidence}%
                    </span>
                  </div>
                </div>

                {/* Macro pill summary */}
                <div className="flex items-center gap-3 text-xs font-bold text-[#1B3E09]/80 bg-[#F9FBF9] p-2 rounded-xl border border-[#1B3E09]/[0.06]">
                  <span className="text-emerald-800">{item.protein}g P</span>
                  <span>·</span>
                  <span className="text-amber-800">{item.carbs}g C</span>
                  <span>·</span>
                  <span className="text-rose-800">{item.fats}g F</span>
                </div>

                {/* Confidence explanation text */}
                <p className="text-[11px] text-[#1B3E09]/65 italic leading-tight">
                  {item.confidenceReason}
                </p>

                {/* Interactive Correction Controls */}
                <div className="pt-2 border-t border-[#1B3E09]/[0.06] flex items-center justify-between text-xs">
                  <span className="text-[11px] font-bold text-[#1B3E09]/70">
                    Correct Portion (Human-in-the-Loop):
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleAdjustGrams(item.id, -0.2)}
                      className="px-2.5 py-1 rounded-lg border border-[#1B3E09]/15 hover:bg-[#EBF3EC] font-bold text-[#1B3E09] cursor-pointer"
                      title="Decrease by 20%"
                    >
                      -20%
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAdjustGrams(item.id, 0.2)}
                      className="px-2.5 py-1 rounded-lg border border-[#1B3E09]/15 hover:bg-[#EBF3EC] font-bold text-[#1B3E09] cursor-pointer"
                      title="Increase by 20%"
                    >
                      +20%
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemoveIngredient(item.id)}
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg cursor-pointer ml-1"
                      title="Remove ingredient"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Live Meal Summary & Calibration Truth */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-[#EBF3EC] border border-[#1B3E09]/15 rounded-3xl p-5 sm:p-6 space-y-4">
            <span className="text-xs font-black uppercase tracking-wider text-[#1B3E09]/70 block">
              Estimated Total Meal Profile
            </span>

            <div className="space-y-1">
              <div className="text-4xl font-black font-mono text-[#1B3E09]">
                {totalCalories} <span className="text-base font-bold text-[#1B3E09]/70">kcal</span>
              </div>
              <p className="text-xs text-[#1B3E09]/75">
                Calculated dynamically from {editableIngredients.length} analyzed components.
              </p>
            </div>

            <div className="space-y-2 pt-2 border-t border-[#1B3E09]/10">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-emerald-800">Protein</span>
                <span className="font-mono">{totalProtein}g</span>
              </div>
              <div className="flex justify-between text-xs font-bold">
                <span className="text-amber-800">Carbohydrates</span>
                <span className="font-mono">{totalCarbs}g</span>
              </div>
              <div className="flex justify-between text-xs font-bold">
                <span className="text-rose-800">Fats</span>
                <span className="font-mono">{totalFats}g</span>
              </div>
            </div>

            <div className="bg-white/80 p-3.5 rounded-2xl border border-[#1B3E09]/10 space-y-1.5 text-xs">
              <div className="flex items-center gap-1.5 font-bold text-[#1B3E09]">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
                <span>Continuous Learning</span>
              </div>
              <p className="text-[#1B3E09]/75 text-[11px] leading-relaxed">
                When you correct an estimate in WhatsApp or Telegram (e.g. "it was only half an avocado"), the assistant adapts to your personal portion habits over time.
              </p>
            </div>
          </div>

          {/* Explicit Accuracy & Disclaimer Notice */}
          <div className="bg-amber-50 border border-amber-200/80 rounded-2xl p-4 space-y-2 text-xs text-amber-950">
            <div className="flex items-center gap-1.5 font-black">
              <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0" />
              <span>Why Estimates May Have Inaccuracies:</span>
            </div>
            <ul className="list-disc list-inside space-y-1 text-[11px] leading-relaxed text-amber-900/90">
              <li><strong>Hidden cooking fats:</strong> Restaurant dishes often contain 1–2 tablespoons of butter or oil that cannot be visually measured.</li>
              <li><strong>Ingredient density:</strong> A dense sourdough slice weighs 65g, while an airy white sandwich slice of equal size weighs 30g.</li>
              <li><strong>Visual occlusion:</strong> Foods layered underneath other items (e.g., rice buried under curry) are estimated using standard portion heuristics.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
