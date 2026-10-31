import React from 'react';
import { ArrowRight, CheckCircle2, MessageCircle } from 'lucide-react';
import { ScrollReveal } from './ScrollReveal';

interface FinalCtaSectionProps {
  onOpenFunnel: () => void;
}

export const FinalCtaSection: React.FC<FinalCtaSectionProps> = ({ onOpenFunnel }) => {
  return (
    <section className="py-10 md:py-14 bg-[#F9FBF9] border-t border-[#1B3E09]/[0.06] relative overflow-hidden">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <ScrollReveal delay={0} distance={24}>
          <div className="bg-[#1B3E09] rounded-3xl p-6 sm:p-10 md:p-14 shadow-[0_20px_60px_-15px_rgba(27,62,9,0.25)] border border-white/[0.08] text-center space-y-5 sm:space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#142E07] text-[#EBF3EC] border border-[#EBF3EC]/10 text-xs font-semibold">
            <MessageCircle className="w-3.5 h-3.5 text-[#EBF3EC]" />
            <span>No App Download Required</span>
          </div>

          <h2 className="text-2xl sm:text-4xl md:text-5xl font-black text-white tracking-tight leading-tight">
            Your nutrition tracker is already in your pocket.
          </h2>

          <p className="text-sm sm:text-lg text-[#EBF3EC]/85 max-w-xl mx-auto leading-relaxed">
            Just send what you ate. Fitbymacro does the rest.
          </p>

          <div className="pt-2 sm:pt-3 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={onOpenFunnel}
              className="w-full max-w-xs sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-2 px-6 py-2.5 sm:px-7 sm:py-3 rounded-xl text-xs sm:text-sm font-extrabold text-[#1B3E09] bg-[#EBF3EC] hover:bg-white active:scale-[0.98] transition-all duration-200 shadow-sm hover:shadow-md cursor-pointer group border border-white/20 tracking-wide text-center"
            >
              <span>Start 5-Day Free Trial</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform shrink-0" />
            </button>
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-4 text-xs font-semibold text-[#EBF3EC]">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#EBF3EC]" />
              <span className="text-white">5-day free trial</span>
            </span>
            <span>•</span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#EBF3EC]" />
              <span className="text-white">No credit card needed</span>
            </span>
            <span>•</span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#EBF3EC]" />
              <span className="text-white">Cancel anytime</span>
            </span>
          </div>
        </div>
      </ScrollReveal>
    </div>
  </section>
);
};
