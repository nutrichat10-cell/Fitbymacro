import React from 'react';
import { ArrowRight, MessageSquare, CheckCircle2 } from 'lucide-react';
import { InteractiveWhatsAppDemo } from './InteractiveWhatsAppDemo';

interface WhatsAppFeatureSectionProps {
  onOpenFunnel: () => void;
}

export const WhatsAppFeatureSection: React.FC<WhatsAppFeatureSectionProps> = ({ onOpenFunnel }) => {
  return (
    <section
      id="whatsapp-feature-section"
      className="py-16 md:py-24 bg-[#F9FBF9] border-t border-[#1B3E09]/[0.06] relative overflow-hidden"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column: Feature Narrative & Value */}
          <div className="lg:col-span-7 flex flex-col items-start text-left space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EBF3EC] text-[#1B3E09] border border-[#1B3E09]/[0.06] text-xs font-bold uppercase tracking-wider shadow-xs">
              <MessageSquare className="w-3.5 h-3.5 text-[#1B3E09]" />
              <span>How It Works In WhatsApp</span>
            </div>

            <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-[#1B3E09] tracking-tight leading-tight">
              Track your nutrition without opening another app.
            </h2>

            <p className="text-base sm:text-lg text-[#1B3E09]/80 font-medium leading-relaxed max-w-xl">
              You don’t need to weigh your food or manually search ingredients. Just send what you eat to WhatsApp. FitbyMacro estimates your nutrition, logs it automatically, and shows you how many calories you have left for the day.
            </p>

            {/* Benefit Checkpoints */}
            <div className="w-full space-y-3.5 pt-1">
              <div className="flex items-start gap-3 text-sm text-[#1B3E09]">
                <div className="w-6 h-6 rounded-full bg-[#1B3E09] text-[#EBF3EC] flex items-center justify-center font-bold text-xs shrink-0 mt-0.5 shadow-xs">
                  ✓
                </div>
                <div>
                  <strong className="font-extrabold text-[#1B3E09] block text-sm sm:text-base">
                    Send photo, voice, or text
                  </strong>
                  <span className="text-[#1B3E09]/75 font-medium text-xs sm:text-sm">
                    Snap a quick picture of your plate or send a message. Takes under 3 seconds.
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-3 text-sm text-[#1B3E09]">
                <div className="w-6 h-6 rounded-full bg-[#1B3E09] text-[#EBF3EC] flex items-center justify-center font-bold text-xs shrink-0 mt-0.5 shadow-xs">
                  ✓
                </div>
                <div>
                  <strong className="font-extrabold text-[#1B3E09] block text-sm sm:text-base">
                    Instant nutritional breakdown
                  </strong>
                  <span className="text-[#1B3E09]/75 font-medium text-xs sm:text-sm">
                    Accurate estimates of calories, protein, carbs, and healthy fats.
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-3 text-sm text-[#1B3E09]">
                <div className="w-6 h-6 rounded-full bg-[#1B3E09] text-[#EBF3EC] flex items-center justify-center font-bold text-xs shrink-0 mt-0.5 shadow-xs">
                  ✓
                </div>
                <div>
                  <strong className="font-extrabold text-[#1B3E09] block text-sm sm:text-base">
                    Live daily calorie budget
                  </strong>
                  <span className="text-[#1B3E09]/75 font-medium text-xs sm:text-sm">
                    Always know exactly how many calories you have remaining for fat loss or muscle gain.
                  </span>
                </div>
              </div>
            </div>

            {/* CTA Button */}
            <div className="pt-2 w-full sm:w-auto">
              <button
                onClick={onOpenFunnel}
                className="w-full sm:w-auto px-8 py-4 rounded-2xl text-base font-black text-[#EBF3EC] bg-[#1B3E09] hover:bg-[#2A5C14] hover:text-white active:scale-[0.98] transition-all shadow-xl shadow-[#1B3E09]/20 flex items-center justify-center gap-2 cursor-pointer border border-[#1B3E09]/10"
              >
                <span>Try FitbyMacro Free on WhatsApp</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-center gap-3 text-xs text-[#1B3E09]/80 font-semibold pt-1">
              <span className="inline-flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#1B3E09]" />
                <span>5-Day Free Trial</span>
              </span>
              <span>•</span>
              <span className="inline-flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#1B3E09]" />
                <span>No Credit Card Needed</span>
              </span>
              <span>•</span>
              <span className="inline-flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#1B3E09]" />
                <span>Runs in WhatsApp</span>
              </span>
            </div>
          </div>

          {/* Right Column: The Phone Feature */}
          <div className="lg:col-span-5 flex justify-center w-full">
            <InteractiveWhatsAppDemo />
          </div>
        </div>
      </div>
    </section>
  );
};
