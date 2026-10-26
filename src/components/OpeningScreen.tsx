import React, { useRef, useState, useEffect } from 'react';
import {
  ChevronDown,
  ArrowRight,
  Menu,
  X,
  Key,
  Smartphone,
  Calculator,
  HelpCircle,
  ChevronRight,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';

interface OpeningScreenProps {
  onExplore: () => void;
  onOpenFunnel?: () => void;
  onOpenPersonalDashboard?: () => void;
}

export const OpeningScreen: React.FC<OpeningScreenProps> = ({
  onExplore,
  onOpenFunnel,
  onOpenPersonalDashboard,
}) => {
  const touchStartY = useRef<number | null>(null);
  const [scrollY, setScrollY] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrollY(window.scrollY);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Prevent background scroll when mobile drawer is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  const closeDrawer = () => setMobileMenuOpen(false);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartY.current === null) return;
    const touchEndY = e.changedTouches[0].clientY;
    const diff = touchStartY.current - touchEndY;
    // Swipe gesture (drag up to reveal down, or swipe down)
    if (Math.abs(diff) > 40) {
      onExplore();
    }
    touchStartY.current = null;
  };

  const handleScrollToRegistration = () => {
    if (onOpenFunnel) {
      onOpenFunnel();
    } else {
      const target = document.getElementById('pricing') || document.getElementById('main-website-content');
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        onExplore();
      }
    }
  };

  const handleScrollToWhatYoullGet = () => {
    const target =
      document.getElementById('track-nutrition-headline') ||
      document.getElementById('whatsapp-feature-section');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      onExplore();
    }
  };

  return (
    <section
      id="opening-screen"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative w-full min-h-screen min-h-[100dvh] bg-[#0c120c] text-white flex flex-col justify-between overflow-hidden select-none"
    >
      {/* Background Image: Fitness Studio Portrait with Responsive Parallax Glide */}
      <img
        src="/assets/aistudio/_________________________________c0a1fc4a.png"
        alt="FitByMacro fitness activewear background"
        loading="eager"
        className="absolute inset-0 w-full h-full object-cover object-[center_28%] select-none pointer-events-none transition-transform duration-100 ease-out will-change-transform z-0"
        style={{
          transform: `translateY(${Math.min(scrollY * 0.25, 90)}px) scale(1.03)`,
        }}
      />

      {/* Subtle Overlay for Text Legibility & Visual Balance */}
      <div
        className="absolute inset-0 pointer-events-none z-10"
        style={{
          background:
            'linear-gradient(to bottom, rgba(0,0,0,0.50) 0%, rgba(0,0,0,0.18) 25%, rgba(0,0,0,0.22) 65%, rgba(0,0,0,0.70) 100%)',
        }}
      />
      {/* Secondary zero-opacity layer maintaining exact DOM selector compatibility */}
      <div className="absolute inset-0 pointer-events-none z-10 opacity-0" aria-hidden="true" />

      {/* Permanent, Unified Top Bar: Identical styling throughout all stages across the site without sudden changes */}
      <header
        id="opening-screen-header"
        className="fixed top-0 left-0 right-0 z-40 bg-[#FAF8F5]/95 backdrop-blur-md shadow-xs border-b border-[#1B3E09]/[0.08] py-2 sm:py-2.5 px-4 sm:px-8 lg:px-12 flex items-center justify-between select-none"
      >
        {/* Brand Logo: Clean, constant placement and sizing */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            id="nav-brand-logo"
            aria-label="Fit by Macro Home"
            className="inline-flex items-center hover:opacity-90 transition-opacity"
          >
            <BrandLogo size="md" variant="dark" />
          </a>
        </div>

        {/* Desktop Navigation Links: Consistent, permanent text styles */}
        <nav className="hidden md:flex items-center gap-2 lg:gap-4 text-sm font-bold text-[#1B3E09]/80">
          <a
            href="#whatsapp-feature-section"
            className="hover:text-[#1B3E09] transition-colors px-3 py-1.5 rounded-lg hover:bg-[#EBF3EC]"
          >
            How It Works
          </a>
          <a
            href="#pricing"
            className="hover:text-[#1B3E09] transition-colors px-3 py-1.5 rounded-lg hover:bg-[#EBF3EC]"
          >
            Pricing
          </a>
          <a
            href="#faq"
            className="hover:text-[#1B3E09] transition-colors px-3 py-1.5 rounded-lg hover:bg-[#EBF3EC]"
          >
            FAQ
          </a>
          {onOpenPersonalDashboard && (
            <button
              id="nav-personal-dashboard-link"
              type="button"
              onClick={onOpenPersonalDashboard}
              className="hover:text-[#1B3E09] transition-colors px-3 py-1.5 rounded-lg hover:bg-[#EBF3EC] inline-flex items-center gap-1.5 cursor-pointer font-bold text-sm text-[#1B3E09]/85"
              title="Personal Dashboard"
            >
              <Key className="w-3.5 h-3.5 text-[#1B3E09]" />
              <span>Personal Dashboard</span>
            </button>
          )}
        </nav>

        {/* Right Action: Permanent CTA & Mobile Drawer Toggle */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            id="nav-try-free-btn"
            type="button"
            onClick={() => onOpenFunnel?.()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-4 sm:py-2 rounded-xl text-xs sm:text-sm font-extrabold tracking-wide text-[#EBF3EC] bg-[#1B3E09] hover:bg-[#2A5C14] hover:text-white active:scale-[0.98] transition-all shadow-md shadow-[#1B3E09]/20 cursor-pointer shrink-0"
          >
            <span style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>Start Free Trial</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          {/* Mobile Menu Button - opens sliding side drawer */}
          <button
            id="mobile-menu-toggle"
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="md:hidden p-1.5 sm:p-2 rounded-xl text-[#1B3E09] hover:bg-[#EBF3EC] border border-[#1B3E09]/[0.08] flex items-center justify-center shrink-0 cursor-pointer transition-colors"
            aria-label="Open navigation menu"
          >
            <Menu className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </div>
      </header>

      {/* OFF-CANVAS SIDE DRAWER FOR MOBILE */}
      <div
        id="mobile-side-drawer-container"
        className={`fixed inset-0 z-50 md:hidden transition-visibility duration-300 ${
          mobileMenuOpen ? 'visible pointer-events-auto' : 'invisible pointer-events-none'
        }`}
      >
        {/* Backdrop Overlay */}
        <div
          onClick={closeDrawer}
          className={`absolute inset-0 bg-black/60 backdrop-blur-xs transition-opacity duration-300 ease-out ${
            mobileMenuOpen ? 'opacity-100' : 'opacity-0'
          }`}
          aria-hidden="true"
        />

        {/* Sliding Side Panel (Drawer from right side) */}
        <div
          id="mobile-side-drawer"
          className={`absolute top-0 right-0 bottom-0 w-[280px] max-w-[85vw] bg-white border-l border-[#1B3E09]/[0.06] shadow-2xl flex flex-col justify-between p-6 transform transition-transform duration-300 ease-in-out will-change-transform ${
            mobileMenuOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          {/* Top Section: Drawer Header & Navigation */}
          <div className="space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-[#1B3E09]/[0.06]">
              <div className="flex items-center">
                <BrandLogo size="sm" variant="dark" />
              </div>
              <button
                type="button"
                onClick={closeDrawer}
                className="w-8 h-8 rounded-full text-[#1B3E09]/60 hover:text-[#1B3E09] hover:bg-[#EBF3EC]/50 flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Close menu"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Clean Navigation Links */}
            <nav className="flex flex-col space-y-1">
              <a
                href="#whatsapp-feature-section"
                onClick={closeDrawer}
                className="flex items-center justify-between px-3 py-3 rounded-2xl hover:bg-[#EBF3EC]/40 text-[#1B3E09] transition-all group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-[#EBF3EC]/60 group-hover:bg-[#EBF3EC] text-[#1B3E09] flex items-center justify-center transition-colors">
                    <Smartphone className="w-4 h-4" />
                  </div>
                  <span className="text-sm font-extrabold">How It Works</span>
                </div>
                <ChevronRight className="w-4 h-4 text-[#1B3E09]/30 group-hover:text-[#1B3E09] group-hover:translate-x-0.5 transition-all" />
              </a>

              <a
                href="#pricing"
                onClick={closeDrawer}
                className="flex items-center justify-between px-3 py-3 rounded-2xl hover:bg-[#EBF3EC]/40 text-[#1B3E09] transition-all group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-[#EBF3EC]/60 group-hover:bg-[#EBF3EC] text-[#1B3E09] flex items-center justify-center transition-colors">
                    <Calculator className="w-4 h-4" />
                  </div>
                  <span className="text-sm font-extrabold">Pricing & Plans</span>
                </div>
                <ChevronRight className="w-4 h-4 text-[#1B3E09]/30 group-hover:text-[#1B3E09] group-hover:translate-x-0.5 transition-all" />
              </a>

              <a
                href="#faq"
                onClick={closeDrawer}
                className="flex items-center justify-between px-3 py-3 rounded-2xl hover:bg-[#EBF3EC]/40 text-[#1B3E09] transition-all group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-[#EBF3EC]/60 group-hover:bg-[#EBF3EC] text-[#1B3E09] flex items-center justify-center transition-colors">
                    <HelpCircle className="w-4 h-4" />
                  </div>
                  <span className="text-sm font-extrabold">FAQ</span>
                </div>
                <ChevronRight className="w-4 h-4 text-[#1B3E09]/30 group-hover:text-[#1B3E09] group-hover:translate-x-0.5 transition-all" />
              </a>

              {onOpenPersonalDashboard && (
                <button
                  type="button"
                  onClick={() => {
                    closeDrawer();
                    onOpenPersonalDashboard();
                  }}
                  className="flex items-center justify-between px-3 py-3 rounded-2xl hover:bg-[#EBF3EC]/40 text-[#1B3E09] transition-all group w-full text-left cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-[#EBF3EC]/60 group-hover:bg-[#EBF3EC] text-[#1B3E09] flex items-center justify-center transition-colors">
                      <Key className="w-4 h-4" />
                    </div>
                    <span className="text-sm font-extrabold">Personal Dashboard</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#1B3E09]/30 group-hover:text-[#1B3E09] group-hover:translate-x-0.5 transition-all" />
                </button>
              )}
            </nav>
          </div>

          {/* Bottom Action */}
          <div className="pt-4 border-t border-[#1B3E09]/[0.06]">
            <button
              id="mobile-drawer-cta"
              onClick={() => {
                closeDrawer();
                onOpenFunnel?.();
              }}
              className="w-full py-3.5 px-4 rounded-2xl text-center font-black text-sm text-[#EBF3EC] bg-[#1B3E09] hover:bg-[#2A5C14] hover:text-white active:scale-[0.98] flex items-center justify-center gap-2 shadow-md shadow-[#1B3E09]/15 cursor-pointer transition-all"
            >
              <span>Start Free Trial</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Top Flexible Spacer: Balances vertical height from header */}
      <div className="flex-1 min-h-[60px] sm:min-h-[80px] pointer-events-none" />

      {/* Center Content Section: Headline & CTA Buttons right in the middle of the screen */}
      <div className="w-full px-5 sm:px-8 text-center z-20 max-w-4xl mx-auto my-auto py-2">
        {/* Headline */}
        <h1
          className="text-2xl sm:text-3xl md:text-5xl font-black tracking-tight text-white leading-tight max-w-2xl mx-auto drop-shadow-[0_2px_12px_rgba(0,0,0,0.8)]"
          style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
        >
          Mindful food choices today<br className="hidden sm:inline" /> Lasting change for years
        </h1>

        {/* Dual CTA Buttons Side-by-Side */}
        <div className="mt-4 sm:mt-5 flex flex-row items-center justify-center gap-3 sm:gap-4 flex-wrap">
          <button
            id="opening-calculate-macros-btn"
            type="button"
            onClick={handleScrollToRegistration}
            className="px-5 py-2.5 sm:px-6 sm:py-3 rounded-xl text-xs sm:text-sm font-extrabold tracking-wide text-[#EBF3EC] bg-[#1B3E09]/95 hover:bg-[#2A5C14] hover:text-white border border-[#A8C9B0]/40 backdrop-blur-md shadow-md shadow-black/30 hover:shadow-black/50 transition-all transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer inline-flex items-center justify-center"
            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
          >
            Calculate My Macros
          </button>

          <button
            id="opening-what-youll-get-btn"
            type="button"
            onClick={handleScrollToWhatYoullGet}
            className="px-5 py-2.5 sm:px-6 sm:py-3 rounded-xl text-xs sm:text-sm font-extrabold tracking-wide text-white bg-black/45 hover:bg-black/65 border border-white/30 hover:border-white/60 backdrop-blur-md shadow-md shadow-black/30 hover:shadow-black/50 transition-all transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer inline-flex items-center justify-center"
            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
          >
            What You'll Get
          </button>
        </div>
      </div>

      {/* Bottom Flexible Spacer: Pushes explore chevron to bottom while maintaining perfect center */}
      <div className="flex-1 min-h-[60px] sm:min-h-[80px] flex items-end justify-center z-20 pb-5 sm:pb-7">
        <button
          type="button"
          onClick={onExplore}
          className="group inline-flex flex-col items-center gap-1.5 text-[#D4E8D8] hover:text-white transition-all cursor-pointer"
          aria-label="Swipe down to explore the website"
        >
          <div className="w-8 h-8 rounded-full bg-black/40 backdrop-blur-xs border border-white/25 flex items-center justify-center group-hover:bg-[#1B3E09]/70 group-hover:border-[#A8C9B0] transition-all animate-bounce shadow-md">
            <ChevronDown className="w-4 h-4 text-white group-hover:scale-110 transition-transform" />
          </div>
        </button>
      </div>
    </section>
  );
};

export default OpeningScreen;
