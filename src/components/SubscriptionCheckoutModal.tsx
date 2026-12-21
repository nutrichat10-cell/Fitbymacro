import React, { useState } from 'react';
import {
  X,
  Lock,
  Check,
  ShieldCheck,
  CreditCard,
  ExternalLink,
  Sparkles,
  AlertCircle,
  Clock,
  ArrowRight
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';

interface SubscriptionCheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  userPhone?: string;
  userName?: string;
  userToken?: string;
  initialPlan?: 'monthly' | 'yearly';
}

export const SubscriptionCheckoutModal: React.FC<SubscriptionCheckoutModalProps> = ({
  isOpen,
  onClose,
  userPhone,
  userName,
  userToken,
  initialPlan = 'monthly',
}) => {
  const [selectedPlan, setSelectedPlan] = useState<'monthly' | 'yearly'>(initialPlan);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');

  if (!isOpen) return null;

  const isYearly = selectedPlan === 'yearly';
  const price = isYearly ? 54 : 5;
  const period = isYearly ? 'year' : 'month';

  // Real payment provider URL from environment if configured
  // (e.g., Stripe Payment Link or Lemon Squeezy hosted checkout)
  const stripePaymentLink = (
    (typeof import.meta !== 'undefined' && import.meta.env?.VITE_STRIPE_PAYMENT_LINK) ||
    (typeof import.meta !== 'undefined' && import.meta.env?.VITE_CHECKOUT_URL) ||
    ''
  ).trim();

  const handleInitiateRealCheckout = async () => {
    setIsProcessing(true);
    setErrorMessage('');

    try {
      // 1. If direct Stripe Payment Link is configured, redirect to hosted checkout
      if (stripePaymentLink) {
        const checkoutUrl = new URL(stripePaymentLink);
        if (userPhone) {
          checkoutUrl.searchParams.set('prefilled_phone_number', userPhone);
        }
        if (userToken) {
          checkoutUrl.searchParams.set('client_reference_id', userToken);
        }
        checkoutUrl.searchParams.set('plan', selectedPlan);
        window.location.href = checkoutUrl.toString();
        return;
      }

      // 2. Try calling server-side checkout session creation if an API exists
      const res = await fetch('/api/billing/create-checkout-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(userToken ? { Authorization: `Bearer ${userToken}` } : {}),
        },
        body: JSON.stringify({
          planId: isYearly ? 'yearly_54' : 'monthly_5',
          plan: selectedPlan,
          phone: userPhone,
        }),
      }).catch(() => null);

      if (res && res.ok) {
        const data = await res.json();
        if (data.checkoutUrl) {
          window.location.href = data.checkoutUrl;
          return;
        }
      }

      // 3. If no payment provider is configured in backend / environment,
      // per instructions: identify what is missing and inform the user.
      setErrorMessage(
        'Payment provider not yet configured: No live Stripe or payment gateway credentials (e.g. STRIPE_SECRET_KEY or VITE_STRIPE_PAYMENT_LINK) were found in the environment. Card details must never be collected directly in the app.'
      );
    } catch (err: any) {
      setErrorMessage(err.message || 'Unable to initiate checkout session.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto bg-black/60 backdrop-blur-md animate-fade-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white rounded-3xl border border-[#1B3E09]/15 shadow-2xl max-w-lg w-full overflow-hidden my-auto animate-zoom-in">
        {/* Top Header */}
        <div className="p-4 sm:p-5 border-b border-[#1B3E09]/10 bg-[#F9FBF9] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <BrandLogo size="xs" />
            <div className="h-4 w-px bg-[#1B3E09]/15" />
            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">
              <Lock className="w-3 h-3" />
              <span>Secure Checkout</span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-[#1B3E09]/5 text-[#1B3E09]/60 hover:text-[#1B3E09] cursor-pointer transition-colors"
            title="Close checkout"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 space-y-5">
          {/* Plan Switcher Toggle */}
          <div className="flex items-center justify-between p-1 bg-[#FAF8F5] rounded-2xl border border-[#1B3E09]/15">
            <button
              type="button"
              onClick={() => setSelectedPlan('monthly')}
              className={`flex-1 py-2 px-3 rounded-xl text-xs font-black transition-all cursor-pointer ${
                selectedPlan === 'monthly'
                  ? 'bg-[#1B3E09] text-[#EBF3EC] shadow-xs'
                  : 'text-[#1B3E09]/70 hover:text-[#1B3E09]'
              }`}
            >
              Monthly ($5/mo)
            </button>
            <button
              type="button"
              onClick={() => setSelectedPlan('yearly')}
              className={`flex-1 py-2 px-3 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                selectedPlan === 'yearly'
                  ? 'bg-[#1B3E09] text-[#EBF3EC] shadow-xs'
                  : 'text-[#1B3E09]/70 hover:text-[#1B3E09]'
              }`}
            >
              <span>Yearly ($54/yr)</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded font-extrabold bg-[#EBF3EC] text-[#1B3E09]">
                Save 10%
              </span>
            </button>
          </div>

          {/* Plan Summary Card */}
          <div className="p-5 rounded-2xl bg-gradient-to-br from-[#F9FBF9] to-[#EBF3EC]/40 border-2 border-[#1B3E09]/15 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-[#1B3E09]/60 block">
                  Recurring Subscription
                </span>
                <h3 className="text-lg font-black text-[#1B3E09] tracking-tight">
                  FitByMacro {isYearly ? 'Yearly' : 'Monthly'} Membership
                </h3>
              </div>
              <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-[#1B3E09] text-white shrink-0">
                ${price} / {period}
              </span>
            </div>

            {/* Price and billing terms */}
            <div className="pt-2 border-t border-[#1B3E09]/10 flex items-baseline gap-2">
              <span className="text-4xl font-black font-mono text-[#1B3E09] tracking-tight">
                ${price}
              </span>
              <span className="text-xs font-bold text-[#1B3E09]/70 uppercase tracking-wide">
                / {period}
              </span>
              {isYearly && (
                <span className="text-xs font-bold text-[#1B3E09]/60">
                  ($4.50/month equivalent)
                </span>
              )}
            </div>

            {/* Clear billing statement */}
            <p className="text-xs font-semibold text-[#1B3E09] bg-white px-3.5 py-2.5 rounded-xl border border-[#1B3E09]/10 leading-relaxed">
              {isYearly
                ? 'Billed automatically every year until you cancel.'
                : 'Billed automatically every month until you cancel.'}
            </p>

            {/* Inclusions */}
            <ul className="space-y-1.5 text-xs text-[#1B3E09]/80 pt-1">
              <li className="flex items-center gap-2 font-medium">
                <Check className="w-3.5 h-3.5 text-[#1B3E09] shrink-0 stroke-[2.5]" />
                <span>Unlimited instant food logging via photo, audio, and text</span>
              </li>
              <li className="flex items-center gap-2 font-medium">
                <Check className="w-3.5 h-3.5 text-[#1B3E09] shrink-0 stroke-[2.5]" />
                <span>Personalized BMR & live daily macronutrient budgeting</span>
              </li>
              <li className="flex items-center gap-2 font-medium">
                <Check className="w-3.5 h-3.5 text-[#1B3E09] shrink-0 stroke-[2.5]" />
                <span>Synchronized WhatsApp and Telegram assistant access</span>
              </li>
              <li className="flex items-center gap-2 font-medium">
                <Check className="w-3.5 h-3.5 text-[#1B3E09] shrink-0 stroke-[2.5]" />
                <span>Cancel anytime with 1-click in your account</span>
              </li>
            </ul>
          </div>

          {/* Transparent recurring schedule breakdown */}
          <div className="bg-[#F9FBF9] border border-[#1B3E09]/10 rounded-2xl p-4 space-y-2 text-xs">
            <div className="flex justify-between items-center text-[#1B3E09]/70">
              <span>Due today:</span>
              <span className="font-mono font-bold text-[#1B3E09]">${price}.00</span>
            </div>
            <div className="flex justify-between items-center text-[#1B3E09]/70">
              <span>Next billing date:</span>
              <span className="font-mono font-bold text-[#1B3E09]">
                {new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(
                  new Date(Date.now() + (isYearly ? 365 : 30) * 24 * 60 * 60 * 1000)
                )}
              </span>
            </div>
            <div className="flex justify-between items-center text-[#1B3E09]/70 pt-1 border-t border-[#1B3E09]/5">
              <span>Billing frequency:</span>
              <span className="font-bold text-[#1B3E09]">
                {isYearly ? 'Annual' : 'Monthly'} recurring until canceled
              </span>
            </div>
          </div>

          {/* Security & PCI Compliance Assurance */}
          <div className="flex items-start gap-3 p-3.5 rounded-xl bg-emerald-50/60 border border-emerald-200/60 text-xs text-emerald-950">
            <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              <strong className="font-bold text-emerald-900">PCI-DSS Compliant Checkout:</strong> Payments are processed via secure third-party checkout. Card numbers are never stored on or transmitted to our application servers.
            </p>
          </div>

          {/* Missing Payment Provider Alert / Notice */}
          {errorMessage && (
            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1.5 animate-fade-in">
              <div className="flex items-center gap-2 font-bold text-amber-950">
                <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" />
                <span>Payment Gateway Configuration Required</span>
              </div>
              <p className="leading-relaxed">{errorMessage}</p>
              <div className="text-[11px] text-amber-800/90 pt-1">
                To connect recurring payments: Add your payment provider credentials (e.g. <code>VITE_STRIPE_PAYMENT_LINK</code> or Stripe API keys) to the project environment.
              </div>
            </div>
          )}

          {/* Checkout Action Button */}
          <button
            type="button"
            disabled={isProcessing}
            onClick={handleInitiateRealCheckout}
            className="w-full py-4 px-5 rounded-2xl bg-[#1B3E09] hover:bg-[#2A5C14] text-white font-black text-base flex items-center justify-center gap-2 shadow-lg cursor-pointer active:scale-98 transition-all disabled:opacity-60"
          >
            <CreditCard className="w-5 h-5 shrink-0" />
            <span>{isProcessing ? 'Connecting Checkout...' : `Subscribe for $${price}/${period}`}</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <p className="text-[11px] text-center text-[#1B3E09]/50 font-medium">
            Risk-free. Cancel anytime with one tap. No contracts or hidden fees.
          </p>
        </div>
      </div>
    </div>
  );
};
