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
        {/* Background Image: Plum orchard photo */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none select-none">
          <img
            src="/assets/aistudio/WhatsApp_Image_2026-10-20_at_14.25.33__3__50da63a9.jpeg"
            alt="FitByMacro orchard nutrition background"
            className="w-full h-full object-cover object-center"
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
          <ScrollReveal delay={0} distance={20} className="w-full space-y-4 max-w-3xl mx-auto flex flex-col items-center">
            {/* Headline */}
            <h2
              id="track-nutrition-headline"
              style={{
                fontSize: '21px',
                lineHeight: '28px',
                fontFamily: 'Georgia, serif',
              }}
              className="font-black text-white tracking-tight scroll-mt-24 text-center max-w-2xl mx-auto"
            >
              Let go of judgment and negative thoughts! Food is fuel, a tool to achieve your goals, and a source of enjoyment.
            </h2>

            {/* Philosophy text */}
            <p
              style={{
                width: '346.333px',
                maxWidth: '100%',
                height: '206px',
                lineHeight: '20px',
                fontSize: '16px',
              }}
              className="text-[#F0F4EF] font-medium mx-auto"
            >
              The idea is not just to receive a calorie number, but to understand what it means and how to use it to fuel your body. You send me your meals, and I analyze the macronutrient breakdown, ingredient quality, and energy density — all of which directly affect how full and satisfied you feel.
            </p>

            <p className="text-base sm:text-lg text-[#F0F4EF] font-medium leading-relaxed max-w-2xl mx-auto">
              Nutritional analysis helps you look at food objectively, with a positive and growth-oriented mindset.
            </p>

            {/* Quote on Goals */}
            <p
              style={{
                fontSize: '18px',
                color: '#fbfbfb',
                fontFamily: "'Playfair Display', Georgia, serif",
              }}
              className="font-bold tracking-tight pt-2"
            >
              Your goals deserve a better system
            </p>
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
