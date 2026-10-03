import React, { useState } from 'react';
import { Check, ShieldCheck, Zap, Sparkles, HelpCircle, ArrowRight } from 'lucide-react';
import { PRICING_PLANS } from '../data/content';

interface PricingProps {
  onOpenFunnel: () => void;
}

export const Pricing: React.FC<PricingProps> = ({ onOpenFunnel }) => {
  const [billingCycle, setBillingCycle] = useState<'annual' | 'monthly'>('annual');

  return (
    <section id="pricing" className="py-20 bg-[#F9FBF9] border-b border-[#1B3E09]/[0.06]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EBF3EC] text-[#1B3E09] text-xs font-bold uppercase tracking-wider border border-[#1B3E09]/[0.06]">
            <Sparkles className="w-3.5 h-3.5 text-[#1B3E09]" />
            <span>Simple, Fair Pricing</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-[#1B3E09]">
            <span>Start Free Today.</span>{' '}
            <span className="text-[#1B3E09] underline decoration-[#1B3E09]/20">Upgrade When You Love It.</span>
          </h2>
          <p className="text-base sm:text-lg text-[#1B3E09]/80 font-medium">
            5 days free, then only $5/month. No credit card required to start, cancel anytime.
          </p>
        </div>

        {/* Pricing Cards Grid */}
        <div className="max-w-lg mx-auto">
          {PRICING_PLANS.map((plan) => {
            return (
              <div
                key={plan.id}
                id={`pricing-card-${plan.id}`}
                className="rounded-3xl p-7 sm:p-9 pt-9 sm:pt-10 flex flex-col justify-between transition-all relative bg-[#EBF3EC] text-[#1B3E09] shadow-[0_12px_40px_rgba(27,62,9,0.04)] border border-[#1B3E09]/[0.06]"
              >
                {/* Badge if present - Single line, non-wrapping, clean centered positioning */}
                {plan.badge && (
                  <div className="absolute -top-3.5 sm:-top-4 left-1/2 -translate-x-1/2 z-10 w-max max-w-[95%]">
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-[11px] sm:text-xs font-black tracking-wide uppercase shadow-xs bg-[#1B3E09] text-[#EBF3EC] whitespace-nowrap border border-[#1B3E09]/15">
                      {plan.badge}
                    </span>
                  </div>
                )}

                <div>
                  {/* Plan Name & Tagline */}
                  <div className="mb-4">
                    <h3 className="text-2xl sm:text-3xl font-black text-[#1B3E09] tracking-tight">{plan.name}</h3>
                    <p className="text-xs sm:text-sm mt-1 leading-relaxed text-[#1B3E09]/75 font-medium">
                      {plan.description}
                    </p>
                  </div>

                  {/* Price */}
                  <div className="my-6 flex items-baseline gap-2 border-b pb-6 border-[#1B3E09]/[0.06]">
                    <span className="text-5xl sm:text-6xl font-black font-mono tracking-tight text-[#1B3E09]">
                      {plan.price}
                    </span>
                    <span className="text-base font-bold text-[#1B3E09]/70">
                      {plan.period}
                    </span>
                    <span className="ml-auto text-xs px-3 py-1 rounded-full bg-[#F9FBF9] text-[#1B3E09] font-extrabold border border-[#1B3E09]/[0.06] whitespace-nowrap shadow-2xs">
                      5 Days Free First
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm font-bold mb-6 text-[#1B3E09]">
                    {plan.billingNote}
                  </p>

                  {/* Feature Checklist */}
                  <div className="space-y-3.5 mb-8">
                    <span className="text-xs font-black uppercase tracking-wider block text-[#1B3E09]">
                      What's included:
                    </span>
                    {plan.features.map((feat, i) => (
                      <div key={i} className="flex items-start gap-2.5 text-xs sm:text-sm font-medium">
                        <Check className="w-4 h-4 shrink-0 mt-0.5 text-[#1B3E09]" />
                        <span className="text-[#1B3E09]/85">{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Card CTA */}
                <div>
                  <button
                    onClick={onOpenFunnel}
                    className="w-full py-4 px-6 rounded-2xl font-black text-base flex items-center justify-center gap-2.5 transition-all cursor-pointer bg-[#1B3E09] hover:bg-[#2A5C14] text-[#EBF3EC] hover:text-white shadow-lg shadow-[#1B3E09]/15 active:scale-[0.98] border border-[#1B3E09]/10"
                  >
                    <span>{plan.ctaText}</span>
                    <ArrowRight className="w-5 h-5" />
                  </button>

                  <div className="mt-3 text-center">
                    <span className="text-xs font-semibold text-[#1B3E09]/70">
                      No credit card required upfront • Cancel anytime in 1 click
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Guarantee Banner */}
        <div className="mt-14 max-w-2xl mx-auto bg-[#EBF3EC] rounded-2xl p-6 border border-[#1B3E09]/[0.08] shadow-[0_4px_24px_rgba(27,62,9,0.03)] flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
          <div className="w-12 h-12 rounded-xl bg-[#1B3E09] flex items-center justify-center text-[#EBF3EC] shrink-0">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h4 className="font-bold text-[#1B3E09] text-base">
              100% Risk-Free 5-Day Free Trial
            </h4>
            <p className="text-[#1B3E09]/75 text-xs sm:text-sm mt-1">
              Start testing Fitbymacro right now on WhatsApp without entering any credit card information. 5 days free, then just $5/month. Cancel anytime in 1 click.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
