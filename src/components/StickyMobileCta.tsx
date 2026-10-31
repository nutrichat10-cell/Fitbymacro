import React, { useState, useEffect } from 'react';
import { ArrowRight, Star, ShieldCheck, Sparkles } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

interface StickyMobileCtaProps {
  onOpenFunnel: () => void;
}

export const StickyMobileCta: React.FC<StickyMobileCtaProps> = ({ onOpenFunnel }) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      // Show sticky CTA when scrolled past 320px
      setVisible(window.scrollY > 320);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (!visible) return null;

  return (
    <div
      id="sticky-mobile-cta-bar"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#F9FBF9]/95 backdrop-blur-md border-t border-[#1B3E09]/[0.08] p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] shadow-[0_-4px_24px_rgba(27,62,9,0.06)] animate-fade-in"
    >
      <div className="flex items-center justify-between gap-2.5 max-w-md mx-auto">
        <div className="flex items-center gap-2 min-w-0">
          <BrandLogo size="xs" mode="icon" />
          <div className="flex flex-col min-w-0">
            <div className="flex items-center gap-1 text-[11px] font-black text-[#1B3E09] truncate">
              <span>Fit by Macro</span>
            </div>
            <span className="text-[10px] text-[#1B3E09]/75 font-bold truncate">
              5-Day Free Trial • Then $5/mo
            </span>
          </div>
        </div>

        <button
          id="sticky-mobile-cta-btn"
          type="button"
          onClick={() => onOpenFunnel()}
          className="min-h-[44px] px-4 py-2.5 rounded-xl font-black text-xs text-[#EBF3EC] bg-[#1B3E09] hover:bg-[#2A5C14] hover:text-white active:scale-[0.98] transition-all shadow-md shadow-[#1B3E09]/15 flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
        >
          <span>Calculate Macros</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
