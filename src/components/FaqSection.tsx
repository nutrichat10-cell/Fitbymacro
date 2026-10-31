import React, { useState } from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';
import { FAQ_ITEMS } from '../data/content';
import { ScrollReveal } from './ScrollReveal';

interface FaqSectionProps {
  onOpenFunnel: () => void;
}

export const FaqSection: React.FC<FaqSectionProps> = ({ onOpenFunnel: _onOpenFunnel }) => {
  const [openIds, setOpenIds] = useState<Record<string, boolean>>({
    'faq-1': true, // Open the first FAQ by default
    'faq-2': true, // Open the credit card question by default as well
  });

  const toggleFaq = (id: string) => {
    setOpenIds((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  return (
    <section
      id="faq"
      className="py-12 sm:py-16 bg-[#F9FBF9] border-t border-[#1B3E09]/[0.06] scroll-mt-16 overflow-hidden"
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header with downward gliding font reveal */}
        <ScrollReveal direction="down" delay={0} distance={28} duration={750}>
          <div className="text-center space-y-3 mb-8 sm:mb-10">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EBF3EC] text-[#1B3E09] text-xs font-bold uppercase tracking-wider border border-[#1B3E09]/[0.08]">
              <HelpCircle className="w-3.5 h-3.5 text-[#1B3E09]" />
              <span>Got Questions?</span>
            </div>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-[#1B3E09] leading-tight">
              <span>Frequently Asked</span>{' '}
              <span className="text-[#1B3E09] underline decoration-[#1B3E09]/30">Questions</span>
            </h2>
            <p className="text-base sm:text-lg text-[#1B3E09]/80 font-medium max-w-2xl mx-auto leading-relaxed">
              Everything you need to know about effortless nutrition tracking with Fitbymacro directly on WhatsApp & Telegram.
            </p>
          </div>
        </ScrollReveal>

        {/* Accordion List with cascading downward gliding animations */}
        <div className="space-y-3.5">
          {FAQ_ITEMS.map((item, index) => {
            const isOpen = !!openIds[item.id];
            return (
              <ScrollReveal
                key={item.id}
                direction="down"
                delay={Math.min(index * 55, 380)}
                distance={24}
                duration={700}
              >
                <div
                  id={`faq-item-${item.id}`}
                  className={`rounded-2xl border transition-all duration-200 overflow-hidden ${
                    isOpen
                      ? 'border-[#1B3E09]/[0.12] bg-[#EBF3EC] shadow-sm'
                      : 'border-[#1B3E09]/[0.06] bg-white hover:bg-[#EBF3EC]/40 hover:border-[#1B3E09]/15'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggleFaq(item.id)}
                    className="w-full px-4 py-4 sm:px-6 sm:py-5 text-left flex items-center justify-between gap-3 sm:gap-4 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3E09]/20"
                    aria-expanded={isOpen}
                    aria-controls={`faq-answer-${item.id}`}
                  >
                    <span className="font-extrabold text-[#1B3E09] text-sm sm:text-lg leading-snug">
                      {item.question}
                    </span>
                    <div
                      className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center shrink-0 transition-transform duration-250 ease-out ${
                        isOpen
                          ? 'bg-[#1B3E09] text-[#EBF3EC] rotate-180'
                          : 'bg-[#EBF3EC] text-[#1B3E09]'
                      }`}
                    >
                      <ChevronDown className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                    </div>
                  </button>

                  {isOpen && (
                    <div
                      id={`faq-answer-${item.id}`}
                      className="px-4 pb-5 sm:px-6 sm:pb-6 text-xs sm:text-base text-[#1B3E09]/80 leading-relaxed border-t border-[#1B3E09]/[0.06] pt-3.5 font-normal animate-slide-down-smooth"
                    >
                      {item.answer}
                    </div>
                  )}
                </div>
              </ScrollReveal>
            );
          })}
        </div>

        {/* Minimal Question / Contact Callout with downward glide */}
        <ScrollReveal direction="down" delay={120} distance={18} duration={650}>
          <div className="mt-10 pt-6 border-t border-[#1B3E09]/[0.08] text-center text-xs sm:text-sm text-[#1B3E09]/75 font-medium flex flex-wrap items-center justify-center gap-1.5">
            <span>Still have questions? Reach out to us at</span>
            <a
              href="mailto:nutrichat10@gmail.com"
              className="text-[#1B3E09] font-bold underline underline-offset-2 hover:text-[#2A5C14] transition-colors"
            >
              nutrichat10@gmail.com
            </a>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
};
