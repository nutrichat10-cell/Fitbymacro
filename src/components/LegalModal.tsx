import React, { useState, useEffect, useRef } from 'react';
import { X, Shield, FileText, Lock, AlertCircle, Mail, MessageSquare, CheckCircle2, ChevronLeft, ChevronRight } from 'lucide-react';

export type LegalTab = 'privacy' | 'terms' | 'security' | 'disclaimer';

interface LegalModalProps {
  isOpen: boolean;
  initialTab?: LegalTab;
  onTabChange?: (tab: LegalTab) => void;
  onClose: () => void;
}

export const LegalModal: React.FC<LegalModalProps> = ({
  isOpen,
  initialTab = 'privacy',
  onTabChange,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<LegalTab>(initialTab);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const tabs: { id: LegalTab; label: string; shortLabel: string; icon: React.ReactNode }[] = [
    { id: 'privacy', label: 'Privacy Policy', shortLabel: 'Privacy', icon: <Shield className="w-3.5 h-3.5" /> },
    { id: 'terms', label: 'Terms of Service', shortLabel: 'Terms', icon: <FileText className="w-3.5 h-3.5" /> },
    { id: 'security', label: 'Security', shortLabel: 'Security', icon: <Lock className="w-3.5 h-3.5" /> },
    { id: 'disclaimer', label: 'Dietary Disclaimer', shortLabel: 'Disclaimer', icon: <AlertCircle className="w-3.5 h-3.5" /> },
  ];

  const currentIndex = tabs.findIndex((t) => t.id === activeTab);
  const prevTab = currentIndex > 0 ? tabs[currentIndex - 1] : null;
  const nextTab = currentIndex < tabs.length - 1 ? tabs[currentIndex + 1] : null;

  const handleTabChange = (newTab: LegalTab) => {
    setActiveTab(newTab);
    onTabChange?.(newTab);
    contentRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleKeyDownTabList = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      const nextIndex = (currentIndex + 1) % tabs.length;
      handleTabChange(tabs[nextIndex].id);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      const prevIndex = (currentIndex - 1 + tabs.length) % tabs.length;
      handleTabChange(tabs[prevIndex].id);
    } else if (e.key === 'Home') {
      e.preventDefault();
      handleTabChange(tabs[0].id);
    } else if (e.key === 'End') {
      e.preventDefault();
      handleTabChange(tabs[tabs.length - 1].id);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto bg-black/60 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="legal-modal-title"
    >
      <div
        className="relative w-full max-w-3xl max-h-[92vh] flex flex-col bg-white rounded-3xl border border-[#1B3E09]/10 shadow-[0_25px_60px_rgba(27,62,9,0.2)] overflow-hidden text-[#1B3E09] animate-scale-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex flex-col border-b border-[#1B3E09]/10 bg-[#F9FBF9]">
          <div className="flex items-center justify-between px-6 pt-5 pb-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-[#EBF3EC] text-[#1B3E09] flex items-center justify-center border border-[#1B3E09]/10">
                {activeTab === 'privacy' && <Shield className="w-5 h-5 text-[#1B3E09]" />}
                {activeTab === 'terms' && <FileText className="w-5 h-5 text-[#1B3E09]" />}
                {activeTab === 'security' && <Lock className="w-5 h-5 text-[#1B3E09]" />}
                {activeTab === 'disclaimer' && <AlertCircle className="w-5 h-5 text-[#1B3E09]" />}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 id="legal-modal-title" className="text-lg sm:text-xl font-black text-[#1B3E09] tracking-tight">
                    {activeTab === 'privacy' && 'Privacy Policy'}
                    {activeTab === 'terms' && 'Terms of Service'}
                    {activeTab === 'security' && 'Security'}
                    {activeTab === 'disclaimer' && 'Dietary Disclaimer'}
                  </h2>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#EBF3EC] text-[#1B3E09] border border-[#1B3E09]/10">
                    Fitbymacro
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#1B3E09]/10 text-[#1B3E09] border border-[#1B3E09]/15">
                    Page {currentIndex + 1} of {tabs.length}
                  </span>
                </div>
                <p className="text-xs text-[#1B3E09]/60 font-medium mt-0.5">
                  {activeTab === 'privacy' && 'Effective Date: October 2025 · Last Updated: October 2025'}
                  {activeTab === 'terms' && 'Effective Date: October 2025 · Last Updated: October 2025'}
                  {activeTab === 'security' && 'How we protect your data at Fitbymacro'}
                  {activeTab === 'disclaimer' && 'Important information about the nature of Fitbymacro’s guidance'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl text-[#1B3E09]/60 hover:text-[#1B3E09] hover:bg-[#EBF3EC] transition-all cursor-pointer"
              aria-label="Close"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Tab Navigation - Fully Responsive Grid on Mobile & Accessible Tablist */}
          <div
            role="tablist"
            aria-label="Legal document pages"
            onKeyDown={handleKeyDownTabList}
            className="p-2 sm:px-6 sm:py-2.5 border-t border-[#1B3E09]/[0.06] bg-[#F4F7F4]/60"
          >
            <div className="grid grid-cols-2 sm:flex sm:items-center sm:gap-2 gap-1.5">
              {tabs.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    id={`tab-${tab.id}`}
                    role="tab"
                    aria-selected={isActive}
                    aria-controls={`panel-${tab.id}`}
                    tabIndex={isActive ? 0 : -1}
                    type="button"
                    onClick={() => handleTabChange(tab.id)}
                    className={`flex items-center justify-center sm:justify-start gap-1.5 px-3 py-2 sm:py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B3E09] focus-visible:ring-offset-2 ${
                      isActive
                        ? 'bg-[#1B3E09] text-[#EBF3EC] shadow-sm'
                        : 'bg-white/80 sm:bg-transparent text-[#1B3E09]/75 hover:text-[#1B3E09] hover:bg-white border border-[#1B3E09]/[0.08] sm:border-transparent'
                    }`}
                  >
                    <span className="shrink-0">{tab.icon}</span>
                    <span className="hidden xs:inline sm:inline truncate">{tab.label}</span>
                    <span className="inline xs:hidden sm:hidden truncate">{tab.shortLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Scrollable Document Content */}
        <div
          ref={contentRef}
          role="tabpanel"
          id={`panel-${activeTab}`}
          aria-labelledby={`tab-${activeTab}`}
          tabIndex={0}
          className="overflow-y-auto px-4 sm:px-8 py-6 space-y-6 text-xs sm:text-sm text-[#1B3E09]/80 leading-relaxed font-normal focus:outline-none"
        >
          {/* TAB 1: PRIVACY POLICY */}
          {activeTab === 'privacy' && (
            <div className="space-y-6">
              <div className="p-4 rounded-2xl bg-[#EBF3EC]/60 border border-[#1B3E09]/[0.08] space-y-2">
                <p className="font-medium text-[#1B3E09]">
                  Fitbymacro Inc. (&ldquo;Fitbymacro,&rdquo; &ldquo;we,&rdquo; &ldquo;us,&rdquo; or &ldquo;our&rdquo;) operates an AI-powered nutrition coaching service available through WhatsApp. This Privacy Policy explains how we collect, use, store, and protect your information when you use our service.
                </p>
                <p className="font-semibold text-[#1B3E09]">
                  By using Fitbymacro, you agree to this Privacy Policy. If you do not agree, please do not use the service.
                </p>
              </div>

              {/* 1 */}
              <div className="space-y-2">
                <h3 className="text-sm sm:text-base font-black text-[#1B3E09] flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-[#EBF3EC] text-[#1B3E09] flex items-center justify-center text-xs font-bold">1</span>
                  Information We Collect
                </h3>
                <p className="font-medium">We collect the following categories of information:</p>
                <ul className="space-y-2 pl-2 list-none">
                  <li className="flex items-start gap-2.5">
                    <span className="text-[#1B3E09] font-bold mt-0.5">•</span>
                    <span>
                      <strong className="text-[#1B3E09] font-bold">Account & Contact Information:</strong> Your WhatsApp phone number, name (if provided), and any profile information you share during onboarding.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-[#1B3E09] font-bold mt-0.5">•</span>
                    <span>
                      <strong className="text-[#1B3E09] font-bold">Nutrition & Health Data:</strong> Meal photos, voice notes, text descriptions of food, calorie and macro logs, weight, height, age, sex, activity level, goals (fat loss, muscle gain, etc.), and progress history.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-[#1B3E09] font-bold mt-0.5">•</span>
                    <span>
                      <strong className="text-[#1B3E09] font-bold">Usage Data:</strong> Interaction timestamps, feature usage, and technical logs necessary to operate and improve the service.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-[#1B3E09] font-bold mt-0.5">•</span>
                    <span>
                      <strong className="text-[#1B3E09] font-bold">Payment Information:</strong> Handled by our third-party payment processors. We do not store full credit card numbers.
                    </span>
                  </li>
                </ul>
              </div>

              {/* 2 */}
              <div className="space-y-2">
                <h3 className="text-sm sm:text-base font-black text-[#1B3E09] flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-[#EBF3EC] text-[#1B3E09] flex items-center justify-center text-xs font-bold">2</span>
                  How We Use Your Information
                </h3>
                <p className="font-medium">We use your information solely to:</p>
                <ul className="space-y-1.5 pl-2 list-none">
                  <li className="flex items-start gap-2.5">
                    <span className="text-[#1B3E09] font-bold mt-0.5">•</span>
                    <span>Provide personalized calorie and macro tracking and coaching</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-[#1B3E09] font-bold mt-0.5">•</span>
                    <span>Calculate BMR and daily targets using the Mifflin-St Jeor equation and BMI guidelines</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-[#1B3E09] font-bold mt-0.5">•</span>
                    <span>Send daily summaries, progress insights, and coaching messages</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-[#1B3E09] font-bold mt-0.5">•</span>
                    <span>Improve our AI models and service quality (in aggregated or anonymized form where possible)</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-[#1B3E09] font-bold mt-0.5">•</span>
                    <span>Process payments and manage subscriptions</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-[#1B3E09] font-bold mt-0.5">•</span>
                    <span>Respond to support requests and prevent fraud or abuse</span>
                  </li>
                </ul>
                <p className="pt-1.5 font-semibold text-[#1B3E09]">
                  We never sell your personal data. We do not use your nutrition or health data for third-party advertising.
                </p>
              </div>

              {/* 3 */}
              <div className="space-y-2">
                <h3 className="text-sm sm:text-base font-black text-[#1B3E09] flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-[#EBF3EC] text-[#1B3E09] flex items-center justify-center text-xs font-bold">3</span>
                  How We Share Information
                </h3>
                <p className="font-medium">We share information only in these limited cases:</p>
                <ul className="space-y-2 pl-2 list-none">
                  <li className="flex items-start gap-2.5">
                    <span className="text-[#1B3E09] font-bold mt-0.5">•</span>
                    <span>
                      <strong className="text-[#1B3E09] font-bold">Service Providers:</strong> Trusted partners that help us operate the service (e.g., WhatsApp Business API, cloud hosting, payment processors, AI processing). These providers are contractually bound to protect your data.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-[#1B3E09] font-bold mt-0.5">•</span>
                    <span>
                      <strong className="text-[#1B3E09] font-bold">Legal Requirements:</strong> When required by law, court order, or to protect the rights, safety, or property of Fitbymacro, our users, or the public.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-[#1B3E09] font-bold mt-0.5">•</span>
                    <span>
                      <strong className="text-[#1B3E09] font-bold">Business Transfers:</strong> In the event of a merger, acquisition, or sale of assets, your information may be transferred as part of that transaction.
                    </span>
                  </li>
                </ul>
              </div>

              {/* 4 */}
              <div className="space-y-2">
                <h3 className="text-sm sm:text-base font-black text-[#1B3E09] flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-[#EBF3EC] text-[#1B3E09] flex items-center justify-center text-xs font-bold">4</span>
                  Data Storage & Retention
                </h3>
                <p>
                  Your conversation history and nutrition logs are stored securely on our servers to provide continuous coaching and progress tracking. Meal photos are processed for analysis and are not retained longer than necessary for service functionality and quality improvement.
                </p>
                <p>
                  You may request deletion of your data at any time by contacting us. Upon account deletion or cancellation, we will delete or anonymize your personal data within a reasonable period, except where we are required to retain it for legal or legitimate business purposes.
                </p>
              </div>

              {/* 5 */}
              <div className="space-y-2">
                <h3 className="text-sm sm:text-base font-black text-[#1B3E09] flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-[#EBF3EC] text-[#1B3E09] flex items-center justify-center text-xs font-bold">5</span>
                  Data Security
                </h3>
                <p>
                  We implement industry-standard security measures, including encryption in transit (TLS) and at rest, access controls, and regular security reviews. See our Security tab for more details. No system is 100% secure; you are responsible for protecting access to your WhatsApp account.
                </p>
              </div>

              {/* 6 */}
              <div className="space-y-2">
                <h3 className="text-sm sm:text-base font-black text-[#1B3E09] flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-[#EBF3EC] text-[#1B3E09] flex items-center justify-center text-xs font-bold">6</span>
                  International Data Transfers
                </h3>
                <p>
                  Your data may be processed in countries other than your own. We ensure appropriate safeguards are in place consistent with applicable data protection laws.
                </p>
              </div>

              {/* 7 */}
              <div className="space-y-2">
                <h3 className="text-sm sm:text-base font-black text-[#1B3E09] flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-[#EBF3EC] text-[#1B3E09] flex items-center justify-center text-xs font-bold">7</span>
                  Your Rights
                </h3>
                <p className="font-medium">Depending on your location, you may have the right to:</p>
                <ul className="space-y-1.5 pl-2 list-none">
                  <li className="flex items-start gap-2.5">
                    <span className="text-[#1B3E09] font-bold mt-0.5">•</span>
                    <span>Access the personal data we hold about you</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-[#1B3E09] font-bold mt-0.5">•</span>
                    <span>Request correction or deletion of your data</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-[#1B3E09] font-bold mt-0.5">•</span>
                    <span>Object to or restrict certain processing</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-[#1B3E09] font-bold mt-0.5">•</span>
                    <span>Withdraw consent where processing is based on consent</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-[#1B3E09] font-bold mt-0.5">•</span>
                    <span>Request data portability</span>
                  </li>
                </ul>
                <p className="pt-1 font-medium">
                  To exercise these rights, contact us via WhatsApp or email at the address below.
                </p>
              </div>

              {/* 8 */}
              <div className="space-y-2">
                <h3 className="text-sm sm:text-base font-black text-[#1B3E09] flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-[#EBF3EC] text-[#1B3E09] flex items-center justify-center text-xs font-bold">8</span>
                  Children&rsquo;s Privacy
                </h3>
                <p>
                  Fitbymacro is not intended for individuals under 16 years of age. We do not knowingly collect personal information from children under 16. If we become aware that we have collected such information, we will take steps to delete it.
                </p>
              </div>

              {/* 9 */}
              <div className="space-y-2">
                <h3 className="text-sm sm:text-base font-black text-[#1B3E09] flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-[#EBF3EC] text-[#1B3E09] flex items-center justify-center text-xs font-bold">9</span>
                  Changes to This Policy
                </h3>
                <p>
                  We may update this Privacy Policy from time to time. We will notify you of material changes by posting the updated policy on our website or by message in WhatsApp. Continued use of the service after changes constitutes acceptance of the updated policy.
                </p>
              </div>

              {/* 10 */}
              <div className="p-4 rounded-2xl bg-[#EBF3EC]/80 border border-[#1B3E09]/10 space-y-3">
                <h3 className="text-sm sm:text-base font-black text-[#1B3E09] flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-white text-[#1B3E09] flex items-center justify-center text-xs font-bold">10</span>
                  Contact Us
                </h3>
                <p>
                  If you have questions about this Privacy Policy or our data practices, please contact us:
                </p>
                <div className="space-y-1 font-semibold text-[#1B3E09]">
                  <p>Fitbymacro Inc.</p>
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-[#1B3E09]" />
                    <a href="mailto:privacy@fitbymacro.com" className="underline hover:text-[#2A5C14] transition-colors">
                      privacy@fitbymacro.com
                    </a>
                  </div>
                  <div className="flex items-center gap-2 pt-1 text-xs">
                    <MessageSquare className="w-4 h-4 text-[#1B3E09]" />
                    <span>Or message us directly on WhatsApp</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: TERMS OF SERVICE */}
          {activeTab === 'terms' && (
            <div className="space-y-6">
              <div className="p-4 rounded-2xl bg-[#EBF3EC]/60 border border-[#1B3E09]/[0.08] space-y-2">
                <p className="font-medium text-[#1B3E09]">
                  Welcome to Fitbymacro. These Terms of Service (&ldquo;Terms&rdquo;) govern your access to and use of the Fitbymacro nutrition coaching service available via WhatsApp (the &ldquo;Service&rdquo;), operated by Fitbymacro Inc. (&ldquo;Fitbymacro,&rdquo; &ldquo;we,&rdquo; &ldquo;us,&rdquo; or &ldquo;our&rdquo;).
                </p>
                <p className="font-semibold text-[#1B3E09]">
                  By starting a conversation with Fitbymacro, signing up for a free trial, or continuing to use the Service, you agree to these Terms and our Privacy Policy. If you do not agree, do not use the Service.
                </p>
              </div>

              {/* 1 */}
              <div className="space-y-2">
                <h3 className="text-sm sm:text-base font-black text-[#1B3E09] flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-[#EBF3EC] text-[#1B3E09] flex items-center justify-center text-xs font-bold">1</span>
                  The Service
                </h3>
                <p>
                  Fitbymacro provides AI-powered nutrition tracking and coaching through WhatsApp. You can log meals by sending photos, voice notes, or text. The Service estimates calories, protein, carbohydrates, and fats, maintains a daily budget based on your goals, and provides coaching insights.
                </p>
                <p className="font-semibold text-[#1B3E09]">
                  The Service is designed for general wellness and informational purposes. It is not a medical device, and it does not provide medical, clinical, or professional dietary advice.
                </p>
              </div>

              {/* 2 */}
              <div className="space-y-2">
                <h3 className="text-sm sm:text-base font-black text-[#1B3E09] flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-[#EBF3EC] text-[#1B3E09] flex items-center justify-center text-xs font-bold">2</span>
                  Eligibility
                </h3>
                <p>
                  You must be at least 16 years old to use the Service. By using Fitbymacro, you represent that you meet this age requirement and have the legal capacity to enter into these Terms.
                </p>
              </div>

              {/* 3 */}
              <div className="space-y-2">
                <h3 className="text-sm sm:text-base font-black text-[#1B3E09] flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-[#EBF3EC] text-[#1B3E09] flex items-center justify-center text-xs font-bold">3</span>
                  Free Trial and Subscription
                </h3>
                <ul className="space-y-2 pl-2 list-none">
                  <li className="flex items-start gap-2.5">
                    <span className="text-[#1B3E09] font-bold mt-0.5">•</span>
                    <span>We offer a 5-day free trial with no credit card required upfront.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-[#1B3E09] font-bold mt-0.5">•</span>
                    <span>After the trial, the Service continues at $5 per month unless you cancel.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-[#1B3E09] font-bold mt-0.5">•</span>
                    <span>You may cancel at any time in one click. Cancellation takes effect at the end of the current billing period.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-[#1B3E09] font-bold mt-0.5">•</span>
                    <span>Payments are processed by third-party providers. Refunds are handled according to the payment platform’s policies and applicable law.</span>
                  </li>
                </ul>
              </div>

              {/* 4 */}
              <div className="space-y-2">
                <h3 className="text-sm sm:text-base font-black text-[#1B3E09] flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-[#EBF3EC] text-[#1B3E09] flex items-center justify-center text-xs font-bold">4</span>
                  Acceptable Use
                </h3>
                <p className="font-medium">You agree not to:</p>
                <ul className="space-y-1.5 pl-2 list-none">
                  <li className="flex items-start gap-2.5">
                    <span className="text-[#1B3E09] font-bold mt-0.5">•</span>
                    <span>Use the Service for any illegal or unauthorized purpose</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-[#1B3E09] font-bold mt-0.5">•</span>
                    <span>Attempt to reverse-engineer, scrape, or interfere with the Service or its AI systems</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-[#1B3E09] font-bold mt-0.5">•</span>
                    <span>Share your access in a way that violates WhatsApp’s terms or our policies</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-[#1B3E09] font-bold mt-0.5">•</span>
                    <span>Upload content that is harmful, abusive, or infringes on others’ rights</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-[#1B3E09] font-bold mt-0.5">•</span>
                    <span>Use the Service to provide professional advice to third parties as if it were medical or clinical guidance</span>
                  </li>
                </ul>
                <p className="pt-1 text-[#1B3E09] font-semibold">
                  We reserve the right to suspend or terminate access for violations of these Terms.
                </p>
              </div>

              {/* 5 */}
              <div className="space-y-2">
                <h3 className="text-sm sm:text-base font-black text-[#1B3E09] flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-[#EBF3EC] text-[#1B3E09] flex items-center justify-center text-xs font-bold">5</span>
                  Accuracy of Estimates
                </h3>
                <p>
                  Calorie and macro estimates are generated by AI based on photos, voice, or text you provide. While we strive for high accuracy, estimates may contain errors due to image quality, portion size interpretation, incomplete descriptions, or other factors. Results are approximations and should not be treated as laboratory-grade measurements.
                </p>
              </div>

              {/* 6 */}
              <div className="space-y-2">
                <h3 className="text-sm sm:text-base font-black text-[#1B3E09] flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-[#EBF3EC] text-[#1B3E09] flex items-center justify-center text-xs font-bold">6</span>
                  Health & Dietary Disclaimer
                </h3>
                <p>
                  Fitbymacro is an informational tool only. It is not a substitute for advice from a qualified healthcare professional, registered dietitian, or physician. Always consult a professional before making significant changes to your diet, especially if you have any medical conditions, allergies, or special dietary needs. See our full Dietary Disclaimer.
                </p>
              </div>

              {/* 7 */}
              <div className="space-y-2">
                <h3 className="text-sm sm:text-base font-black text-[#1B3E09] flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-[#EBF3EC] text-[#1B3E09] flex items-center justify-center text-xs font-bold">7</span>
                  Intellectual Property
                </h3>
                <p>
                  The Service, including its AI models, branding, content, and software, is owned by Fitbymacro Inc. and protected by intellectual property laws. You retain ownership of the content you submit (meal photos, descriptions, etc.). By using the Service, you grant us a limited license to process that content solely to provide and improve the Service.
                </p>
              </div>

              {/* 8 */}
              <div className="space-y-2">
                <h3 className="text-sm sm:text-base font-black text-[#1B3E09] flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-[#EBF3EC] text-[#1B3E09] flex items-center justify-center text-xs font-bold">8</span>
                  Limitation of Liability
                </h3>
                <p>
                  To the maximum extent permitted by law, Fitbymacro and its officers, directors, employees, and agents shall not be liable for any indirect, incidental, special, consequential, or punitive damages, or any loss of profits or data, arising from your use of the Service. Our total liability shall not exceed the amount you paid us in the twelve months preceding the claim.
                </p>
              </div>

              {/* 9 */}
              <div className="space-y-2">
                <h3 className="text-sm sm:text-base font-black text-[#1B3E09] flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-[#EBF3EC] text-[#1B3E09] flex items-center justify-center text-xs font-bold">9</span>
                  Indemnification
                </h3>
                <p>
                  You agree to indemnify and hold harmless Fitbymacro from any claims, damages, or expenses arising from your use of the Service or violation of these Terms.
                </p>
              </div>

              {/* 10 */}
              <div className="space-y-2">
                <h3 className="text-sm sm:text-base font-black text-[#1B3E09] flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-[#EBF3EC] text-[#1B3E09] flex items-center justify-center text-xs font-bold">10</span>
                  Changes to the Service or Terms
                </h3>
                <p>
                  We may modify the Service or these Terms at any time. Material changes will be communicated via the website or WhatsApp. Continued use after changes constitutes acceptance.
                </p>
              </div>

              {/* 11 */}
              <div className="space-y-2">
                <h3 className="text-sm sm:text-base font-black text-[#1B3E09] flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-[#EBF3EC] text-[#1B3E09] flex items-center justify-center text-xs font-bold">11</span>
                  Termination
                </h3>
                <p>
                  You may stop using the Service at any time by canceling your subscription. We may suspend or terminate your access if you violate these Terms or for other legitimate reasons. Upon termination, your right to use the Service ends immediately.
                </p>
              </div>

              {/* 12 */}
              <div className="space-y-2">
                <h3 className="text-sm sm:text-base font-black text-[#1B3E09] flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-[#EBF3EC] text-[#1B3E09] flex items-center justify-center text-xs font-bold">12</span>
                  Governing Law
                </h3>
                <p>
                  These Terms are governed by the laws of the jurisdiction in which Fitbymacro Inc. is incorporated, without regard to conflict of law principles. Any disputes shall be resolved in the courts of that jurisdiction, unless applicable consumer protection laws require otherwise.
                </p>
              </div>

              {/* 13 */}
              <div className="p-4 rounded-2xl bg-[#EBF3EC]/80 border border-[#1B3E09]/10 space-y-3">
                <h3 className="text-sm sm:text-base font-black text-[#1B3E09] flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-white text-[#1B3E09] flex items-center justify-center text-xs font-bold">13</span>
                  Contact
                </h3>
                <p>
                  For questions about these Terms, contact us:
                </p>
                <div className="space-y-1 font-semibold text-[#1B3E09]">
                  <p>Fitbymacro Inc.</p>
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-[#1B3E09]" />
                    <a href="mailto:support@fitbymacro.com" className="underline hover:text-[#2A5C14] transition-colors">
                      support@fitbymacro.com
                    </a>
                  </div>
                  <div className="flex items-center gap-2 pt-1 text-xs">
                    <MessageSquare className="w-4 h-4 text-[#1B3E09]" />
                    <span>Or via WhatsApp</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: SECURITY */}
          {activeTab === 'security' && (
            <div className="space-y-6">
              <div className="p-4 rounded-2xl bg-[#EBF3EC]/60 border border-[#1B3E09]/[0.08] space-y-3">
                <p className="font-semibold text-sm sm:text-base text-[#1B3E09]">
                  How we protect your data at Fitbymacro
                </p>
                <p className="font-medium text-[#1B3E09]">
                  At Fitbymacro, protecting your personal and health-related information is a core priority. We design our systems with privacy and security in mind from the ground up.
                </p>
                <div className="inline-flex flex-wrap items-center gap-2 pt-1 text-xs font-bold text-[#1B3E09]">
                  <span className="px-2.5 py-1 rounded-lg bg-white border border-[#1B3E09]/10 flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-[#1B3E09]" />
                    Bank-level 256-bit encryption
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-white border border-[#1B3E09]/10 flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#1B3E09]" />
                    100% private conversations
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-white border border-[#1B3E09]/10 flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5 text-[#1B3E09]" />
                    Industry-standard practices
                  </span>
                </div>
              </div>

              {/* 1 */}
              <div className="space-y-2">
                <h3 className="text-sm sm:text-base font-black text-[#1B3E09] flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-[#EBF3EC] text-[#1B3E09] flex items-center justify-center text-xs font-bold">1</span>
                  Encryption
                </h3>
                <ul className="space-y-2 pl-2 list-none">
                  <li className="flex items-start gap-2.5">
                    <span className="text-[#1B3E09] font-bold mt-0.5">•</span>
                    <span>
                      <strong className="text-[#1B3E09] font-bold">In Transit:</strong> All communication between your device, WhatsApp, and our servers uses TLS (Transport Layer Security) encryption.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-[#1B3E09] font-bold mt-0.5">•</span>
                    <span>
                      <strong className="text-[#1B3E09] font-bold">At Rest:</strong> Data stored on our systems is encrypted using industry-standard algorithms (AES-256 or equivalent).
                    </span>
                  </li>
                </ul>
              </div>

              {/* 2 */}
              <div className="space-y-2">
                <h3 className="text-sm sm:text-base font-black text-[#1B3E09] flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-[#EBF3EC] text-[#1B3E09] flex items-center justify-center text-xs font-bold">2</span>
                  WhatsApp Integration
                </h3>
                <p>
                  Fitbymacro operates through the official WhatsApp Business API. Your conversations benefit from WhatsApp’s end-to-end encryption between you and Meta’s infrastructure. We only receive the messages necessary to provide the Service, and we process them under strict access controls.
                </p>
              </div>

              {/* 3 */}
              <div className="space-y-2">
                <h3 className="text-sm sm:text-base font-black text-[#1B3E09] flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-[#EBF3EC] text-[#1B3E09] flex items-center justify-center text-xs font-bold">3</span>
                  Access Controls
                </h3>
                <ul className="space-y-1.5 pl-2 list-none">
                  <li className="flex items-start gap-2.5">
                    <span className="text-[#1B3E09] font-bold mt-0.5">•</span>
                    <span>Access to production systems and user data is limited to authorized personnel on a need-to-know basis.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-[#1B3E09] font-bold mt-0.5">•</span>
                    <span>We use strong authentication, least-privilege principles, and regular access reviews.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-[#1B3E09] font-bold mt-0.5">•</span>
                    <span>Employee devices and accounts are protected with modern security standards.</span>
                  </li>
                </ul>
              </div>

              {/* 4 */}
              <div className="space-y-2">
                <h3 className="text-sm sm:text-base font-black text-[#1B3E09] flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-[#EBF3EC] text-[#1B3E09] flex items-center justify-center text-xs font-bold">4</span>
                  Infrastructure & Hosting
                </h3>
                <p>
                  We host our systems on reputable cloud providers that maintain high security certifications (such as SOC 2, ISO 27001, or equivalent). Infrastructure is continuously monitored for threats and anomalies.
                </p>
              </div>

              {/* 5 */}
              <div className="space-y-2">
                <h3 className="text-sm sm:text-base font-black text-[#1B3E09] flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-[#EBF3EC] text-[#1B3E09] flex items-center justify-center text-xs font-bold">5</span>
                  Payment Security
                </h3>
                <p>
                  We do not store full credit card numbers. All payments are processed by PCI-DSS compliant third-party payment providers. Card details never touch our servers.
                </p>
              </div>

              {/* 6 */}
              <div className="space-y-2">
                <h3 className="text-sm sm:text-base font-black text-[#1B3E09] flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-[#EBF3EC] text-[#1B3E09] flex items-center justify-center text-xs font-bold">6</span>
                  Data Minimization
                </h3>
                <p>
                  We collect only the data needed to deliver personalized nutrition coaching. Meal photos are processed for analysis and are not retained longer than required for service functionality and quality improvement.
                </p>
              </div>

              {/* 7 */}
              <div className="space-y-2">
                <h3 className="text-sm sm:text-base font-black text-[#1B3E09] flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-[#EBF3EC] text-[#1B3E09] flex items-center justify-center text-xs font-bold">7</span>
                  Incident Response
                </h3>
                <p>
                  We maintain procedures to detect, investigate, and respond to potential security incidents. In the event of a breach that affects your personal data, we will notify you and relevant authorities as required by applicable law.
                </p>
              </div>

              {/* 8 */}
              <div className="space-y-2">
                <h3 className="text-sm sm:text-base font-black text-[#1B3E09] flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-[#EBF3EC] text-[#1B3E09] flex items-center justify-center text-xs font-bold">8</span>
                  Your Role in Security
                </h3>
                <p className="font-medium">You can help protect your account by:</p>
                <ul className="space-y-1.5 pl-2 list-none">
                  <li className="flex items-start gap-2.5">
                    <span className="text-[#1B3E09] font-bold mt-0.5">•</span>
                    <span>Keeping your WhatsApp and phone secure with a strong lock screen and up-to-date software</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-[#1B3E09] font-bold mt-0.5">•</span>
                    <span>Not sharing your phone or WhatsApp access with others</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-[#1B3E09] font-bold mt-0.5">•</span>
                    <span>Reporting any suspicious activity to us immediately</span>
                  </li>
                </ul>
              </div>

              {/* 9 */}
              <div className="p-4 rounded-2xl bg-[#EBF3EC]/80 border border-[#1B3E09]/10 space-y-3">
                <h3 className="text-sm sm:text-base font-black text-[#1B3E09] flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-white text-[#1B3E09] flex items-center justify-center text-xs font-bold">9</span>
                  Questions or Concerns
                </h3>
                <p>
                  If you have questions about our security practices or believe you have identified a vulnerability, please contact us:
                </p>
                <div className="space-y-1 font-semibold text-[#1B3E09]">
                  <p>Fitbymacro Inc.</p>
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-[#1B3E09]" />
                    <a href="mailto:security@fitbymacro.com" className="underline hover:text-[#2A5C14] transition-colors">
                      security@fitbymacro.com
                    </a>
                  </div>
                  <div className="flex items-center gap-2 pt-1 text-xs">
                    <MessageSquare className="w-4 h-4 text-[#1B3E09]" />
                    <span>Or via WhatsApp</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: DIETARY DISCLAIMER */}
          {activeTab === 'disclaimer' && (
            <div className="space-y-6">
              <div className="p-4 rounded-2xl bg-[#EBF3EC]/60 border border-[#1B3E09]/[0.08] space-y-2">
                <p className="font-semibold text-sm sm:text-base text-[#1B3E09]">
                  Important information about the nature of Fitbymacro’s guidance
                </p>
                <p className="font-semibold text-[#1B3E09]">
                  Fitbymacro is an informational wellness tool. It is not a medical device, medical advice, clinical nutrition therapy, or a substitute for professional healthcare.
                </p>
              </div>

              {/* 1 */}
              <div className="space-y-2">
                <h3 className="text-sm sm:text-base font-black text-[#1B3E09] flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-[#EBF3EC] text-[#1B3E09] flex items-center justify-center text-xs font-bold">1</span>
                  General Wellness Only
                </h3>
                <p>
                  The calorie estimates, macro breakdowns, daily budgets, coaching messages, and any other information provided by Fitbymacro are intended solely for general educational and wellness purposes. They are not intended to diagnose, treat, cure, or prevent any disease or medical condition.
                </p>
              </div>

              {/* 2 */}
              <div className="space-y-2">
                <h3 className="text-sm sm:text-base font-black text-[#1B3E09] flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-[#EBF3EC] text-[#1B3E09] flex items-center justify-center text-xs font-bold">2</span>
                  Not Professional Advice
                </h3>
                <p>
                  Fitbymacro does not provide personalized medical, clinical, or therapeutic dietary advice. Our AI-generated estimates and recommendations should not replace consultation with a qualified healthcare professional, registered dietitian, physician, or other licensed practitioner.
                </p>
                <p className="font-medium pt-1">Always seek the advice of a qualified professional before:</p>
                <ul className="space-y-1.5 pl-2 list-none">
                  <li className="flex items-start gap-2.5">
                    <span className="text-[#1B3E09] font-bold mt-0.5">•</span>
                    <span>Making significant changes to your diet or calorie intake</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-[#1B3E09] font-bold mt-0.5">•</span>
                    <span>Starting a weight-loss or muscle-gain program</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-[#1B3E09] font-bold mt-0.5">•</span>
                    <span>Using the Service if you have any medical conditions, food allergies, eating disorders, or special dietary needs (including pregnancy, breastfeeding, diabetes, kidney disease, etc.)</span>
                  </li>
                </ul>
              </div>

              {/* 3 */}
              <div className="space-y-2">
                <h3 className="text-sm sm:text-base font-black text-[#1B3E09] flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-[#EBF3EC] text-[#1B3E09] flex items-center justify-center text-xs font-bold">3</span>
                  Accuracy Limitations
                </h3>
                <p>
                  Nutrition estimates are generated by artificial intelligence based on the photos, voice notes, or text you send. Accuracy can be affected by:
                </p>
                <ul className="space-y-1.5 pl-2 list-none">
                  <li className="flex items-start gap-2.5">
                    <span className="text-[#1B3E09] font-bold mt-0.5">•</span>
                    <span>Image quality, lighting, and angle</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-[#1B3E09] font-bold mt-0.5">•</span>
                    <span>Portion size interpretation</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-[#1B3E09] font-bold mt-0.5">•</span>
                    <span>Incomplete or ambiguous descriptions</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-[#1B3E09] font-bold mt-0.5">•</span>
                    <span>Variations in food preparation and ingredients</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-[#1B3E09] font-bold mt-0.5">•</span>
                    <span>Restaurant or packaged food variations</span>
                  </li>
                </ul>
                <p className="pt-1">
                  Estimates are approximations and should not be treated as precise laboratory measurements. For medical or clinical accuracy, laboratory analysis or professional assessment is required.
                </p>
              </div>

              {/* 4 */}
              <div className="space-y-2">
                <h3 className="text-sm sm:text-base font-black text-[#1B3E09] flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-[#EBF3EC] text-[#1B3E09] flex items-center justify-center text-xs font-bold">4</span>
                  Safe Weight Goals
                </h3>
                <p>
                  Fitbymacro uses BMI guidelines to help set safe weight goals and does not support targets below a healthy BMI range (generally 18.5). Rapid or extreme weight loss can be harmful. We encourage sustainable approaches and recommend consulting a professional for any aggressive goals.
                </p>
              </div>

              {/* 5 */}
              <div className="space-y-2">
                <h3 className="text-sm sm:text-base font-black text-[#1B3E09] flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-[#EBF3EC] text-[#1B3E09] flex items-center justify-center text-xs font-bold">5</span>
                  Individual Results Vary
                </h3>
                <p>
                  Results from using Fitbymacro will vary based on individual factors including metabolism, adherence, activity level, sleep, stress, genetics, and overall health. Past results or examples shown on our website are not guarantees of future outcomes.
                </p>
              </div>

              {/* 6 */}
              <div className="space-y-2">
                <h3 className="text-sm sm:text-base font-black text-[#1B3E09] flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-[#EBF3EC] text-[#1B3E09] flex items-center justify-center text-xs font-bold">6</span>
                  Allergies & Special Diets
                </h3>
                <p>
                  Fitbymacro does not automatically detect or account for food allergies, intolerances, religious dietary laws, or medical dietary restrictions unless you explicitly inform the Service. You remain solely responsible for verifying the suitability of any food or recommendation for your personal circumstances.
                </p>
              </div>

              {/* 7 */}
              <div className="space-y-2">
                <h3 className="text-sm sm:text-base font-black text-[#1B3E09] flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-[#EBF3EC] text-[#1B3E09] flex items-center justify-center text-xs font-bold">7</span>
                  Emergency Situations
                </h3>
                <p className="font-semibold text-[#1B3E09]">
                  Do not use Fitbymacro for medical emergencies. If you are experiencing a medical emergency, call your local emergency services immediately.
                </p>
              </div>

              {/* 8 */}
              <div className="space-y-2">
                <h3 className="text-sm sm:text-base font-black text-[#1B3E09] flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-[#EBF3EC] text-[#1B3E09] flex items-center justify-center text-xs font-bold">8</span>
                  Acceptance
                </h3>
                <p>
                  By using Fitbymacro, you acknowledge that you have read and understood this Dietary Disclaimer and agree that you use the Service at your own risk and discretion.
                </p>
              </div>

              {/* 9 */}
              <div className="p-4 rounded-2xl bg-[#EBF3EC]/80 border border-[#1B3E09]/10 space-y-3">
                <h3 className="text-sm sm:text-base font-black text-[#1B3E09] flex items-center gap-2">
                  <span className="w-6 h-6 rounded-lg bg-white text-[#1B3E09] flex items-center justify-center text-xs font-bold">9</span>
                  Questions
                </h3>
                <p>
                  If you have questions about this disclaimer, please contact us:
                </p>
                <div className="space-y-1 font-semibold text-[#1B3E09]">
                  <p>Fitbymacro Inc.</p>
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-[#1B3E09]" />
                    <a href="mailto:support@fitbymacro.com" className="underline hover:text-[#2A5C14] transition-colors">
                      support@fitbymacro.com
                    </a>
                  </div>
                  <div className="flex items-center gap-2 pt-1 text-xs">
                    <MessageSquare className="w-4 h-4 text-[#1B3E09]" />
                    <span>Or via WhatsApp</span>
                  </div>
                </div>
              </div>
            </div>
          )}
          {/* Easy & Correct Page-to-Page Accessibility Navigation */}
          <div className="pt-6 pb-2 border-t border-[#1B3E09]/15 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="w-full sm:w-auto">
              {prevTab ? (
                <button
                  type="button"
                  onClick={() => handleTabChange(prevTab.id)}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#1B3E09]/20 bg-white text-[#1B3E09] hover:bg-[#EBF3EC] font-bold text-xs transition-all cursor-pointer shadow-xs active:scale-95"
                >
                  <ChevronLeft className="w-4 h-4 text-[#1B3E09]" />
                  <span>Previous: {prevTab.label}</span>
                </button>
              ) : (
                <div className="hidden sm:block" />
              )}
            </div>

            <div className="text-[11px] font-bold text-[#1B3E09]/60 tracking-wider uppercase bg-[#EBF3EC] px-3 py-1 rounded-full border border-[#1B3E09]/10">
              Page {currentIndex + 1} of {tabs.length} · {tabs[currentIndex].label}
            </div>

            <div className="w-full sm:w-auto">
              {nextTab ? (
                <button
                  type="button"
                  onClick={() => handleTabChange(nextTab.id)}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#1B3E09]/20 bg-[#1B3E09] text-[#EBF3EC] hover:bg-[#2A5C14] font-bold text-xs transition-all cursor-pointer shadow-xs active:scale-95"
                >
                  <span>Next: {nextTab.label}</span>
                  <ChevronRight className="w-4 h-4 text-[#EBF3EC]" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#1B3E09]/20 bg-[#1B3E09] text-[#EBF3EC] hover:bg-[#2A5C14] font-bold text-xs transition-all cursor-pointer shadow-xs active:scale-95"
                >
                  <span>Finish & Close</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Footer actions */}
        <div className="px-6 py-4 border-t border-[#1B3E09]/10 bg-[#F9FBF9] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
          <div className="text-[11px] text-[#1B3E09]/60 font-semibold text-center sm:text-left">
            <p>&copy; 2026 Fitbymacro Inc. All rights reserved.</p>
            <p className="text-[10px] text-[#1B3E09]/45 font-normal mt-0.5">
              WhatsApp is a registered trademark of Meta Platforms, Inc. Fitbymacro is an independent service.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-6 py-2.5 rounded-xl font-black text-xs text-[#EBF3EC] bg-[#1B3E09] hover:bg-[#2A5C14] transition-all cursor-pointer shadow-sm active:scale-95"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
