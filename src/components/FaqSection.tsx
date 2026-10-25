import React, { useState } from 'react';
import { ChevronDown, HelpCircle, MessageCircle, Sparkles, ArrowRight } from 'lucide-react';
import { FAQ_ITEMS } from '../data/content';
import { ScrollReveal } from './ScrollReveal';

interface FaqSectionProps {
  onOpenFunnel: () => void;
}

export const FaqSection: React.FC<FaqSectionProps> = ({ onOpenFunnel }) => {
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
      className="py-10 sm:py-12 bg-[#F9FBF9] border-t border-[#1B3E09]/[0.06] scroll-mt-16"
    >
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <ScrollReveal delay={0} distance={20}>
          <div className="text-center space-y-3 mb-6">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EBF3EC] text-[#1B3E09] text-xs font-bold uppercase tracking-wider border border-[#1B3E09]/[0.08]">
              <HelpCircle className="w-3.5 h-3.5 text-[#1B3E09]" />
              <span>Got Questions?</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-[#1B3E09]">
              <span>Frequently Asked</span>{' '}
              <span className="text-[#1B3E09] underline decoration-[#1B3E09]/30">Questions</span>
            </h2>
            <p className="text-base sm:text-lg text-[#1B3E09]/80 font-medium">
              Everything you need to know about logging with Fitbymacro directly on WhatsApp.
            </p>
          </div>
        </ScrollReveal>

        {/* Accordion List */}
        <div className="space-y-4">
          {FAQ_ITEMS.map((item, index) => {
            const isOpen = !!openIds[item.id];
            return (
              <ScrollReveal
                key={item.id}
                delay={Math.min(index * 60, 300)}
                distance={18}
              >
                <div
                  id={`faq-item-${item.id}`}
                  className={`rounded-2xl border transition-all duration-200 overflow-hidden ${
                    isOpen
                      ? 'border-[#1B3E09]/[0.08] bg-[#EBF3EC] shadow-sm'
                      : 'border-[#1B3E09]/[0.06] bg-white hover:bg-[#EBF3EC]/40'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggleFaq(item.id)}
                    className="w-full px-6 py-5 text-left flex items-center justify-between gap-4 cursor-pointer"
                  >
                    <span className="font-extrabold text-[#1B3E09] text-base sm:text-lg leading-snug">
                      {item.question}
                    </span>
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-transform duration-200 ${
                        isOpen
                          ? 'bg-[#1B3E09] text-[#EBF3EC] rotate-180'
                          : 'bg-[#EBF3EC] text-[#1B3E09]'
                      }`}
                    >
                      <ChevronDown className="w-4 h-4" />
                    </div>
                  </button>

                  {isOpen && (
                    <div className="px-6 pb-6 text-sm text-[#1B3E09]/80 leading-relaxed border-t border-[#1B3E09]/[0.06] pt-3 font-normal">
                      {item.answer}
                    </div>
                  )}
                </div>
              </ScrollReveal>
            );
          })}
        </div>

        {/* Bottom Help Callout */}
        <ScrollReveal delay={120} distance={20}>
          <div className="mt-14 bg-[#EBF3EC] rounded-2xl p-7 border border-[#1B3E09]/[0.08] flex flex-col sm:flex-row items-center justify-between gap-6 text-center sm:text-left shadow-sm">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-[#1B3E09] text-[#EBF3EC] flex items-center justify-center shrink-0 shadow-md">
                <MessageCircle className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-extrabold text-[#1B3E09] text-base">
                  Still have questions? Text our team on WhatsApp
                </h4>
                <p className="text-xs sm:text-sm text-[#1B3E09]/75 font-medium">
                  We're friendly and reply in minutes. Try the questionnaire or message us directly.
                </p>
              </div>
            </div>
            <button
              onClick={onOpenFunnel}
              className="px-5 py-3 rounded-xl font-black text-sm bg-[#1B3E09] hover:bg-[#2A5C14] text-[#EBF3EC] hover:text-white shrink-0 cursor-pointer flex items-center gap-2 shadow-md transition-all active:scale-[0.98]"
            >
              <span>Start Free Trial</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
};
