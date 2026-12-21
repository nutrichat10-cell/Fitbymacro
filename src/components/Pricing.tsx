import React, { useState, useRef, useEffect } from 'react';
import {
  Check,
  ShieldCheck,
  ArrowRight,
  Clock,
} from 'lucide-react';
import { ScrollReveal } from './ScrollReveal';
import { OnboardingData } from '../types';

interface PricingProps {
  onOpenFunnel: (prefill?: Partial<OnboardingData>) => void;
}

export const Pricing: React.FC<PricingProps> = ({ onOpenFunnel }) => {
  const sectionRef = useRef<HTMLElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [isInView, setIsInView] = useState<boolean>(false);
  const [selectedPlan, setSelectedPlan] = useState<'monthly' | 'yearly'>('monthly');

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
            {/* Pricing intro text */}
            <p
              style={{
                transitionDelay: isInView ? '100ms' : '0ms',
              }}
              className={`text-base sm:text-lg text-[#1B3E09]/80 font-medium max-w-xl mx-auto leading-relaxed transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                isInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'
              }`}
            >
              Experience complete WhatsApp & Telegram nutrition tracking free for 5 days. Choose Monthly ($5/mo) or Yearly ($54/yr) with zero commitments and 1-tap cancellation anytime.
            </p>
          </div>
        </ScrollReveal>

        {/* ========================================================= */}
        {/* SUBSCRIPTION PLAN CARD WITH GENTLE SCROLL REVEAL          */}
        {/* ========================================================= */}
        <div
          ref={cardRef}
          className={`max-w-2xl mx-auto transition-all duration-700 ease-out will-change-[transform,opacity] ${
            isInView
              ? 'opacity-100 translate-y-0 scale-100'
              : 'opacity-0 translate-y-8 scale-[0.98]'
          }`}
        >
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

            {/* Subscription Options Selection (Selector 1) */}
            <div className="relative z-10 mb-6 sm:mb-7 p-3.5 sm:p-5 rounded-2xl bg-[#FAF8F5] border border-[#1B3E09]/15 shadow-inner">
              {/* Header with Plan Switcher */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-[#1B3E09]/10">
                <div>
                  <span className="text-[11px] font-black uppercase tracking-wider text-[#1B3E09]/75 block">
                    Choose Your Subscription Plan
                  </span>
                  <span className="text-xs text-[#1B3E09]/65 font-medium">
                    Both options include an unrestricted 5-day free trial
                  </span>
                </div>

                {/* Plan Toggle Switch */}
                <div className="inline-flex items-center bg-white p-1 rounded-xl border border-[#1B3E09]/15 shadow-2xs self-end sm:self-auto">
                  <button
                    type="button"
                    onClick={() => setSelectedPlan('monthly')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer ${
                      selectedPlan === 'monthly'
                        ? 'bg-[#1B3E09] text-[#EBF3EC] shadow-xs'
                        : 'text-[#1B3E09]/70 hover:text-[#1B3E09]'
                    }`}
                  >
                    Monthly
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedPlan('yearly')}
                    className={`px-3 py-1.5 rounded-lg text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer ${
                      selectedPlan === 'yearly'
                        ? 'bg-[#1B3E09] text-[#EBF3EC] shadow-xs'
                        : 'text-[#1B3E09]/70 hover:text-[#1B3E09]'
                    }`}
                  >
                    <span>Yearly</span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded font-extrabold bg-[#EBF3EC] text-[#1B3E09]">
                      Save 10%
                    </span>
                  </button>
                </div>
              </div>

              {/* Side-by-Side Plans */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 relative">
                {/* 1. MONTHLY PLAN */}
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedPlan('monthly')}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedPlan('monthly');
                    }
                  }}
                  className={`p-4 sm:p-5 rounded-2xl border-2 transition-all duration-300 cursor-pointer flex flex-col justify-between relative group ${
                    selectedPlan === 'monthly'
                      ? 'bg-white border-[#1B3E09] shadow-md shadow-[#1B3E09]/10 ring-2 ring-[#1B3E09]/20 -translate-y-0.5'
                      : 'bg-white/70 hover:bg-white border-[#1B3E09]/15 shadow-2xs hover:border-[#1B3E09]/30'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div
                          className={`w-4 h-4 rounded-full border-2 flex items-center justify-center transition-colors ${
                            selectedPlan === 'monthly'
                              ? 'border-[#1B3E09] bg-[#1B3E09]'
                              : 'border-[#1B3E09]/30 bg-transparent'
                          }`}
                        >
                          {selectedPlan === 'monthly' && (
                            <div className="w-1.5 h-1.5 rounded-full bg-white" />
                          )}
                        </div>
                        <span className="text-xs font-black uppercase tracking-wider text-[#1B3E09]">
                          Monthly Plan
                        </span>
                      </div>
                      <span className={`text-[10px] font-extrabold uppercase tracking-wide px-2 py-0.5 rounded-md ${
                        selectedPlan === 'monthly'
                          ? 'bg-[#1B3E09] text-[#EBF3EC]'
                          : 'bg-[#EBF3EC] text-[#1B3E09]'
                      }`}>
                        5-Day Free Trial
                      </span>
                    </div>

                    {/* Price display */}
                    <div className="my-2">
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-3xl sm:text-4xl font-black font-mono text-[#1B3E09] tracking-tight">
                          $5
                        </span>
                        <span className="text-xs font-bold text-[#1B3E09]/70 uppercase tracking-wide">
                          / month
                        </span>
                      </div>
                      <p className="text-[11px] font-semibold text-[#1B3E09]/80 mt-1">
                        after the 5-day free trial ($0 today)
                      </p>
                    </div>

                    {/* Feature bullets */}
                    <div className="space-y-1.5 pt-2 border-t border-[#1B3E09]/10 text-xs text-[#1B3E09]/85 font-medium">
                      <div className="flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5 text-[#1B3E09] shrink-0" />
                        <span>Automatic recurring monthly billing</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5 text-[#1B3E09] shrink-0" />
                        <span>Cancel anytime with 1 tap</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 pt-2 flex items-center justify-between text-[11px] font-bold text-[#1B3E09]">
                    <span>{selectedPlan === 'monthly' ? '✓ Plan Selected' : 'Click to Select'}</span>
                    <span className="text-[#1B3E09]/60">5 days free</span>
                  </div>
                </div>

                {/* 2. YEARLY PLAN */}
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedPlan('yearly')}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelectedPlan('yearly');
                    }
                  }}
                  className={`p-4 sm:p-5 rounded-2xl border-2 transition-all duration-300 cursor-pointer flex flex-col justify-between relative group ${
                    selectedPlan === 'yearly'
                      ? 'bg-white border-[#1B3E09] shadow-md shadow-[#1B3E09]/10 ring-2 ring-[#1B3E09]/20 -translate-y-0.5'
                      : 'bg-white/70 hover:bg-white border-[#1B3E09]/15 shadow-2xs hover:border-[#1B3E09]/30'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div
                          className={`w-4 h-4 rounded-full border-2 flex items-center justify-center transition-colors ${
                            selectedPlan === 'yearly'
                              ? 'border-[#1B3E09] bg-[#1B3E09]'
                              : 'border-[#1B3E09]/30 bg-transparent'
                          }`}
                        >
                          {selectedPlan === 'yearly' && (
                            <div className="w-1.5 h-1.5 rounded-full bg-white" />
                          )}
                        </div>
                        <span className="text-xs font-black uppercase tracking-wider text-[#1B3E09]">
                          Yearly Plan
                        </span>
                      </div>
                      <span className="text-[10px] font-extrabold uppercase tracking-wide px-2 py-0.5 rounded-md bg-[#1B3E09] text-[#EBF3EC]">
                        Save 10%
                      </span>
                    </div>

                    {/* Price display */}
                    <div className="my-2">
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-3xl sm:text-4xl font-black font-mono text-[#1B3E09] tracking-tight">
                          $54
                        </span>
                        <span className="text-xs font-bold text-[#1B3E09]/70 uppercase tracking-wide">
                          / year
                        </span>
                        <span className="text-[10px] font-bold text-[#1B3E09]/60">
                          ($4.50/mo)
                        </span>
                      </div>
                      <p className="text-[11px] font-semibold text-[#1B3E09]/80 mt-1">
                        after the 5-day free trial ($0 today)
                      </p>
                    </div>

                    {/* Feature bullets */}
                    <div className="space-y-1.5 pt-2 border-t border-[#1B3E09]/10 text-xs text-[#1B3E09]/85 font-medium">
                      <div className="flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5 text-[#1B3E09] shrink-0" />
                        <span>Automatic recurring annual billing</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5 text-[#1B3E09] shrink-0" />
                        <span>Cancel anytime with 1 tap</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 pt-2 flex items-center justify-between text-[11px] font-bold text-[#1B3E09]">
                    <span>{selectedPlan === 'yearly' ? '✓ Plan Selected' : 'Click to Select'}</span>
                    <span className="text-[#1B3E09]/60">5 days free</span>
                  </div>
                </div>
              </div>

              {/* Automatic Billing After Free Trial Transparency Notice */}
              <div className="mt-3.5 p-3 rounded-xl bg-white/90 border border-[#1B3E09]/10 text-[11.5px] text-[#1B3E09]/85 space-y-1">
                <div className="flex items-center gap-1.5 font-black text-[#1B3E09]">
                  <Clock className="w-3.5 h-3.5 text-[#1B3E09]" />
                  <span>Automatic Billing After The 5-Day Free Trial</span>
                </div>
                <p className="leading-relaxed">
                  Apply the same 5-day trial to both plans. You select your plan, start your 5-day free trial, and your selected subscription plan is saved to your account. At the end of the 5-day trial, the payment provider automatically charges you according to your selected plan (<strong>{selectedPlan === 'monthly' ? 'Monthly: $5' : 'Yearly: $54'}</strong>). Billing continues automatically according to the selected billing interval until you cancel. Cancel anytime with zero commitment.
                </p>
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
                {
                  bold: selectedPlan === 'monthly' ? 'Continuation for $5/mo' : 'Continuation for $54/yr ($4.50/mo)',
                  text: 'with 1-click cancellation anytime',
                },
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

            {/* Call to Action Button */}
            <div className="relative z-10">
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() => onOpenFunnel({ subscriptionPlan: selectedPlan })}
                  className="w-full sm:w-auto min-h-[48px] inline-flex items-center justify-center gap-2 px-6 py-3 sm:px-8 sm:py-3.5 rounded-xl font-extrabold text-xs sm:text-sm text-[#EBF3EC] bg-[#1B3E09] hover:bg-[#2A5C14] hover:text-white shadow-sm hover:shadow-md shadow-[#1B3E09]/15 hover:-translate-y-0.5 active:scale-[0.98] transition-all duration-200 ease-out cursor-pointer group border border-[#1B3E09]/15 select-none tracking-wide text-center"
                >
                  <span>
                    Start 5-Day Free Trial • {selectedPlan === 'monthly' ? '$5/mo' : '$54/yr'} after trial
                  </span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform duration-200 ease-out shrink-0" />
                </button>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3 text-xs text-[#1B3E09]/65 font-semibold mt-3">
                <span className="transition-colors hover:text-[#1B3E09]">✓ 2-Minute Questionnaire</span>
                <span>•</span>
                <span className="transition-colors hover:text-[#1B3E09]">✓ Instant WhatsApp Setup</span>
                <span>•</span>
                <span className="transition-colors hover:text-[#1B3E09]">✓ No Card Needed Upfront</span>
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
