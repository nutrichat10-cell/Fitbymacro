import React, { useState, useRef, useEffect } from 'react';
import {
  Check,
  ShieldCheck,
  ArrowRight,
} from 'lucide-react';
import { ScrollReveal } from './ScrollReveal';

interface PricingProps {
  onOpenFunnel: () => void;
}

export const Pricing: React.FC<PricingProps> = ({ onOpenFunnel }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [isInView, setIsInView] = useState<boolean>(false);

  useEffect(() => {
    // Gentle scroll reveal observer
    const currentSection = sectionRef.current;
    if (!currentSection) return;

    if (typeof window !== 'undefined' && !('IntersectionObserver' in window)) {
      setIsInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsInView(true);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px',
      }
    );

    observer.observe(currentSection);

    return () => {
      observer.disconnect();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      id="pricing"
      className="py-10 sm:py-14 bg-[#FAF8F5] border-b border-[#1B3E09]/[0.08] relative overflow-hidden selection:bg-[#1B3E09] selection:text-[#FAF8F5]"
    >
      {/* Subtle Botanical Ambient Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[360px] bg-gradient-to-b from-[#EBF3EC]/60 to-transparent blur-3xl pointer-events-none -z-10" />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <ScrollReveal delay={0} distance={18}>
          <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10">
            <h2 className="sr-only">Pricing</h2>
            {/* CSS Selector 6: Pricing intro text with gentle scroll reveal styling */}
            <p
              style={{
                transitionDelay: isInView ? '100ms' : '0ms',
              }}
              className={`text-base sm:text-lg text-[#1B3E09]/80 font-medium max-w-xl mx-auto leading-relaxed transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                isInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
              }`}
            >
              Experience complete WhatsApp & Telegram nutrition tracking free for 5 days. Continue seamlessly for just $5/month, with zero commitments and 1-tap cancellation.
            </p>
          </div>
        </ScrollReveal>

        {/* ========================================================= */}
        {/* SINGLE PLAN CARD (מסלול תוכנית 1) WITH GENTLE SCROLL REVEAL*/}
        {/* ========================================================= */}
        <div
          ref={cardRef}
          className={`max-w-2xl mx-auto transition-all duration-700 ease-out will-change-[transform,opacity] ${
            isInView
              ? 'opacity-100 translate-y-0 scale-100'
              : 'opacity-0 translate-y-8 scale-[0.98]'
          }`}
        >
          {/* CSS selector 1: Georgia font applied directly, with gentle hover elevation & soft shadow */}
          <div
            style={{ fontFamily: 'Georgia, serif' }}
            className="rounded-2xl sm:rounded-[36px] bg-gradient-to-b from-white via-white to-[#F9FBF9] border border-[#1B3E09]/15 p-4 sm:p-8 md:p-10 shadow-[0_22px_60px_-15px_rgba(27,62,9,0.08),0_4px_16px_rgba(27,62,9,0.03)] relative overflow-hidden transition-all duration-300 ease-out hover:border-[#1B3E09]/30 hover:shadow-[0_28px_70px_-15px_rgba(27,62,9,0.13)] hover:-translate-y-1"
          >
            {/* Subtle decorative leaf accent */}
            <div className="absolute -top-12 -right-12 w-48 h-48 bg-[#EBF3EC]/40 rounded-full blur-2xl pointer-events-none" />

            {/* Top Bar: Plan Tag & Free Trial Badge */}
            <div className="flex flex-wrap items-center justify-between gap-2.5 mb-5 sm:mb-6 relative z-10">
              <div className="inline-flex items-center gap-1.5 sm:gap-2 bg-[#EBF3EC] px-3 py-1.5 rounded-full border border-[#1B3E09]/[0.08] transition-all duration-200 hover:bg-[#EBF3EC]/90">
                <span className="w-2 h-2 rounded-full bg-[#1B3E09] animate-pulse shrink-0" />
                <span className="text-[10px] sm:text-xs font-black uppercase tracking-wider text-[#1B3E09]">
                  All-Inclusive Membership
                </span>
              </div>
              <span className="px-3 py-1.5 rounded-full text-[11px] sm:text-xs font-black uppercase tracking-wider bg-[#1B3E09] text-[#EBF3EC] shadow-xs cursor-default">
                5 Days Free • Zero Risk
              </span>
            </div>

            {/* Plan Title & Subtitle */}
            <div className="relative z-10 mb-5 sm:mb-6">
              <h3 className="text-xl sm:text-2xl md:text-3xl font-black text-[#1B3E09] tracking-tight leading-snug">
                WhatsApp & Telegram Nutrition Tracking
              </h3>
              <p className="text-xs sm:text-sm md:text-base text-[#1B3E09]/75 mt-2 leading-relaxed font-normal">
                Log meals in seconds via photos, voice messages, or text. Receive immediate calorie, protein, carb, and fat breakdowns straight to your chat.
              </p>
            </div>

            {/* 2-Stage Pricing Progression: Visual Connected Flow */}
            <div className="relative z-10 mb-6 sm:mb-7 p-3 sm:p-5 rounded-2xl bg-[#FAF8F5] border border-[#1B3E09]/10 shadow-inner">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 relative">
                {/* Stage 1: 5 Days Free - Gentle scroll entrance + hover/active tactile response */}
                <div
                  role="button"
                  tabIndex={0}
                  onClick={onOpenFunnel}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onOpenFunnel();
                    }
                  }}
                  style={{
                    transitionDelay: isInView ? '140ms' : '0ms',
                  }}
                  className={`p-3.5 sm:p-5 rounded-xl bg-white border border-[#1B3E09]/10 shadow-2xs flex flex-col justify-between transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] cursor-pointer group hover:-translate-y-1 hover:shadow-xl hover:shadow-[#1B3E09]/10 hover:border-[#1B3E09]/30 active:scale-[0.98] active:translate-y-0 ${
                    isInView
                      ? 'opacity-100 translate-y-0 scale-100'
                      : 'opacity-0 translate-y-3.5 scale-[0.98]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-black uppercase tracking-wider text-[#1B3E09]/70 group-hover:text-[#1B3E09] transition-colors">
                      Step 1 · Free Trial
                    </span>
                    <span className="text-[10px] font-extrabold uppercase tracking-wide bg-[#EBF3EC] text-[#1B3E09] px-2 py-0.5 rounded-md transition-all duration-300 group-hover:bg-[#1B3E09] group-hover:text-white">
                      First 5 Days
                    </span>
                  </div>
                  <div className="flex items-baseline gap-2 my-1">
                    <span className="text-4xl sm:text-5xl font-black font-mono text-[#1B3E09] tracking-tight group-hover:scale-[1.02] transition-transform origin-left">
                      $0
                    </span>
                    <span className="text-xs font-bold text-[#1B3E09]/70 uppercase tracking-wide">
                      for 5 days
                    </span>
                  </div>
                  <p className="text-[11.5px] text-[#1B3E09]/80 font-semibold mt-1">
                    ✓ No credit card required upfront
                  </p>
                </div>

                {/* Stage 2: Monthly Continuation (CSS selector 1) - Gentle scroll entrance + hover/active tactile response */}
                <div
                  role="button"
                  tabIndex={0}
                  onClick={onOpenFunnel}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onOpenFunnel();
                    }
                  }}
                  style={{
                    transitionDelay: isInView ? '260ms' : '0ms',
                  }}
                  className={`p-3.5 sm:p-5 rounded-xl bg-[#EBF3EC]/50 border border-[#1B3E09]/15 shadow-2xs flex flex-col justify-between transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] cursor-pointer group hover:-translate-y-1 hover:shadow-xl hover:shadow-[#1B3E09]/15 hover:border-[#1B3E09]/40 hover:bg-[#EBF3EC]/85 active:scale-[0.98] active:translate-y-0 ${
                    isInView
                      ? 'opacity-100 translate-y-0 scale-100'
                      : 'opacity-0 translate-y-3.5 scale-[0.98]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-black uppercase tracking-wider text-[#1B3E09] group-hover:text-[#2A5C14] transition-colors">
                      Step 2 · Full Access
                    </span>
                    <span className="text-[10px] font-extrabold uppercase tracking-wide bg-[#1B3E09] text-[#EBF3EC] px-2 py-0.5 rounded-md transition-all duration-300 group-hover:scale-105 group-hover:bg-[#2A5C14] shadow-2xs">
                      Ongoing
                    </span>
                  </div>
                  <div className="flex items-baseline gap-2 my-1">
                    <span className="text-4xl sm:text-5xl font-black font-mono text-[#1B3E09] tracking-tight group-hover:scale-[1.02] transition-transform origin-left">
                      $5
                    </span>
                    <span className="text-xs font-bold text-[#1B3E09]/70 uppercase tracking-wide">
                      / month
                    </span>
                  </div>
                  <p className="text-[11.5px] text-[#1B3E09]/80 font-semibold mt-1">
                    ✓ Cancel anytime in 1 click
                  </p>
                </div>
              </div>
            </div>

            {/* Checklist of Everything Included */}
            <div className="relative z-10 space-y-2.5 mb-8">
              <span className="text-xs font-black uppercase tracking-wider text-[#1B3E09] block">
                WHAT'S INCLUDED:
              </span>
              {[
                { bold: '5 full days', text: 'of unrestricted WhatsApp & Telegram logging' },
                { bold: 'Instant meal analysis', text: 'via camera photos, voice notes & text' },
                { bold: 'Personalized BMR & target macros', text: 'customized to your goals' },
                { bold: 'Daily live budget progress', text: 'and responsive coaching tips' },
                { bold: 'Seamless continuation for $5/mo', text: 'with 1-click cancellation anytime' },
                { bold: 'Zero upfront risk', text: '— test everything before paying anything' },
              ].map((item, i) => (
                <div
                  key={i}
                  style={{
                    transitionDelay: isInView ? `${300 + i * 50}ms` : '0ms',
                  }}
                  className={`flex items-start gap-3 text-sm text-[#1B3E09]/85 p-1 rounded-xl transition-all duration-300 hover:bg-[#EBF3EC]/60 hover:translate-x-1 ${
                    isInView
                      ? 'opacity-100 translate-y-0'
                      : 'opacity-0 translate-y-2'
                  }`}
                >
                  <div className="w-5 h-5 rounded-full bg-[#EBF3EC] flex items-center justify-center shrink-0 mt-0.5 border border-[#1B3E09]/10 shadow-2xs">
                    <Check className="w-3.5 h-3.5 text-[#1B3E09] stroke-[2.5]" />
                  </div>
                  <span className="leading-snug">
                    <strong className="font-extrabold text-[#1B3E09]">{item.bold}</strong> {item.text}
                  </span>
                </div>
              ))}
            </div>

            {/* Call to Action Button - Gentle hover elevation & active press feedback */}
            <div className="relative z-10">
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={onOpenFunnel}
                  className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 sm:px-8 sm:py-3.5 rounded-xl font-extrabold text-xs sm:text-sm text-[#EBF3EC] bg-[#1B3E09] hover:bg-[#2A5C14] hover:text-white shadow-sm hover:shadow-md shadow-[#1B3E09]/15 hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-200 ease-out cursor-pointer group border border-[#1B3E09]/15 select-none tracking-wide text-center"
                >
                  <span>Start Your 5-Day Free Trial</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform duration-200 ease-out shrink-0" />
                </button>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3 text-xs text-[#1B3E09]/65 font-semibold mt-3">
                <span className="transition-colors hover:text-[#1B3E09]">✓ 2-Minute Questionnaire</span>
                <span>•</span>
                <span className="transition-colors hover:text-[#1B3E09]">✓ Instant WhatsApp Setup</span>
                <span>•</span>
                <span className="transition-colors hover:text-[#1B3E09]">✓ No Card Needed</span>
              </div>
            </div>
          </div>
        </div>

        {/* Guarantee Banner at Bottom with scroll reveal and subtle hover */}
        <ScrollReveal delay={140} distance={20}>
          <div className="mt-8 sm:mt-10 max-w-2xl mx-auto bg-[#EBF3EC]/60 backdrop-blur-xs rounded-2xl sm:rounded-3xl p-5 sm:p-7 border border-[#1B3E09]/10 shadow-xs flex flex-col sm:flex-row items-center gap-4 sm:gap-5 text-center sm:text-left transition-all duration-300 ease-out hover:border-[#1B3E09]/25 hover:-translate-y-0.5 hover:shadow-md cursor-default">
            <div className="w-12 h-12 rounded-2xl bg-[#1B3E09] flex items-center justify-center text-[#EBF3EC] shrink-0 shadow-sm transition-transform duration-300 hover:scale-105">
              <ShieldCheck className="w-6 h-6 stroke-[2]" />
            </div>
            <div className="flex-1">
              <h4 className="font-extrabold text-[#1B3E09] text-base tracking-tight">
                100% Risk-Free 5-Day Free Trial
              </h4>
              <p className="text-[#1B3E09]/75 text-xs sm:text-sm mt-1 leading-relaxed">
                Start testing Fit by Macro right now on WhatsApp or Telegram without entering any credit card details. Enjoy 5 days completely free, then continue for just $5/month. Cancel anytime in 1 click.
              </p>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
};

export default Pricing;
