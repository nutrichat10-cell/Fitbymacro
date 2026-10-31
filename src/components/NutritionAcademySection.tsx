import React from 'react';
import { BookOpen, Sliders, Sparkles, ArrowRight, CheckCircle2, Flame, Scale, FileText } from 'lucide-react';
import { ScrollReveal } from './ScrollReveal';

interface NutritionAcademySectionProps {
  onOpenAcademy: (tab?: 'library' | 'tools' | 'ai-understanding') => void;
  onOpenFunnel: () => void;
}

export const NutritionAcademySection: React.FC<NutritionAcademySectionProps> = ({
  onOpenAcademy,
  onOpenFunnel
}) => {
  return (
    <section id="nutrition-academy-section" className="py-16 sm:py-24 bg-[#FAF8F5] border-t border-b border-[#1B3E09]/[0.08] relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-12 sm:mb-16">
          <ScrollReveal delay={0} distance={14} className="flex justify-center">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-[#EBF3EC] text-[#1B3E09] border border-[#1B3E09]/10">
              <BookOpen className="w-3.5 h-3.5 text-emerald-800" />
              <span>FitByMacro Education Hub</span>
            </span>
          </ScrollReveal>

          <ScrollReveal delay={60} distance={16}>
            <h2
              className="text-3xl sm:text-4xl md:text-5xl font-black text-[#1B3E09] tracking-tight leading-tight"
              style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
            >
              The Nutrition Academy
            </h2>
          </ScrollReveal>

          <ScrollReveal delay={120} distance={16}>
            <p className="text-sm sm:text-base text-[#1B3E09]/75 font-medium leading-relaxed max-w-2xl mx-auto">
              Empowering you with scientific understanding: learn the physiology of macronutrients, decode nutrition labels, and explore how multimodal AI estimates food composition.
            </p>
          </ScrollReveal>
        </div>

        {/* 3 Interactive Pillars Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          {/* Pillar 1: Curriculum Library */}
          <ScrollReveal delay={100} distance={18} className="h-full">
            <div className="bg-white border border-[#1B3E09]/10 rounded-3xl p-6 sm:p-7 flex flex-col justify-between h-full shadow-xs hover:shadow-md transition-all group">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-[#EBF3EC] text-[#1B3E09] flex items-center justify-center group-hover:scale-105 transition-transform">
                  <BookOpen className="w-6 h-6 text-emerald-800" />
                </div>
                <div>
                  <h3 className="text-xl font-black text-[#1B3E09] group-hover:text-[#2A5C14] transition-colors">
                    6-Track Curriculum
                  </h3>
                  <p className="text-xs sm:text-sm text-[#1B3E09]/70 mt-1.5 leading-relaxed">
                    Structured lessons on Protein, Carbs, Fats, Micronutrients, Mindful Eating, and Portion Balance with interactive knowledge checks.
                  </p>
                </div>
                <ul className="space-y-1.5 text-xs text-[#1B3E09]/80 font-medium">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                    <span>Mifflin-St Jeor & BMR science</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                    <span>Thermic effect of food (TEF)</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                    <span>1-to-10 hunger & fullness scale</span>
                  </li>
                </ul>
              </div>

              <div className="pt-6 mt-4 border-t border-[#1B3E09]/[0.06]">
                <button
                  type="button"
                  onClick={() => onOpenAcademy('library')}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#F9FBF9] hover:bg-[#EBF3EC] border border-[#1B3E09]/15 text-xs font-bold text-[#1B3E09] flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <span>Explore Lessons</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </ScrollReveal>

          {/* Pillar 2: Interactive Tools */}
          <ScrollReveal delay={160} distance={18} className="h-full">
            <div className="bg-white border border-[#1B3E09]/10 rounded-3xl p-6 sm:p-7 flex flex-col justify-between h-full shadow-xs hover:shadow-md transition-all group">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-[#EBF3EC] text-[#1B3E09] flex items-center justify-center group-hover:scale-105 transition-transform">
                  <Sliders className="w-6 h-6 text-amber-800" />
                </div>
                <div>
                  <h3 className="text-xl font-black text-[#1B3E09] group-hover:text-[#2A5C14] transition-colors">
                    Interactive Learning Tools
                  </h3>
                  <p className="text-xs sm:text-sm text-[#1B3E09]/70 mt-1.5 leading-relaxed">
                    Manipulate calories vs macros sliders, decode interactive food labels, and compose balanced Mediterranean plates in real time.
                  </p>
                </div>
                <ul className="space-y-1.5 text-xs text-[#1B3E09]/80 font-medium">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                    <span>Live energy math calculator</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                    <span>The 5/20 nutrition label rule</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                    <span>Visual plate composer & macros</span>
                  </li>
                </ul>
              </div>

              <div className="pt-6 mt-4 border-t border-[#1B3E09]/[0.06]">
                <button
                  type="button"
                  onClick={() => onOpenAcademy('tools')}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#F9FBF9] hover:bg-[#EBF3EC] border border-[#1B3E09]/15 text-xs font-bold text-[#1B3E09] flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <span>Launch Interactive Tools</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </ScrollReveal>

          {/* Pillar 3: AI Meal Understanding */}
          <ScrollReveal delay={220} distance={18} className="h-full">
            <div className="bg-white border border-[#1B3E09]/10 rounded-3xl p-6 sm:p-7 flex flex-col justify-between h-full shadow-xs hover:shadow-md transition-all group">
              <div className="space-y-4">
                <div className="w-12 h-12 rounded-2xl bg-[#EBF3EC] text-[#1B3E09] flex items-center justify-center group-hover:scale-105 transition-transform">
                  <Sparkles className="w-6 h-6 text-emerald-900" />
                </div>
                <div>
                  <h3 className="text-xl font-black text-[#1B3E09] group-hover:text-[#2A5C14] transition-colors">
                    AI Meal Understanding
                  </h3>
                  <p className="text-xs sm:text-sm text-[#1B3E09]/70 mt-1.5 leading-relaxed">
                    Full transparency into how AI breaks down food photos, text notes, and audio messages into grams, macros, and confidence scores.
                  </p>
                </div>
                <ul className="space-y-1.5 text-xs text-[#1B3E09]/80 font-medium">
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                    <span>Volumetric food segmentation</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                    <span>Confidence & uncertainty rating</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                    <span>Interactive portion correction</span>
                  </li>
                </ul>
              </div>

              <div className="pt-6 mt-4 border-t border-[#1B3E09]/[0.06]">
                <button
                  type="button"
                  onClick={() => onOpenAcademy('ai-understanding')}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#F9FBF9] hover:bg-[#EBF3EC] border border-[#1B3E09]/15 text-xs font-bold text-[#1B3E09] flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <span>See How AI Analyzes Meals</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </ScrollReveal>
        </div>

        {/* Bottom Banner Call to Action */}
        <ScrollReveal delay={260} distance={14}>
          <div className="bg-[#EBF3EC] border border-[#1B3E09]/15 rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
            <div className="space-y-1">
              <h4 className="text-lg sm:text-xl font-black text-[#1B3E09]">
                Ready to put nutrition science into daily practice?
              </h4>
              <p className="text-xs sm:text-sm text-[#1B3E09]/75">
                Join thousands tracking their meals instantly with AI in WhatsApp and Telegram.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenFunnel}
              className="min-h-[46px] px-6 py-3 rounded-xl bg-[#1B3E09] hover:bg-[#2A5C14] text-white font-black text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm transition-all cursor-pointer shrink-0"
            >
              <span>Start Free 5-Day Trial</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
};
