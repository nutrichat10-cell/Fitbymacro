import React, { useState } from 'react';
import { ArrowRight, ArrowLeft, CheckCircle2, ShieldCheck, MessageSquare } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

interface LoginOTPProps {
  onLoginSuccess: (phoneNumber: string) => void;
  onGoBack?: () => void;
}

export const LoginOTP: React.FC<LoginOTPProps> = ({ onLoginSuccess, onGoBack }) => {
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleRequestOTP = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneNumber.trim()) return;
    setIsLoading(true);

    setTimeout(() => {
      setIsLoading(false);
      setStep('otp');
    }, 600);
  };

  const handleVerifyOTP = (e: React.FormEvent) => {
    e.preventDefault();
    if (otpCode.length < 4) return;
    setIsLoading(true);

    setTimeout(() => {
      setIsLoading(false);
      onLoginSuccess(phoneNumber);
    }, 600);
  };

  return (
    <div
      className="min-h-screen bg-[#F9FBF9] text-[#1B3E09] flex items-center justify-center p-4 selection:bg-[#1B3E09] selection:text-[#EBF3EC]"
      dir="ltr"
    >
      <div className="w-full max-w-[380px] bg-white border border-[#1B3E09]/[0.06] rounded-3xl p-7 shadow-[0_20px_50px_-20px_rgba(27,62,9,0.12)]">
        {/* Top Minimal Navigation Bar */}
        <div className="flex items-center justify-between mb-8">
          {onGoBack ? (
            <button
              type="button"
              onClick={step === 'otp' ? () => setStep('phone') : onGoBack}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B3E09]/60 hover:text-[#1B3E09] transition-colors cursor-pointer group"
            >
              <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
              <span>{step === 'otp' ? 'Back' : 'Website'}</span>
            </button>
          ) : (
            <span />
          )}

          <div className="flex items-center gap-2">
            <BrandLogo size="xs" showGlow={false} />
            <span className="text-xs font-black tracking-tight text-[#1B3E09]">Fitbymacro</span>
          </div>
        </div>

        {/* Header */}
        <div className="text-left mb-6 space-y-1.5">
          <h1 className="text-2xl font-black text-[#1B3E09] tracking-tight">
            {step === 'phone' ? 'Personal Dashboard' : 'Enter 4-Digit Code'}
          </h1>
          <p className="text-[#1B3E09]/70 text-xs font-medium leading-relaxed">
            {step === 'phone' ? (
              'Enter your WhatsApp number to view your nutrition stats.'
            ) : (
              <span className="flex items-center gap-1.5">
                <span>Sent to <strong>{phoneNumber}</strong></span>
                <button
                  type="button"
                  onClick={() => setStep('phone')}
                  className="text-[#1B3E09] underline font-bold hover:opacity-75 cursor-pointer ml-1"
                >
                  Edit
                </button>
              </span>
            )}
          </p>
        </div>

        {/* Content */}
        {step === 'phone' ? (
          <form onSubmit={handleRequestOTP} className="space-y-4">
            <div>
              <label className="block text-[11px] font-bold text-[#1B3E09]/80 uppercase tracking-wider mb-1.5">
                Phone Number
              </label>
              <input
                type="tel"
                placeholder="+1 (555) 000-0000"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                className="w-full bg-[#F9FBF9] border border-[#1B3E09]/[0.08] rounded-xl px-3.5 py-3 text-sm font-semibold text-[#1B3E09] placeholder-[#1B3E09]/35 focus:outline-none focus:border-[#1B3E09] focus:ring-1 focus:ring-[#1B3E09] transition-all"
                required
                autoFocus
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-[#1B3E09] hover:bg-[#2A5C14] text-[#EBF3EC] hover:text-white font-bold text-sm py-3.5 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm active:scale-[0.99] disabled:opacity-50"
            >
              {isLoading ? (
                <span>Sending...</span>
              ) : (
                <>
                  <span>Continue</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOTP} className="space-y-4">
            <div>
              <input
                type="text"
                maxLength={4}
                placeholder="• • • •"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                className="w-full bg-[#F9FBF9] border border-[#1B3E09]/[0.08] rounded-xl py-3 text-center text-2xl font-mono font-black tracking-[0.5em] text-[#1B3E09] focus:outline-none focus:border-[#1B3E09] focus:ring-1 focus:ring-[#1B3E09] transition-all placeholder-[#1B3E09]/20"
                required
                autoFocus
              />
            </div>

            <button
              type="submit"
              disabled={isLoading || otpCode.length < 4}
              className="w-full bg-[#1B3E09] hover:bg-[#2A5C14] text-[#EBF3EC] hover:text-white font-bold text-sm py-3.5 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm active:scale-[0.99] disabled:opacity-50"
            >
              {isLoading ? (
                <span>Verifying...</span>
              ) : (
                <>
                  <span>Open Dashboard</span>
                  <CheckCircle2 className="w-4 h-4" />
                </>
              )}
            </button>

            <div className="text-center pt-1">
              <button
                type="button"
                onClick={() => {
                  setOtpCode('');
                  handleRequestOTP(new Event('submit') as unknown as React.FormEvent);
                }}
                className="text-[11px] font-semibold text-[#1B3E09]/60 hover:text-[#1B3E09] transition-colors cursor-pointer"
              >
                Resend code via WhatsApp
              </button>
            </div>
          </form>
        )}

        {/* Minimal Footer */}
        <div className="mt-8 pt-4 border-t border-[#1B3E09]/[0.06] flex items-center justify-center gap-1.5 text-[11px] text-[#1B3E09]/50 font-medium">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Encrypted via WhatsApp</span>
        </div>
      </div>
    </div>
  );
};
