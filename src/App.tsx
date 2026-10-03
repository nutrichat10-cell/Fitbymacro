import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { OpeningScreen } from './components/OpeningScreen';
import { Hero } from './components/Hero';
import { BmrCalculatorSection } from './components/BmrCalculatorSection';
import { WhatsAppFeatureSection } from './components/WhatsAppFeatureSection';
import { Pricing } from './components/Pricing';
import { FaqSection } from './components/FaqSection';
import { FinalCtaSection } from './components/FinalCtaSection';
import { OnboardingModal } from './components/OnboardingModal';
import { PersonalDashboard } from './components/PersonalDashboard';
import { TokenAccessModal } from './components/TokenAccessModal';
import { StickyMobileCta } from './components/StickyMobileCta';
import { Footer } from './components/Footer';
import { LoginOTP } from './components/LoginOTP';
import { Dashboard } from './components/Dashboard';
import { OnboardingData } from './types';
import { ChevronUp } from 'lucide-react';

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

  // View state: 'login' | 'landing' | 'dashboard'
  // Defaults to 'login' so the user directly sees the requested "Go back to main website" button on the Access Your Dashboard page
  const [currentView, setCurrentView] = useState<'landing' | 'login' | 'dashboard'>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const view = params.get('view');
      if (view === 'landing') return 'landing';
      if (view === 'dashboard') return 'dashboard';
      if (view === 'login') return 'login';
      if (params.get('token')) return 'dashboard';
    }
    return 'login';
  });

  // Read ?token=... from URL on initial load and handle browser back/forward
  const [dashboardToken, setDashboardToken] = useState<string | null>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      return params.get('token');
    }
    return null;
  });

  useEffect(() => {
    const handlePopState = () => {
      const params = new URLSearchParams(window.location.search);
      const token = params.get('token');
      const view = params.get('view');

      setDashboardToken(token);
      if (token) {
        setCurrentView('dashboard');
      } else if (view === 'login') {
        setCurrentView('login');
      } else if (view === 'dashboard') {
        setCurrentView('dashboard');
      } else {
        setCurrentView('landing');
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

  const handleOpenDashboard = (token: string) => {
    setDashboardToken(token);
    setCurrentView('dashboard');
    updateUrlParam('token', token);
    updateUrlParam('view', null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToLanding = () => {
    setDashboardToken(null);
    setCurrentView('landing');
    updateUrlParam('token', null);
    updateUrlParam('view', 'landing');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLoginSuccess = (phone: string) => {
    setUserPhone(phone);
    setCurrentView('dashboard');
    updateUrlParam('view', 'dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLogout = () => {
    setUserPhone(null);
    setDashboardToken(null);
    setCurrentView('landing');
    updateUrlParam('token', null);
    updateUrlParam('view', 'landing');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleGoBackToLanding = () => {
    setCurrentView('landing');
    updateUrlParam('view', 'landing');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenLogin = () => {
    setCurrentView('login');
    updateUrlParam('view', 'login');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenFunnel = (prefill?: Partial<OnboardingData> | unknown) => {
    if (
      prefill &&
      typeof prefill === 'object' &&
      !('nativeEvent' in prefill) &&
      !('target' in prefill)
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

  // 1. If currently in Dashboard view:
  if (currentView === 'dashboard') {
    return (
      <Dashboard
        token={dashboardToken || undefined}
        onLogout={handleLogout}
        onBackToLanding={handleBackToLanding}
      />
    );
  }

  // 2. If currently in Login / Access Your Dashboard view:
  if (currentView === 'login') {
    return (
      <LoginOTP
        onLoginSuccess={handleLoginSuccess}
        onGoBack={handleGoBackToLanding}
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
      />

      {/* Main Landing Page Content */}
      <main id="main-website-content" className="flex-1">
        {/* Section 1: Hero Section */}
        <Hero onOpenFunnel={handleOpenFunnel} />

        {/* Section 2: Personalized BMR & Calorie Calculator */}
        <BmrCalculatorSection onOpenFunnel={handleOpenFunnel} />

        {/* Section 3: WhatsApp Nutrition Tracking Feature */}
        <WhatsAppFeatureSection onOpenFunnel={handleOpenFunnel} />

        {/* Section 4: Transparent Pricing */}
        <Pricing onOpenFunnel={handleOpenFunnel} />

        {/* Section 5: FAQ Accordion */}
        <FaqSection onOpenFunnel={handleOpenFunnel} />

        {/* Section 6: Final CTA */}
        <FinalCtaSection onOpenFunnel={handleOpenFunnel} />
      </main>

      {/* Modern Footer */}
      <Footer onOpenFunnel={handleOpenFunnel} />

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
