import React, { useState } from 'react';
import { ArrowRight, ArrowLeft, CheckCircle2, ShieldCheck, AlertCircle, Send } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

interface LoginOTPProps {
  onLoginSuccess: (phoneNumber: string) => void;
  onGoBack?: () => void;
  initialProfile?: {
    name: string;
    target_calories: number;
    target_protein: number;
    target_carbs: number;
    target_fats: number;
    gender?: string;
    age?: number;
    height?: number;
    weight?: number;
    goal_weight?: number;
    activity_level?: string;
    goal_pace?: string;
  };
}

export const LoginOTP: React.FC<LoginOTPProps> = ({ onLoginSuccess, onGoBack, initialProfile }) => {
  const [step, setStep] = useState<'phone' | 'telegram-prompt' | 'otp'>('phone');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const TELEGRAM_BOT_USERNAME = "fitbymacro_bot";

  const handleRequestOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phoneNumber.trim()) return;
    setIsLoading(true);
    setErrorMessage('');

    try {
      const payload = {
        name: initialProfile?.name || "User",
        phone: phoneNumber.trim(),
        gender: initialProfile?.gender,
        age: initialProfile?.age,
        height: initialProfile?.height,
        weight: initialProfile?.weight,
        goal_weight: initialProfile?.goal_weight,
        activity_level: initialProfile?.activity_level,
        goal_pace: initialProfile?.goal_pace,
        target_calories: initialProfile?.target_calories || 2000,
        target_protein: initialProfile?.target_protein || 150,
        target_carbs: initialProfile?.target_carbs || 200,
        target_fats: initialProfile?.target_fats || 65,
      };

      const response = await fetch('/auth/request-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || data.error || 'Failed to send OTP code.');
      }

      setIsLoading(false);
      // Move to the Telegram prompt step instead of skipping straight to OTP input
      setStep('telegram-prompt');
    } catch (err: any) {
      setIsLoading(false);
      setErrorMessage(err.message || 'Something went wrong. Please try again.');
    }
  };

  const openTelegramBot = () => {
    const cleanPhoneNumber = phoneNumber.trim().replace(/[^0-9]/g, '');
    const deepLinkUrl = `https://t.me/fitbymacro_bot?start=auth_${encodeURIComponent(cleanPhoneNumber)}`;
    window.open(deepLinkUrl, '_blank');
    setStep('otp');
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otpCode.length < 4) return;
    setIsLoading(true);
    setErrorMessage('');

    try {
      const response = await fetch('/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: phoneNumber.trim(),
          code: otpCode.trim()
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || data.error || 'Invalid or expired OTP');
      }

      setIsLoading(false);
      onLoginSuccess(phoneNumber);
    } catch (err: any) {
      setIsLoading(false);
      setErrorMessage(err.message || 'Invalid or expired OTP');
    }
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
              onClick={() => {
                if (step === 'telegram-prompt' || step === 'otp') setStep('phone');
                else onGoBack();
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1B3E09]/60 hover:text-[#1B3E09] transition-colors cursor-pointer group"
            >
              <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
              <span>Back</span>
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
            {step === 'phone' && 'Personal Dashboard'}
            {step === 'telegram-prompt' && 'Get Code via Telegram'}
            {step === 'otp' && 'Enter 4-Digit Code'}
          </h1>
          <p className="text-[#1B3E09]/70 text-xs font-medium leading-relaxed">
            {step === 'phone' && 'Enter your phone number to view your nutrition stats.'}
            {step === 'telegram-prompt' && 'Click below to open our Telegram bot and instantly receive your verification code.'}
            {step === 'otp' && (
              <span className="flex items-center gap-1.5 flex-wrap">
                <span>Code sent to Telegram for <strong>{phoneNumber}</strong></span>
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

        {/* Error Banner */}
        {errorMessage && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2 text-red-700 text-xs font-medium">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Step 1: Phone Input */}
        {step === 'phone' && (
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
                <span>Processing...</span>
              ) : (
                <>
                  <span>Continue</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        )}

        {/* Step 2: Telegram Prompt Action */}
        {step === 'telegram-prompt' && (
          <div className="space-y-4">
            <div className="p-4 bg-[#F9FBF9] border border-[#1B3E09]/[0.08] rounded-2xl text-center space-y-3">
              <div className="w-10 h-10 bg-[#1B3E09]/10 rounded-full flex items-center justify-center mx-auto text-[#1B3E09]">
                <Send className="w-5 h-5" />
              </div>
              <p className="text-xs text-[#1B3E09]/80 font-medium">
                We've generated your login code. Open Telegram to receive it from our bot.
              </p>
            </div>

            <button
              type="button"
              onClick={openTelegramBot}
              className="w-full bg-[#1B3E09] hover:bg-[#2A5C14] text-[#EBF3EC] hover:text-white font-bold text-sm py-3.5 rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm active:scale-[0.99]"
            >
              <Send className="w-4 h-4" />
              <span>Open Telegram Bot</span>
            </button>

            <button
              type="button"
              onClick={() => setStep('otp')}
              className="w-full text-xs font-semibold text-[#1B3E09]/60 hover:text-[#1B3E09] transition-colors py-2 cursor-pointer"
            >
              I already have my code → Enter it here
            </button>
          </div>
        )}

        {/* Step 3: OTP Verification Input */}
        {step === 'otp' && (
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

            <div className="text-center pt-1 flex justify-between items-center text-[11px]">
              <button
                type="button"
                onClick={openTelegramBot}
                className="font-semibold text-[#1B3E09]/70 hover:text-[#1B3E09] underline cursor-pointer"
              >
                Re-open Telegram Bot
              </button>
              <button
                type="button"
                onClick={() => setStep('phone')}
                className="font-semibold text-[#1B3E09]/60 hover:text-[#1B3E09] transition-colors cursor-pointer"
              >
                Change Phone
              </button>
            </div>
          </form>
        )}

        {/* Minimal Footer */}
        <div className="mt-8 pt-4 border-t border-[#1B3E09]/[0.06] flex items-center justify-center gap-1.5 text-[11px] text-[#1B3E09]/50 font-medium">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Encrypted via Telegram</span>
        </div>
      </div>
    </div>
  );
};