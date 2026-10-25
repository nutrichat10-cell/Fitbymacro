import React, { useState, useEffect } from 'react';
import { ShieldCheck, Sparkles } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { LegalModal, LegalTab } from './LegalModal';
import { ScrollReveal } from './ScrollReveal';

interface FooterProps {
  onOpenFunnel: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenFunnel }) => {
  const [isLegalOpen, setIsLegalOpen] = useState<boolean>(false);
  const [activeLegalTab, setActiveLegalTab] = useState<LegalTab>('privacy');

  const openLegal = (tab: LegalTab) => {
    setActiveLegalTab(tab);
    setIsLegalOpen(true);
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const checkHash = () => {
        const hash = window.location.hash.toLowerCase();
        const search = window.location.search.toLowerCase();

        if (hash === '#privacy-policy' || hash === '#privacy' || search.includes('view=privacy')) {
          openLegal('privacy');
        } else if (hash === '#terms' || hash === '#terms-of-service' || search.includes('view=terms')) {
          openLegal('terms');
        } else if (hash === '#security' || search.includes('view=security')) {
          openLegal('security');
        } else if (hash === '#dietary-disclaimer' || hash === '#disclaimer' || search.includes('view=disclaimer')) {
          openLegal('disclaimer');
        }
      };
      checkHash();
      window.addEventListener('hashchange', checkHash);
      return () => window.removeEventListener('hashchange', checkHash);
    }
  }, []);

  return (
    <footer className="bg-[#F9FBF9] text-[#1B3E09] pt-16 pb-24 md:pb-16 border-t border-[#1B3E09]/[0.06] text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <ScrollReveal delay={0} distance={18}>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#1B3E09]/[0.06]">
          {/* Col 1: Brand */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <BrandLogo size="md" />
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-[#EBF3EC] text-[#1B3E09] border border-[#1B3E09]/[0.06]">
                WhatsApp Nutrition
              </span>
            </div>
            <p className="text-[#1B3E09]/75 text-xs sm:text-sm leading-relaxed max-w-sm font-medium">
              Effortless calorie and macro tracking built directly into the messaging app you already use every day. Snap photos, record voice notes, and hit your nutrition goals without friction.
            </p>
            <div className="flex items-center gap-2 text-[#1B3E09]/80 text-xs font-semibold">
              <ShieldCheck className="w-4 h-4 text-[#1B3E09]" />
              <span>Bank-level 256-bit encryption • 100% private conversations</span>
            </div>
          </div>

          {/* Col 2: Navigation Links */}
          <div className="md:col-span-2 space-y-3">
            <span className="text-[#1B3E09] font-black uppercase tracking-wider text-xs block">
              Navigation
            </span>
            <ul className="space-y-2 text-[#1B3E09]/80 font-semibold">
              <li>
                <a href="#interactive-whatsapp-phone-container" className="hover:text-[#1B3E09] transition-colors">
                  How It Works
                </a>
              </li>
              <li>
                <a href="#macro-calculator" className="hover:text-[#1B3E09] transition-colors">
                  BMR Calculator
                </a>
              </li>
              <li>
                <a href="#pricing" className="hover:text-[#1B3E09] transition-colors">
                  Pricing Tiers
                </a>
              </li>
              <li>
                <a href="#faq" className="hover:text-[#1B3E09] transition-colors">
                  FAQ
                </a>
              </li>
              <li>
                <a href="/?view=login" className="hover:text-[#1B3E09] transition-colors font-bold">
                  Personal Dashboard
                </a>
              </li>
            </ul>
          </div>

          {/* Col 3: Plan Features */}
          <div className="md:col-span-2 space-y-3">
            <span className="text-[#1B3E09] font-black uppercase tracking-wider text-xs block">
              Features
            </span>
            <ul className="space-y-2 text-[#1B3E09]/80 font-semibold">
              <li>Photo Macro Recognition</li>
              <li>Voice Note Transcription</li>
              <li>Daily Target Summaries</li>
              <li>Restaurant Food Match</li>
              <li>Human Nutritionist Chat</li>
            </ul>
          </div>

          {/* Col 4: Conversion Box */}
          <div className="md:col-span-3 bg-[#EBF3EC] rounded-2xl p-5 border border-[#1B3E09]/[0.06] space-y-3 shadow-sm">
            <span className="text-xs font-black text-[#1B3E09] uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#1B3E09]" />
              <span>Ready to transform?</span>
            </span>
            <p className="text-xs text-[#1B3E09]/75 font-medium leading-relaxed">
              Start your 5-day free trial on WhatsApp right now. No payment information required.
            </p>
            <button
              onClick={onOpenFunnel}
              className="w-full py-2.5 px-3 rounded-xl font-black text-xs text-[#EBF3EC] bg-[#1B3E09] hover:bg-[#2A5C14] hover:text-white transition-all cursor-pointer shadow-md active:scale-[0.98]"
            >
              Start 5-Day Free Trial
            </button>
          </div>
        </div>

        {/* Bottom Legal & Trademark Disclaimers */}
        <div className="pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-[11px] text-[#1B3E09]/60 font-semibold text-center md:text-left">
          <p>© {new Date().getFullYear()} Fitbymacro Inc. All rights reserved.</p>
          <div className="flex flex-wrap justify-center gap-4">
            <button
              type="button"
              onClick={() => openLegal('privacy')}
              className="hover:text-[#1B3E09] cursor-pointer transition-colors focus:outline-none underline-offset-2 hover:underline"
            >
              Privacy Policy
            </button>
            <span>•</span>
            <button
              type="button"
              onClick={() => openLegal('terms')}
              className="hover:text-[#1B3E09] cursor-pointer transition-colors focus:outline-none underline-offset-2 hover:underline"
            >
              Terms of Service
            </button>
            <span>•</span>
            <button
              type="button"
              onClick={() => openLegal('security')}
              className="hover:text-[#1B3E09] cursor-pointer transition-colors focus:outline-none underline-offset-2 hover:underline"
            >
              Security
            </button>
            <span>•</span>
            <button
              type="button"
              onClick={() => openLegal('disclaimer')}
              className="hover:text-[#1B3E09] cursor-pointer transition-colors focus:outline-none underline-offset-2 hover:underline"
            >
              Dietary Disclaimer
            </button>
          </div>
        </div>

        <div className="mt-4 text-[10px] text-[#1B3E09]/50 text-center leading-relaxed max-w-4xl mx-auto">
          Disclaimer: WhatsApp is a registered trademark of Meta Platforms, Inc. Fitbymacro is an independent nutrition service integrating via official WhatsApp Business APIs. Nutritional estimates are for informational purposes.
        </div>
        </ScrollReveal>
      </div>

      <LegalModal
        isOpen={isLegalOpen}
        initialTab={activeLegalTab}
        onClose={() => {
          setIsLegalOpen(false);
          const legalHashes = ['#privacy-policy', '#privacy', '#terms', '#terms-of-service', '#security', '#dietary-disclaimer', '#disclaimer'];
          if (legalHashes.includes(window.location.hash)) {
            history.replaceState(null, '', window.location.pathname + window.location.search);
          }
        }}
      />
    </footer>
  );
};
