import React, { useState, useEffect } from 'react';
import {
  ArrowRight,
  Menu,
  X,
  Key,
  Smartphone,
  Calculator,
  HelpCircle,
  ChevronRight,
  ListOrdered
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';

interface NavbarProps {
  onOpenFunnel: () => void;
  onOpenPersonalDashboard?: () => void;
  onOpenDashboardAccess?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenFunnel,
  onOpenPersonalDashboard,
  onOpenDashboardAccess,
}) => {
  const handleDashboardAccess = onOpenDashboardAccess || onOpenPersonalDashboard;
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      // Show navbar only after user scrolls down past opening screen
      setScrolled(window.scrollY > 80);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Prevent background scroll when side drawer is open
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

  return (
    <>
      <header
        id="main-navbar"
        className={`fixed top-0 left-0 right-0 z-40 transform transition-all duration-500 ease-out bg-[#F9FBF9]/95 backdrop-blur-md shadow-xs border-b border-[#1B3E09]/[0.06] py-1.5 sm:py-3 ${
          scrolled
            ? 'translate-y-0 opacity-100 pointer-events-auto'
            : '-translate-y-full opacity-0 pointer-events-none'
        }`}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 flex items-center justify-between">
          {/* Logo: Fitbymacro */}
          <a href="#" className="flex items-center gap-1.5 sm:gap-2.5 group shrink-0" id="nav-brand-logo">
            <BrandLogo size="sm" />
            <span className="font-black text-base sm:text-xl tracking-tight text-[#1B3E09] group-hover:text-[#2E5C1B] transition-colors">
              Fitbymacro
            </span>
          </a>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-2 lg:gap-4 text-sm font-bold text-[#1B3E09]/80">
            <a
              href="#interactive-whatsapp-phone-container"
              className="hover:text-[#1B3E09] transition-colors px-3 py-1.5 rounded-lg hover:bg-[#EBF3EC]"
            >
              How It Works
            </a>
            <a
              href="#macro-calculator"
              className="hover:text-[#1B3E09] transition-colors px-3 py-1.5 rounded-lg hover:bg-[#EBF3EC]"
            >
              Macro Calculator
            </a>
            <a
              href="#faq"
              className="hover:text-[#1B3E09] transition-colors px-3 py-1.5 rounded-lg hover:bg-[#EBF3EC]"
            >
              FAQ
            </a>
            {handleDashboardAccess && (
              <button
                id="nav-personal-dashboard-link"
                type="button"
                onClick={handleDashboardAccess}
                className="hover:text-[#1B3E09] transition-colors px-3 py-1.5 rounded-lg hover:bg-[#EBF3EC] inline-flex items-center gap-1.5 cursor-pointer font-bold text-sm text-[#1B3E09]/85"
                title="Personal Dashboard"
              >
                <Key className="w-3.5 h-3.5 text-[#1B3E09]" />
                <span>Personal Dashboard</span>
              </button>
            )}
          </nav>

          {/* Right Action: [ Calculate My Macros CTA ] & [ Side Menu Toggle ] */}
          <div className="flex items-center gap-1.5 sm:gap-3">
            <button
              id="nav-try-free-btn"
              type="button"
              onClick={() => onOpenFunnel?.()}
              className="inline-flex items-center gap-1 sm:gap-2 px-2.5 py-1.5 sm:px-4 sm:py-2 rounded-lg sm:rounded-xl text-[10px] sm:text-xs md:text-sm font-extrabold tracking-wide text-[#EBF3EC] bg-[#1B3E09] hover:bg-[#2A5C14] hover:text-white active:scale-[0.98] transition-all shadow-md shadow-[#1B3E09]/20 cursor-pointer shrink-0"
            >
              <span>Calculate My Macros</span>
              <ArrowRight className="w-3 h-3 sm:w-4 sm:h-4" />
            </button>

            {/* Mobile Menu Button - opens sliding side drawer */}
            <button
              id="mobile-menu-toggle"
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden p-1.5 sm:p-2 rounded-lg text-[#1B3E09] hover:bg-[#EBF3EC] focus:outline-none border border-[#1B3E09]/[0.08] flex items-center justify-center shrink-0 cursor-pointer transition-colors"
              aria-label="Open side navigation drawer"
            >
              <Menu className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* OFF-CANVAS SIDE DRAWER (Sliding side list / Table of Contents) */}
      <div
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
              <div className="flex items-center gap-2">
                <BrandLogo size="xs" showGlow={false} />
                <span className="font-black text-sm tracking-tight text-[#1B3E09]">
                  Fitbymacro
                </span>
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
                href="#interactive-whatsapp-phone-container"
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
                href="#macro-calculator"
                onClick={closeDrawer}
                className="flex items-center justify-between px-3 py-3 rounded-2xl hover:bg-[#EBF3EC]/40 text-[#1B3E09] transition-all group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-[#EBF3EC]/60 group-hover:bg-[#EBF3EC] text-[#1B3E09] flex items-center justify-center transition-colors">
                    <Calculator className="w-4 h-4" />
                  </div>
                  <span className="text-sm font-extrabold">Macro Calculator</span>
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

              {handleDashboardAccess && (
                <button
                  type="button"
                  onClick={() => {
                    closeDrawer();
                    handleDashboardAccess();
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

          {/* Bottom Clean Action */}
          <div className="pt-4 border-t border-[#1B3E09]/[0.06]">
            <button
              id="mobile-drawer-cta"
              onClick={() => {
                closeDrawer();
                onOpenFunnel();
              }}
              className="w-full py-3.5 px-4 rounded-2xl text-center font-black text-sm text-[#EBF3EC] bg-[#1B3E09] hover:bg-[#2A5C14] hover:text-white active:scale-[0.98] flex items-center justify-center gap-2 shadow-md shadow-[#1B3E09]/15 cursor-pointer transition-all"
            >
              <span>Calculate My Macros</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </>
  );
};
