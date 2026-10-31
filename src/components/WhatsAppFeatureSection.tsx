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
      <div className="relative w-full py-16 sm:py-20 md:py-24 overflow-hidden flex items-center justify-center text-[#1B3E09]">
        {/* Background Image: Light Organic Mediterranean Sunlight & Shadow Background */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none select-none">
          <img
            src="/assets/aistudio/image_e2d5d694.png"
            alt="FitByMacro natural organic background"
            className="w-full h-full object-cover object-[center_35%]"
          />
        </div>

        {/* Soft, clean overlay matching Opening Screen */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(to bottom, rgba(250, 248, 245, 0.50) 0%, rgba(250, 248, 245, 0.20) 40%, rgba(250, 248, 245, 0.65) 85%, rgba(250, 248, 245, 0.95) 100%)',
          }}
        />

        {/* Text DIV neatly centered and arranged on the image */}
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 w-full text-center">
          <ScrollReveal delay={0} distance={20} className="w-full space-y-3 max-w-3xl mx-auto flex flex-col items-center">
            {/* Main Headline */}
            <h1
              id="track-nutrition-headline"
              className="text-[26px] sm:text-3xl md:text-4xl font-black text-[#1B3E09] tracking-tight scroll-mt-24 text-center max-w-lg mx-auto leading-[30.6px] sm:leading-tight"
              style={{
                fontFamily: "'Playfair Display', Georgia, serif",
                fontWeight: 900,
                textAlign: 'center',
                textDecorationLine: 'none',
              }}
            >
              Track your nutrition<br />in real time
            </h1>

            {/* Sub-headline div */}
            <div className="text-sm sm:text-lg md:text-xl font-bold text-[#1B3E09]/80 tracking-tight text-center max-w-xl mx-auto">
              Track your nutrition seamlessly through WhatsApp or Telegram.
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
            className="w-full max-w-xs sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-6 py-2.5 sm:px-7 sm:py-3 rounded-xl text-xs sm:text-sm font-extrabold text-[#EBF3EC] bg-[#1B3E09] hover:bg-[#2A5C14] hover:text-white active:scale-[0.98] transition-all duration-200 shadow-sm hover:shadow-md shadow-[#1B3E09]/10 cursor-pointer tracking-wider uppercase group border border-[#1B3E09]/15 text-center"
          >
            <span>Start Your Free Trial</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform shrink-0" />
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
