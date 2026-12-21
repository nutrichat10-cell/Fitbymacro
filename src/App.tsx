import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { OpeningScreen } from './components/OpeningScreen';
import { Hero } from './components/Hero';
import { WhatsAppFeatureSection } from './components/WhatsAppFeatureSection';
import { Pricing } from './components/Pricing';
import { FaqSection } from './components/FaqSection';
import { FinalCtaSection } from './components/FinalCtaSection';
import { OnboardingModal } from './components/OnboardingModal';
import { PersonalDashboard } from './components/PersonalDashboard';
import { TokenAccessModal } from './components/TokenAccessModal';
import { StickyMobileCta } from './components/StickyMobileCta';
import { Footer } from './components/Footer';
import { NutritionAcademy } from './components/academy/NutritionAcademy';
import { NutritionAcademySection } from './components/NutritionAcademySection';
import { OnboardingData } from './types';
import { ChevronUp } from 'lucide-react';
import { handleLegacyUrlToken, getStoredToken, setStoredToken, clearStoredToken } from './services/authApi';

export function App() {
  const [funnelOpen, setFunnelOpen] = useState<boolean>(false);
  const [tokenModalOpen, setTokenModalOpen] = useState<boolean>(false);
  const [prefilledData, setPrefilledData] = useState<Partial<OnboardingData> | null>(null);
  const [, setUserPhone] = useState<string | null>(null);
  const [showScrollTop, setShowScrollTop] = useState<boolean>(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 400);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Safely check and migrate legacy ?token= in URL without leaving it in address bar
  const hasLegacyTokenInUrl = typeof window !== 'undefined' && Boolean(new URLSearchParams(window.location.search).get('token'));
  const initialResolvedToken = typeof window !== 'undefined' ? handleLegacyUrlToken() : null;

  // View state: 'landing' | 'login' | 'dashboard' | 'academy'
  // When opening the website (fitbymacro.com) it defaults to 'landing' starting from the top
  const [currentView, setCurrentView] = useState<'landing' | 'login' | 'dashboard' | 'academy'>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const view = params.get('view');
      if (hasLegacyTokenInUrl || view === 'dashboard') return 'dashboard';
      if (view === 'login') return 'login';
      if (view === 'academy' || window.location.hash === '#academy') return 'academy';
      if (view === 'landing') return 'landing';
    }
    return 'landing';
  });

  const [academyInitialTab, setAcademyInitialTab] = useState<'library' | 'tools' | 'ai-understanding'>('library');

  // Stored session token state (memory mirror of localStorage, NOT URL)
  const [dashboardToken, setDashboardToken] = useState<string | null>(() => {
    return initialResolvedToken || (typeof window !== 'undefined' ? getStoredToken() : null);
  });

  // Ensure the website starts from the very beginning on OpeningScreen.tsx by default
  useEffect(() => {
    if (typeof window === 'undefined') return;

    // Disable automatic browser scroll restoration so reload/reopen always starts at the very beginning
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }

    const params = new URLSearchParams(window.location.search);
    const view = params.get('view');

    // Only when NOT explicitly accessing personal dashboard or academy via ?view=login, ?view=dashboard, ?view=academy
    if (!hasLegacyTokenInUrl && view !== 'login' && view !== 'dashboard' && view !== 'academy') {
      const legalPaths = ['/privacy-policy', '/privacy', '/terms-of-service', '/terms', '/security', '/dietary-disclaimer', '/disclaimer'];
      const isLegalPath = legalPaths.includes(window.location.pathname.toLowerCase());
      const isLegalHash = ['#privacy-policy', '#privacy', '#terms', '#terms-of-service', '#security', '#dietary-disclaimer', '#disclaimer'].includes(window.location.hash.toLowerCase());
      const isLegalSearch = window.location.search.toLowerCase().includes('view=privacy') || window.location.search.toLowerCase().includes('view=terms');

      // Clean up any lingering query params (?view=landing) or hash anchors (#macro-calculator)
      if (!isLegalPath && !isLegalHash && !isLegalSearch && (window.location.search || window.location.hash)) {
        window.history.replaceState(null, '', window.location.pathname);
      }

      // Guarantee immediate placement at the very beginning (0, 0)
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
      document.documentElement.scrollTop = 0;
      document.body.scrollTop = 0;

      // Small secondary frame to catch any late layout/font adjustments
      requestAnimationFrame(() => {
        window.scrollTo(0, 0);
        document.documentElement.scrollTop = 0;
        document.body.scrollTop = 0;
      });

      const timer = setTimeout(() => {
        window.scrollTo(0, 0);
      }, 50);

      return () => clearTimeout(timer);
    }
  }, [hasLegacyTokenInUrl]);

  useEffect(() => {
    const handlePopState = () => {
      // Safe cleanup of legacy URL token if any history entry contains it
      handleLegacyUrlToken();
      const params = new URLSearchParams(window.location.search);
      const view = params.get('view');
      const stored = getStoredToken();

      setDashboardToken(stored);
      if (view === 'login') {
        setCurrentView('login');
      } else if (view === 'academy') {
        setCurrentView('academy');
      } else if (view === 'dashboard' || stored) {
        if (view === 'dashboard') {
          setCurrentView('dashboard');
        } else {
          setCurrentView('landing');
        }
      } else {
        setCurrentView('landing');
        if (window.location.hash) {
          const el = document.getElementById(window.location.hash.replace('#', ''));
          if (el) {
            el.scrollIntoView({ behavior: 'smooth' });
          }
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const updateUrlParam = (paramName: string, paramValue: string | null) => {
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      if (paramValue) {
        url.searchParams.set(paramName, paramValue);
      } else {
        url.searchParams.delete(paramName);
      }
      window.history.pushState({}, '', url.toString());
    }
  };

  const handleOpenDashboard = (token?: string) => {
    if (token) {
      setStoredToken(token);
      setDashboardToken(token);
    }
    setCurrentView('dashboard');
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.delete('token');
      url.searchParams.set('view', 'dashboard');
      url.hash = '';
      window.history.pushState({}, '', url.pathname + (url.search ? url.search : ''));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleBackToLanding = () => {
    setDashboardToken(null);
    setCurrentView('landing');
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.delete('token');
      url.searchParams.delete('view');
      url.hash = '';
      window.history.pushState({}, '', url.pathname);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleLoginSuccess = (phone: string, token?: string) => {
    if (token) {
      setStoredToken(token);
      setDashboardToken(token);
    }
    setUserPhone(phone);
    setCurrentView('dashboard');
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.delete('token');
      url.searchParams.set('view', 'dashboard');
      url.hash = '';
      window.history.pushState({}, '', url.pathname + (url.search ? url.search : ''));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleLogout = () => {
    clearStoredToken();
    setUserPhone(null);
    setDashboardToken(null);
    setCurrentView('landing');
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.delete('token');
      url.searchParams.delete('view');
      url.hash = '';
      window.history.pushState({}, '', url.pathname);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleGoBackToLanding = () => {
    setCurrentView('landing');
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.delete('view');
      url.hash = '';
      window.history.pushState({}, '', url.pathname);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleOpenLogin = () => {
    const token = getStoredToken();
    if (token) {
      handleOpenDashboard(token);
      return;
    }
    setCurrentView('login');
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('view', 'login');
      url.hash = '';
      window.history.pushState({}, '', url.pathname + url.search);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleOpenAcademy = (tab: 'library' | 'tools' | 'ai-understanding' = 'library') => {
    setAcademyInitialTab(tab);
    setCurrentView('academy');
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      url.searchParams.set('view', 'academy');
      url.hash = '';
      window.history.pushState({}, '', url.pathname + url.search);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleOpenFunnel = (prefill?: Partial<OnboardingData> | unknown) => {
    // Only set prefilled data if it is a genuine onboarding payload (not a SyntheticEvent or click event)
    if (
      prefill &&
      typeof prefill === 'object' &&
      !('nativeEvent' in prefill) &&
      !('target' in prefill) &&
      !('preventDefault' in prefill) &&
      ('targetDailyCalories' in prefill || 'weightKg' in prefill || 'age' in prefill || 'sex' in prefill || 'subscriptionPlan' in prefill)
    ) {
      setPrefilledData(prefill as Partial<OnboardingData>);
    } else {
      setPrefilledData(null);
    }
    setFunnelOpen(true);
  };

  const handleCloseFunnel = () => {
    setFunnelOpen(false);
  };

  const handleJumpToDemo = () => {
    const demoElement = document.getElementById('interactive-whatsapp-phone-container');
    if (demoElement) {
      demoElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const handleScrollToMain = () => {
    const mainSection = document.getElementById('main-website-content');
    if (mainSection) {
      mainSection.scrollIntoView({ behavior: 'smooth' });
    } else {
      window.scrollTo({ top: window.innerHeight, behavior: 'smooth' });
    }
  };

  // 1. Personal Dashboard view (handles Login screen, OTP screen, and Authenticated dashboard)
  if (currentView === 'dashboard' || currentView === 'login') {
    return (
      <PersonalDashboard
        initialToken={dashboardToken || undefined}
        onBackToLanding={handleBackToLanding}
        initialView={currentView === 'login' ? 'login' : undefined}
      />
    );
  }

  // 2. Nutrition Academy View (Curriculum, Interactive Tools, AI Meal Understanding)
  if (currentView === 'academy') {
    return (
      <NutritionAcademy
        initialTab={academyInitialTab}
        onBackToLanding={handleGoBackToLanding}
        onOpenFunnel={handleOpenFunnel}
      />
    );
  }

  // 3. Main Public Website Landing Page
  return (
    <div className="min-h-screen bg-[#F9FBF9] text-[#1B3E09] flex flex-col selection:bg-[#1B3E09] selection:text-[#EBF3EC]">
      {/* Top Fixed Navigation */}
      <Navbar
        onOpenFunnel={handleOpenFunnel}
        onOpenPersonalDashboard={handleOpenLogin}
      />

      {/* Opening Screen */}
      <OpeningScreen
        onExplore={handleScrollToMain}
        onOpenFunnel={handleOpenFunnel}
        onOpenPersonalDashboard={handleOpenLogin}
        onOpenAcademy={handleOpenAcademy}
      />

      {/* Main Landing Page Content */}
      <main id="main-website-content" className="flex-1">
        {/* Section 1: How It Works / WhatsApp & Telegram Tracking Feature */}
        <WhatsAppFeatureSection onOpenFunnel={handleOpenFunnel} />

        {/* Section 2: Hero Section */}
        <Hero onOpenFunnel={handleOpenFunnel} />

        {/* Section 3: Nutrition Academy Showcase */}
        <NutritionAcademySection
          onOpenAcademy={handleOpenAcademy}
          onOpenFunnel={handleOpenFunnel}
        />

        {/* Section 4: Transparent Pricing */}
        <Pricing onOpenFunnel={handleOpenFunnel} />

        {/* Section 5: FAQ Accordion */}
        <FaqSection onOpenFunnel={handleOpenFunnel} />

        {/* Section 6: Final CTA */}
        <FinalCtaSection onOpenFunnel={handleOpenFunnel} />
      </main>

      {/* Modern Footer */}
      <Footer onOpenFunnel={handleOpenFunnel} onOpenAcademy={handleOpenAcademy} />

      {/* Section I: Interactive Onboarding Funnel Modal */}
      <OnboardingModal
        isOpen={funnelOpen}
        onClose={handleCloseFunnel}
        onJumpToDemo={handleJumpToDemo}
        initialData={prefilledData}
        onOpenDashboardWithToken={(t) => handleOpenDashboard(t)}
      />

      {/* Token Access Modal */}
      <TokenAccessModal
        isOpen={tokenModalOpen}
        onClose={() => setTokenModalOpen(false)}
        onSubmitToken={(t) => handleOpenDashboard(t)}
      />

      {/* Sticky Bottom CTA on Mobile Viewports */}
      <StickyMobileCta onOpenFunnel={handleOpenFunnel} />

      {/* Floating Smooth Back to Top button */}
      {showScrollTop && (
        <button
          type="button"
          onClick={scrollToTop}
          className="fixed bottom-20 sm:bottom-6 right-5 z-40 p-2.5 rounded-full bg-white/95 text-[#1B3E09] border border-[#1B3E09]/[0.08] shadow-[0_4px_20px_rgba(27,62,9,0.06)] hover:bg-[#EBF3EC] transition-all cursor-pointer animate-slide-up-smooth active:scale-90"
          title="Back to top"
          aria-label="Back to top"
        >
          <ChevronUp className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}

export default App;
