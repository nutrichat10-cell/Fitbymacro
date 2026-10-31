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
  BookOpen,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';

interface OpeningScreenProps {
  onExplore: () => void;
  onOpenFunnel?: () => void;
  onOpenPersonalDashboard?: () => void;
  onOpenAcademy?: (tab?: 'library' | 'tools' | 'ai-understanding') => void;
}

export const OpeningScreen: React.FC<OpeningScreenProps> = ({
  onExplore,
  onOpenFunnel,
  onOpenPersonalDashboard,
  onOpenAcademy,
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
      className="relative w-full min-h-screen min-h-[100dvh] bg-[#F9FBF9] text-[#1B3E09] flex flex-col justify-between overflow-hidden select-none"
    >
      {/* Background Image: Light Organic Mediterranean Sunlight & Shadow Background */}
      <img
        src="/assets/aistudio/image_e2d5d694.png"
        alt="FitByMacro natural organic sunlight background"
        loading="eager"
        className="absolute inset-0 w-full h-full object-cover object-[center_35%] select-none pointer-events-none transition-transform duration-100 ease-out will-change-transform z-0"
        style={{
          transform: `translateY(${Math.min(scrollY * 0.15, 60)}px) scale(1.02)`,
        }}
      />

      {/* Subtle Warm Overlay for Text Legibility & Visual Cohesion */}
      <div
        className="absolute inset-0 pointer-events-none z-10"
        style={{
          background:
            'linear-gradient(to bottom, rgba(250, 248, 245, 0.40) 0%, rgba(250, 248, 245, 0.10) 30%, rgba(250, 248, 245, 0.25) 70%, rgba(249, 251, 249, 0.95) 100%)',
        }}
      />
      {/* Secondary zero-opacity layer maintaining exact DOM selector compatibility */}
      <div className="absolute inset-0 pointer-events-none z-10 opacity-0" aria-hidden="true" />

      {/* Permanent, Unified Top Bar: Identical styling throughout all stages across the site without sudden changes */}
      <header
        id="opening-screen-header"
        className="fixed top-0 left-0 right-0 z-40 bg-[#FAF8F5]/95 backdrop-blur-md shadow-xs border-b border-[#1B3E09]/[0.08] py-2 sm:py-2.5 px-3 sm:px-8 lg:px-12 flex items-center justify-between select-none"
      >
        {/* Brand Logo: Clean, constant placement and sizing */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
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
          {onOpenAcademy && (
            <button
              id="nav-academy-link"
              type="button"
              onClick={() => onOpenAcademy('library')}
              className="hover:text-[#1B3E09] transition-colors px-3 py-1.5 rounded-lg hover:bg-[#EBF3EC] inline-flex items-center gap-1.5 cursor-pointer font-bold text-sm text-[#1B3E09]/85"
              title="Nutrition Academy"
            >
              <BookOpen className="w-3.5 h-3.5 text-[#1B3E09]" />
              <span>Academy</span>
            </button>
          )}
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
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          <button
            id="nav-try-free-btn"
            type="button"
            onClick={() => onOpenFunnel?.()}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 sm:px-4 sm:py-2 rounded-xl text-xs sm:text-sm font-extrabold tracking-wide text-[#EBF3EC] bg-[#1B3E09] hover:bg-[#2A5C14] hover:text-white active:scale-[0.98] transition-all shadow-md shadow-[#1B3E09]/20 cursor-pointer shrink-0 min-h-[38px] sm:min-h-[42px] whitespace-nowrap"
          >
            <span style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>Start Free Trial</span>
            <ArrowRight className="w-3.5 h-3.5 shrink-0" />
          </button>

          {/* Mobile Menu Button - opens sliding side drawer */}
          <button
            id="mobile-menu-toggle"
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="md:hidden w-10 h-10 min-w-[40px] min-h-[40px] rounded-xl text-[#1B3E09] hover:bg-[#EBF3EC] border border-[#1B3E09]/[0.08] flex items-center justify-center shrink-0 cursor-pointer transition-colors"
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

              {onOpenAcademy && (
                <button
                  type="button"
                  onClick={() => {
                    closeDrawer();
                    onOpenAcademy('library');
                  }}
                  className="flex items-center justify-between px-3 py-3 rounded-2xl hover:bg-[#EBF3EC]/40 text-[#1B3E09] transition-all group w-full text-left cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-[#EBF3EC]/60 group-hover:bg-[#EBF3EC] text-[#1B3E09] flex items-center justify-center transition-colors">
                      <BookOpen className="w-4 h-4" />
                    </div>
                    <span className="text-sm font-extrabold">Nutrition Academy</span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-[#1B3E09]/30 group-hover:text-[#1B3E09] group-hover:translate-x-0.5 transition-all" />
                </button>
              )}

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

      {/* Top Flexible Spacer: Compact spacing pushing content higher up */}
      <div className="flex-initial min-h-[12px] sm:min-h-[24px] pointer-events-none" />

      {/* Center Content Section: New Logo Banner Artwork + Headline & CTA Buttons */}
      <div className="w-full px-5 sm:px-8 text-center z-20 max-w-4xl mx-auto my-auto py-1 sm:py-2 flex flex-col items-center">
        {/* New Brand Logo Banner Artwork: Glides gently upwards away from text, ensuring it never covers the headline */}
        <div
          className="mx-auto -mt-2 sm:-mt-6 mb-3 sm:mb-4 flex items-center justify-center transition-transform duration-75 ease-out will-change-transform pointer-events-none select-none"
          style={{
            width: 'min(340px, 88vw)',
            height: 'clamp(115px, 20vh, 160px)',
            transform: `translateY(-${Math.min(scrollY * 0.22, 60)}px) scale(${Math.max(0.92, 1 - scrollY * 0.0003)})`,
            opacity: Math.max(0, 1 - scrollY / 300),
          }}
        >
          <img
            src="/assets/aistudio/image_126d9b35.png"
            alt="Fit by Macro"
            className="w-full h-full object-contain drop-shadow-[0_8px_30px_rgba(27,62,9,0.08)] select-none pointer-events-none"
            loading="eager"
          />
        </div>

        {/* Headline */}
        <h1
          className="relative z-10 text-2xl sm:text-3xl md:text-5xl font-black tracking-tight text-[#1B3E09] leading-tight max-w-2xl mx-auto"
          style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
        >
          Mindful food choices today<br className="hidden sm:inline" /> Lasting change for years
        </h1>

        {/* Subtitle */}
        <p
          className="mt-2.5 sm:mt-3 text-sm sm:text-base md:text-lg font-semibold text-[#1B3E09]/80 max-w-xl mx-auto leading-relaxed transition-all duration-100 ease-out will-change-transform"
          style={{
            transform: `translateY(-${Math.min(scrollY * 0.14, 30)}px)`,
            opacity: Math.max(0.7, 1 - scrollY * 0.001),
          }}
        >
          Effortless nutrition and macro tracking through WhatsApp & Telegram. Just snap a photo, speak, or type.
        </p>

        {/* Dual CTA Buttons Side-by-Side: Responsive layout with prominent primary action */}
        <div className="mt-4 sm:mt-5 flex flex-col sm:flex-row items-center justify-center gap-2.5 sm:gap-4 w-full max-w-md mx-auto">
          <button
            id="opening-calculate-macros-btn"
            type="button"
            onClick={handleScrollToRegistration}
            className="w-full sm:w-auto min-h-[44px] px-6 py-2.5 sm:px-7 sm:py-3 rounded-xl text-xs sm:text-sm font-extrabold tracking-wide text-[#EBF3EC] bg-[#1B3E09] hover:bg-[#2A5C14] hover:text-white border border-[#1B3E09]/20 shadow-md shadow-[#1B3E09]/20 hover:shadow-lg transition-all transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer inline-flex items-center justify-center text-center"
            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
          >
            Calculate My Macros
          </button>

          <button
            id="opening-what-youll-get-btn"
            type="button"
            onClick={handleScrollToWhatYoullGet}
            className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 sm:px-6 sm:py-3 rounded-xl text-xs sm:text-sm font-extrabold tracking-wide text-[#1B3E09] bg-white/90 hover:bg-[#EBF3EC] border border-[#1B3E09]/20 shadow-xs hover:shadow-md transition-all transform hover:scale-[1.02] active:scale-[0.98] cursor-pointer inline-flex items-center justify-center text-center"
            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
          >
            What You'll Get
          </button>
        </div>
      </div>

      {/* Bottom Spacer: Compact empty space with clean explore chevron */}
      <div className="flex-initial pt-1 pb-3 sm:pb-4 flex items-end justify-center z-20">
        <button
          type="button"
          onClick={onExplore}
          className="group inline-flex flex-col items-center gap-1 text-[#1B3E09]/70 hover:text-[#1B3E09] transition-all cursor-pointer"
          aria-label="Swipe down to explore the website"
        >
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/90 backdrop-blur-xs border border-[#1B3E09]/15 flex items-center justify-center group-hover:bg-[#1B3E09] group-hover:text-white transition-all animate-bounce shadow-xs">
            <ChevronDown className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#1B3E09] group-hover:text-white group-hover:scale-110 transition-transform" />
          </div>
        </button>
      </div>
    </section>
  );
};

export default OpeningScreen;
