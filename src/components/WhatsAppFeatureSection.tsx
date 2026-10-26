import React from 'react';
import { ArrowRight } from 'lucide-react';
import { ScrollReveal } from './ScrollReveal';

interface WhatsAppFeatureSectionProps {
  onOpenFunnel: () => void;
}

export const WhatsAppFeatureSection: React.FC<WhatsAppFeatureSectionProps> = ({ onOpenFunnel }) => {
  return (
    <section id="whatsapp-feature-section" className="relative overflow-hidden bg-[#FAF8F5]">
      {/* 1. Image Banner with clean text div neatly placed on top of the image */}
      <div className="relative w-full py-16 sm:py-20 md:py-24 overflow-hidden flex items-center justify-center text-white">
        {/* Background Image: Athletic fitness nutrition background */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none select-none">
          <img
            src="/assets/aistudio/89a8f8e0-eb24-420b-9243-60380a45b417_ed6a5a56.png"
            alt="FitByMacro athletic fitness background"
            className="w-full h-full object-cover object-[center_28%]"
          />
        </div>

        {/* Exact Overlay Layer matching Opening Screen */}
        <div className="absolute inset-0 bg-black/35 pointer-events-none" />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(to bottom, rgba(0,0,0,0.65) 0%, rgba(0,0,0,0.2) 25%, rgba(0,0,0,0.15) 50%, rgba(0,0,0,0.6) 75%, rgba(0,0,0,0.85) 100%)',
          }}
        />

        {/* Text DIV neatly centered and arranged on the image */}
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full text-center">
          <ScrollReveal delay={0} distance={20} className="w-full space-y-3.5 max-w-3xl mx-auto flex flex-col items-center">
            {/* Main Headline moved from Hero */}
            <h1
              id="track-nutrition-headline"
              className="text-2xl sm:text-4xl md:text-5xl font-black text-white tracking-tight scroll-mt-24 text-center max-w-2xl mx-auto leading-[1.15] drop-shadow-[0_2px_12px_rgba(0,0,0,0.7)]"
              style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
            >
              Track your nutrition in real-time
            </h1>

            {/* Sub-headline div moved from Hero */}
            <div className="text-sm sm:text-lg md:text-xl font-bold text-[#EBF3EC] tracking-tight text-center max-w-xl mx-auto drop-shadow-[0_1px_8px_rgba(0,0,0,0.6)]">
              Track my nutrition through WhatsApp or Telegram.
            </div>
          </ScrollReveal>
        </div>
      </div>

      {/* 2. Button and Details moved BELOW the image */}
      <div className="py-7 sm:py-8 bg-[#FAF8F5] border-b border-[#1B3E09]/[0.08] text-center">
        <ScrollReveal delay={80} distance={16} className="max-w-xl mx-auto px-4 flex flex-col items-center justify-center space-y-2.5">
          <button
            id="how-it-works-start-free-trial-btn"
            onClick={onOpenFunnel}
            className="inline-flex items-center justify-center gap-2 px-6 py-2.5 sm:px-7 sm:py-3 rounded-xl text-xs sm:text-sm font-extrabold text-[#EBF3EC] bg-[#1B3E09] hover:bg-[#2A5C14] hover:text-white active:scale-[0.98] transition-all duration-200 shadow-sm hover:shadow-md shadow-[#1B3E09]/10 cursor-pointer tracking-wider uppercase group border border-[#1B3E09]/15"
          >
            <span>Start Your Free Trial</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </button>

          {/* Reassurance text */}
          <p className="text-xs sm:text-sm text-[#1B3E09]/75 font-semibold pt-0.5">
            5-Day Free Trial • No Credit Card Needed • Instant Questionnaire
          </p>
        </ScrollReveal>
      </div>
    </section>
  );
};
