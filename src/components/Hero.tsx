import React, { useState, useRef, useEffect } from 'react';
import {
  ArrowRight,
  Calculator,
  Phone,
  Video,
  MoreVertical,
  Smile,
  Paperclip,
  Camera,
  Mic,
} from 'lucide-react';
import userAvatarImg from '../assets/images/user_avatar_chat_1790583044931.jpg';
import { BrandLogo } from './BrandLogo';
import { ScrollReveal } from './ScrollReveal';

interface HeroProps {
  onOpenFunnel: () => void;
}

// Reusable realistic WhatsApp conversation feed shared across mobile and computer formats
const ChatConversationFeed: React.FC = () => {
  const feedRef = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const elem = feedRef.current;
    if (!elem) return;

    if (typeof window !== 'undefined' && !('IntersectionObserver' in window)) {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsVisible(true);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -20px 0px',
      }
    );

    observer.observe(elem);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={feedRef} className="w-full py-1 space-y-3.5 select-none text-left">
      {/* User meal input (User, Right) */}
      <div className="flex items-center justify-end gap-2.5">
        <div
          style={{
            transitionDelay: isVisible ? '100ms' : '0ms',
          }}
          className={`border border-[#1B3E09]/[0.06] bg-[#EBF3EC] rounded-[22px] px-4 py-2.5 sm:px-5 sm:py-3 text-[#1B3E09] font-medium text-[13px] sm:text-[14px] leading-snug tracking-tight max-w-[85%] shadow-[0_2px_8px_rgba(27,62,9,0.02)] transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:shadow-md hover:border-[#1B3E09]/15 active:scale-[0.99] cursor-default ${
            isVisible ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-3 scale-[0.98]'
          }`}
        >
          Grilled chicken breast, sweet potato & avocado salad 🥗
        </div>
        <img
          src={userAvatarImg}
          alt="User"
          referrerPolicy="no-referrer"
          className="w-9 h-9 rounded-full object-cover shrink-0 grayscale contrast-110 border border-[#1B3E09]/[0.08] shadow-xs"
        />
      </div>

      {/* FitbyMacro Bot Estimation & Goal Guidance (Coach, Left) */}
      <div className="flex items-start justify-start gap-2.5">
        <BrandLogo mode="icon" size="md" className="mt-1" />
        <div
          style={{
            transitionDelay: isVisible ? '260ms' : '0ms',
          }}
          className={`border border-[#1B3E09]/[0.06] bg-white rounded-[24px] p-3.5 sm:p-4 text-[#1B3E09] text-[12px] sm:text-[13px] leading-relaxed tracking-tight max-w-[88%] shadow-[0_4px_16px_rgba(27,62,9,0.03)] space-y-2.5 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:shadow-[0_8px_24px_rgba(27,62,9,0.06)] hover:border-[#1B3E09]/15 ${
            isVisible ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-3 scale-[0.98]'
          }`}
        >
          {/* Item-by-item breakdown */}
          <div>
            <p className="font-bold text-[#1B3E09] text-[12px] sm:text-[12.5px] mb-1">
              Food item analysis:
            </p>
            <div className="space-y-1 text-[11px] sm:text-[11.5px] text-[#1B3E09]/80">
              <div className="flex items-center justify-between">
                <span>• <strong>Chicken breast (150g)</strong></span>
                <span className="font-semibold text-[#1B3E09]">245 kcal · 36g P · 0g C · 5g F</span>
              </div>
              <div className="flex items-center justify-between">
                <span>• <strong>Sweet potato (130g)</strong></span>
                <span className="font-semibold text-[#1B3E09]">115 kcal · 2g P · 26g C · 0g F</span>
              </div>
              <div className="flex items-center justify-between">
                <span>• <strong>Avocado salad</strong></span>
                <span className="font-semibold text-[#1B3E09]">125 kcal · 6g P · 12g C · 9g F</span>
              </div>
            </div>
          </div>

          {/* Total meal as a whole */}
          <div className="pt-2 border-t border-[#1B3E09]/[0.06]">
            <p className="text-[12px] sm:text-[13px]">
              Total meal: <strong className="font-black text-[#1B3E09]">485 kcal</strong> <span className="font-semibold text-[#1B3E09]/80">(44g protein · 38g carbs · 14g fats)</span>
            </p>
          </div>

          {/* Macro Goal Guidance */}
          <div className="space-y-1 text-[11px] sm:text-[11.5px] text-[#1B3E09]/75 font-medium">
            <p>• <strong>Protein (44g)</strong>: Builds & repairs muscle tissue and keeps you full to prevent cravings.</p>
            <p>• <strong>Carbs (38g)</strong>: Replenishes glycogen to power your daily energy and workout stamina.</p>
            <p>• <strong>Fats (14g)</strong>: Supports hormone regulation, brain function, and essential nutrient absorption.</p>
          </div>

          {/* Live Daily Calorie & Macro Budget Card */}
          <div className="bg-[#F9FBF9] rounded-xl p-2.5 sm:p-3 border border-[#1B3E09]/[0.06] my-1 text-left space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 font-bold text-[11px] sm:text-[11.5px] tracking-wide text-[#1B3E09]">
                <span className="w-2 h-2 rounded-full bg-[#1B3E09] animate-pulse shrink-0" />
                Live Daily Budget
              </span>
              <span className="text-[10px] sm:text-[10.5px] font-bold text-[#1B3E09] bg-[#EBF3EC] px-2 py-0.5 rounded-full border border-[#1B3E09]/[0.06]">
                Fat Loss / Muscle Gain
              </span>
            </div>

            {/* Calories remaining */}
            <div className="space-y-1">
              <div className="flex items-baseline justify-between">
                <div>
                  <span className="text-xl sm:text-2xl font-black text-[#1B3E09] tracking-tight">780</span>
                  <span className="text-[11px] sm:text-[12px] font-bold text-[#1B3E09]/70 ml-1">kcal remaining</span>
                </div>
                <span className="text-[11px] text-[#1B3E09]/70 font-semibold">
                  1,320 / 2,100 kcal
                </span>
              </div>

              {/* Calorie Progress Bar */}
              <div className="w-full bg-[#EBF3EC] h-2 rounded-full overflow-hidden border border-[#1B3E09]/[0.04]">
                <div
                  className="bg-[#1B3E09] h-full rounded-full transition-all duration-500"
                  style={{ width: '63%' }}
                />
              </div>
            </div>

            {/* All Needed Macros: Protein, Carbs, Fats Remaining */}
            <div className="grid grid-cols-3 gap-1.5 pt-1.5 border-t border-[#1B3E09]/[0.06] text-center">
              {/* Protein */}
              <div className="bg-white rounded-lg p-1.5 border border-[#1B3E09]/[0.06] flex flex-col justify-between">
                <div className="text-[10px] font-extrabold uppercase tracking-wide text-[#1B3E09]/70">Protein</div>
                <div className="text-[12px] sm:text-[13px] font-black text-[#1B3E09] leading-tight my-0.5">53g left</div>
                <div className="text-[9.5px] text-[#1B3E09]/60 font-semibold">112/165g</div>
                <div className="w-full bg-[#EBF3EC] h-1.5 rounded-full overflow-hidden mt-1">
                  <div className="bg-[#1B3E09] h-full rounded-full" style={{ width: '68%' }} />
                </div>
              </div>

              {/* Carbs */}
              <div className="bg-white rounded-lg p-1.5 border border-[#1B3E09]/[0.06] flex flex-col justify-between">
                <div className="text-[10px] font-extrabold uppercase tracking-wide text-[#1B3E09]/70">Carbs</div>
                <div className="text-[12px] sm:text-[13px] font-black text-[#1B3E09] leading-tight my-0.5">75g left</div>
                <div className="text-[9.5px] text-[#1B3E09]/60 font-semibold">125/200g</div>
                <div className="w-full bg-[#EBF3EC] h-1.5 rounded-full overflow-hidden mt-1">
                  <div className="bg-[#1B3E09] h-full rounded-full" style={{ width: '62%' }} />
                </div>
              </div>

              {/* Fats */}
              <div className="bg-white rounded-lg p-1.5 border border-[#1B3E09]/[0.06] flex flex-col justify-between">
                <div className="text-[10px] font-extrabold uppercase tracking-wide text-[#1B3E09]/70">Fats</div>
                <div className="text-[12px] sm:text-[13px] font-black text-[#1B3E09] leading-tight my-0.5">24g left</div>
                <div className="text-[9.5px] text-[#1B3E09]/60 font-semibold">41/65g</div>
                <div className="w-full bg-[#EBF3EC] h-1.5 rounded-full overflow-hidden mt-1">
                  <div className="bg-[#1B3E09] h-full rounded-full" style={{ width: '63%' }} />
                </div>
              </div>
            </div>

            <p className="text-[11px] sm:text-[11.5px] text-[#1B3E09]/75 leading-snug font-medium">
              Know exactly how many calories, protein, carbs, and fats you have remaining for fat loss or muscle gain.
            </p>
          </div>

          <p className="text-[11.5px] sm:text-[12px] text-[#1B3E09]/80 pt-1.5 border-t border-[#1B3E09]/[0.06] font-medium">
            Your meal is logged. Take a look at your dashboard to see where you stand today.
          </p>
        </div>
      </div>

      {/* User Thank you with Heart reaction (User, Right) */}
      <div className="flex items-center justify-end gap-2.5">
        <div className="relative">
          <div
            style={{
              transitionDelay: isVisible ? '420ms' : '0ms',
            }}
            className={`border border-[#1B3E09]/[0.06] bg-[#EBF3EC] rounded-full px-5 py-2 text-[#1B3E09] font-semibold text-[13px] tracking-tight shadow-xs transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:shadow-md hover:border-[#1B3E09]/15 active:scale-[0.99] cursor-default ${
              isVisible ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-3 scale-[0.98]'
            }`}
          >
            Thank you!
          </div>
          {/* Red Heart reaction attached to bottom border */}
          <div className="absolute -bottom-2.5 left-4 text-xs select-none filter drop-shadow-xs">
            ❤️
          </div>
        </div>
        <img
          src={userAvatarImg}
          alt="User"
          referrerPolicy="no-referrer"
          className="w-9 h-9 rounded-full object-cover shrink-0 grayscale contrast-110 border border-[#1B3E09]/[0.08] shadow-xs"
        />
      </div>

      {/* FitbyMacro Friendly Closing (Coach, Left) */}
      <div className="flex items-center justify-start gap-2.5 pt-0.5">
        <BrandLogo mode="icon" size="md" />
        <div
          style={{
            transitionDelay: isVisible ? '580ms' : '0ms',
          }}
          className={`border border-[#1B3E09]/[0.06] bg-white rounded-full px-5 py-2 text-[#1B3E09] font-semibold text-[13px] tracking-tight shadow-xs transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:shadow-md hover:border-[#1B3E09]/15 active:scale-[0.99] cursor-default ${
            isVisible ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-3 scale-[0.98]'
          }`}
        >
          You're welcome! Keep it up. 🎯
        </div>
      </div>
    </div>
  );
};

export const Hero: React.FC<HeroProps> = ({ onOpenFunnel }) => {
  return (
    <section
      className="relative w-full pt-6 pb-8 md:pt-10 md:pb-12 overflow-hidden bg-[#F9FBF9]"
      id="hero-section"
    >
      {/* Ambient soft glow background lighting */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-full overflow-hidden pointer-events-none -z-10">
        <div className="absolute top-8 left-1/4 w-[500px] h-[350px] bg-[#EBF3EC] rounded-full blur-3xl opacity-70" />
        <div className="absolute top-36 right-1/4 w-80 h-80 bg-[#EBF3EC] rounded-full blur-3xl opacity-60" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* ========================================================= */}
        {/* 1. MOBILE HERO VIEW (< lg: Strictly optimized for phones)   */}
        {/* ========================================================= */}
        <div className="lg:hidden w-full flex flex-col items-center justify-center relative px-1 sm:px-4 pb-6">
          <div className="w-full max-w-md flex flex-col items-center text-center space-y-4">
            {/* Category / Intro Tag & Main Headline */}
            <ScrollReveal delay={0} distance={18} className="w-full flex flex-col items-center space-y-3">
              <div className="flex items-center justify-center pb-1">
                <BrandLogo size="md" variant="dark" />
              </div>

              <h1
                id="mobile-hero-main-headline"
                className="text-3xl sm:text-4xl font-black tracking-tight text-[#1B3E09] leading-[1.15]"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                Track your nutrition in real-time
              </h1>
            </ScrollReveal>


            {/* WhatsApp & Telegram Chat Demo */}
            <ScrollReveal delay={180} distance={22} className="w-full space-y-2.5">
              <div className="text-base font-extrabold text-[#1B3E09] tracking-tight">
                Track my nutrition through WhatsApp or Telegram.
              </div>
              <ChatConversationFeed />
            </ScrollReveal>

            {/* Primary CTA Button */}
            <ScrollReveal delay={240} distance={18} className="w-full flex justify-center">
              <div className="pt-1 flex justify-center w-full">
                <button
                  id="mobile-hero-primary-cta"
                  type="button"
                  onClick={() => onOpenFunnel()}
                  className="inline-flex items-center justify-center gap-2 px-6 py-2.5 sm:px-7 sm:py-3 rounded-xl text-xs sm:text-sm font-extrabold text-[#EBF3EC] bg-[#1B3E09] hover:bg-[#2A5C14] hover:text-white active:scale-[0.98] transition-all duration-200 shadow-sm shadow-[#1B3E09]/15 cursor-pointer tracking-wide border border-[#1B3E09]/15"
                >
                  <span>Calculate My Macros</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </ScrollReveal>
          </div>
        </div>

        {/* ========================================================= */}
        {/* 2. COMPUTER / DESKTOP FORMAT (lg+: 2-Column Responsive)     */}
        {/* ========================================================= */}
        <div className="hidden lg:grid grid-cols-12 gap-10 xl:gap-14 items-center py-4">
          {/* Left Column: Headlines, Value Proposition & Conversion Actions */}
          <div className="col-span-7 flex flex-col items-start text-left space-y-6">
            <ScrollReveal delay={0} distance={20} className="w-full flex flex-col items-start space-y-4">
              <div className="inline-flex items-center pb-1">
                <BrandLogo size="md" variant="dark" />
              </div>

              <h1
                id="hero-main-headline"
                className="text-5xl xl:text-6xl font-black tracking-tight text-[#1B3E09] leading-[1.08]"
                style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
              >
                Track your nutrition in real-time
              </h1>
            </ScrollReveal>


            <ScrollReveal delay={160} distance={20} className="w-full space-y-4">
              <div className="text-xl font-black text-[#1B3E09] tracking-tight">
                Track my nutrition through WhatsApp or Telegram.
              </div>

              {/* Clean Stacked Feature Badges for Desktop */}
              <div className="flex flex-wrap items-center gap-3 text-sm font-bold text-[#1B3E09]">
                <div className="flex items-center gap-2 bg-[#EBF3EC] px-3.5 py-2 rounded-xl border border-[#1B3E09]/[0.06] shadow-2xs">
                  <span className="text-base">📸</span>
                  <span>Photo · Voice · Text</span>
                </div>
                <div className="flex items-center gap-2 bg-[#EBF3EC] px-3.5 py-2 rounded-xl border border-[#1B3E09]/[0.06] shadow-2xs">
                  <span className="text-base text-[#1B3E09]">⚡</span>
                  <span>Instant Macro Estimates</span>
                </div>
                <div className="flex items-center gap-2 bg-[#EBF3EC] px-3.5 py-2 rounded-xl border border-[#1B3E09]/[0.06] shadow-2xs">
                  <span className="text-base text-[#1B3E09] font-black">✓</span>
                  <span>Automatic Daily Tracking</span>
                </div>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={220} distance={20} className="w-full space-y-4">
              {/* Primary & Secondary Call-to-Action Buttons */}
              <div className="w-full flex items-center gap-3.5 pt-2">
                <button
                  id="hero-primary-cta"
                  type="button"
                  onClick={() => onOpenFunnel()}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 sm:px-6 sm:py-3 rounded-xl text-xs sm:text-sm font-extrabold text-[#EBF3EC] bg-[#1B3E09] hover:bg-[#2A5C14] hover:text-white active:scale-[0.98] transition-all duration-200 shadow-sm hover:shadow-md shadow-[#1B3E09]/15 cursor-pointer tracking-wide group border border-[#1B3E09]/15"
                >
                  <span>Calculate My Macros</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </button>

                <a
                  href="#macro-calculator"
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 sm:px-5 sm:py-3 rounded-xl text-xs sm:text-sm font-bold text-[#1B3E09] hover:text-[#0D1210] bg-[#EBF3EC] hover:bg-white transition-all duration-200 border border-[#1B3E09]/10 shadow-2xs hover:shadow-xs"
                >
                  <Calculator className="w-4 h-4 text-[#1B3E09]" />
                  <span>Macro Calculator</span>
                </a>
              </div>
            </ScrollReveal>
          </div>

          {/* Right Column: Realistic WhatsApp Phone Mockup for Desktop */}
          <div className="col-span-5 flex justify-center lg:justify-end">
            <ScrollReveal delay={140} distance={28} className="w-full max-w-[420px]">
              <div className="w-full rounded-[44px] bg-[#1B3E09] p-3 shadow-[0_20px_50px_-15px_rgba(27,62,9,0.25)] border border-[#1B3E09]/[0.08] relative">
                {/* Phone Speaker Notch */}
                <div className="w-28 h-4 bg-[#0A1804] rounded-full mx-auto mb-2 flex items-center justify-center gap-2">
                <div className="w-10 h-1 bg-[#1B3E09] rounded-full" />
                <div className="w-2.5 h-2.5 bg-[#142D07] rounded-full" />
              </div>

              {/* Phone Screen Canvas */}
              <div className="rounded-[32px] overflow-hidden bg-[#F9FBF9] border border-[#1B3E09]/[0.06] flex flex-col shadow-inner">
                {/* WhatsApp Chat App Header */}
                <div className="bg-[#1B3E09] text-white px-3.5 py-2.5 flex items-center justify-between border-b border-[#142E07] select-none">
                  <div className="flex items-center gap-2.5">
                    <BrandLogo mode="icon" size="sm" />
                    <div>
                      <div className="text-xs font-black leading-tight flex items-center gap-1 text-white">
                        <span>FitbyMacro Coach</span>
                        <span className="text-[10px] text-[#25D366]">✓</span>
                      </div>
                      <div className="text-[10px] text-[#EBF3EC] font-medium leading-none flex items-center gap-1 mt-0.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#25D366] inline-block" />
                        <span>online</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 text-white/80">
                    <Video className="w-3.5 h-3.5 hover:text-white transition-colors cursor-pointer" />
                    <Phone className="w-3.5 h-3.5 hover:text-white transition-colors cursor-pointer" />
                    <MoreVertical className="w-3.5 h-3.5 hover:text-white transition-colors cursor-pointer" />
                  </div>
                </div>

                {/* WhatsApp Chat Stream */}
                <div className="p-3.5 bg-[#F9FBF9] flex-1">
                  <ChatConversationFeed />
                </div>

                {/* Realistic Simulated WhatsApp Bottom Input Bar */}
                <div className="bg-[#EBF3EC] px-3 py-2 border-t border-[#1B3E09]/[0.08] flex items-center gap-2 select-none">
                  <div className="flex-1 bg-white rounded-full px-3 py-1.5 flex items-center gap-2 text-xs text-[#1B3E09] shadow-2xs border border-[#1B3E09]/[0.06]">
                    <Smile className="w-3.5 h-3.5 text-[#1B3E09]/60" />
                    <span className="text-xs text-[#1B3E09]/60 flex-1">Type a message...</span>
                    <Paperclip className="w-3.5 h-3.5 text-[#1B3E09]/60" />
                    <Camera className="w-3.5 h-3.5 text-[#1B3E09]/60" />
                  </div>
                  <div className="w-8 h-8 rounded-full bg-[#1B3E09] text-[#EBF3EC] flex items-center justify-center shadow-xs">
                    <Mic className="w-4 h-4" />
                  </div>
                </div>
              </div>
            </div>
          </ScrollReveal>
        </div>
      </div>
    </div>
  </section>
);
};

