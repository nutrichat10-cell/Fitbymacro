import React, { useRef } from 'react';
import { ChevronDown } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

interface OpeningScreenProps {
  onExplore: () => void;
  onOpenFunnel?: () => void;
}

export const OpeningScreen: React.FC<OpeningScreenProps> = ({ onExplore, onOpenFunnel }) => {
  const touchStartY = useRef<number | null>(null);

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

  return (
    <section
      id="opening-screen"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative w-full min-h-screen min-h-[100dvh] bg-[#000000] text-white flex flex-col justify-between overflow-hidden select-none"
    >
      {/* ATMOSPHERIC AURORA LIGHTING (Inspired by the reference image, rendered in #A8C9B0) */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        {/* 1. Deep Ambient Atmospheric Glow */}
        <div
          className="absolute top-[32%] left-[50%] -translate-x-1/2 -translate-y-1/2 w-[140vw] max-w-[820px] h-[80vw] max-h-[520px] -rotate-12 rounded-[100%]"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(168, 201, 176, 0.45) 0%, rgba(135, 182, 148, 0.28) 32%, rgba(70, 110, 85, 0.12) 58%, transparent 75%)',
            filter: 'blur(75px)',
          }}
        />

        {/* 2. Luminous Bright Core Highlight (the glowing focal light beam seen in the photo) */}
        <div
          className="absolute top-[34%] left-[53%] -translate-x-1/2 -translate-y-1/2 w-[75vw] max-w-[440px] h-[55vw] max-h-[320px] -rotate-8 rounded-[100%]"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(238, 252, 242, 0.65) 0%, rgba(200, 235, 210, 0.5) 28%, rgba(168, 201, 176, 0.3) 52%, transparent 75%)',
            filter: 'blur(42px)',
          }}
        />

        {/* 3. Diagonal Light Beam Sweep (angling down from upper-right toward mid-left) */}
        <div
          className="absolute top-[22%] left-[64%] -translate-x-1/2 -translate-y-1/2 w-[60vw] max-w-[360px] h-[80vw] max-h-[480px] rotate-[30deg] rounded-full"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(168, 201, 176, 0.38) 0%, rgba(110, 160, 130, 0.16) 45%, transparent 72%)',
            filter: 'blur(58px)',
          }}
        />

        {/* 4. Smooth Bottom Scrim: Fades gently into pure pitch black behind text and controls */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(to bottom, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0.1) 22%, rgba(0,0,0,0) 42%, rgba(0,0,0,0.65) 68%, #000000 86%, #000000 100%)',
          }}
        />

        {/* 5. Subtle Photographic Studio Grain Overlay */}
        <div
          className="absolute inset-0 opacity-[0.035] pointer-events-none mix-blend-screen"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
          }}
        />
      </div>

      {/* Top-Left Header: Subtle, small "welcome to Fitbymacro" brand label in muted sage */}
      <header className="w-full pt-5 sm:pt-7 px-5 sm:px-8 lg:px-12 flex items-center justify-between z-20">
        <div className="flex items-center gap-2 text-xs sm:text-sm text-[#A8C9B0] font-medium tracking-wide">
          <BrandLogo size="xs" showGlow={false} />
          <span className="opacity-90 font-medium tracking-tight">welcome to Fitbymacro</span>
        </div>
      </header>

      {/* Center Section: Atmospheric breathing room showcasing the light aura */}
      <div className="flex-1 flex items-center justify-center py-6 px-4 z-10 pointer-events-none" />

      {/* Bottom Section: Typography & Swipe-Down Feature */}
      <div className="w-full px-5 sm:px-8 text-center z-20 pb-5 sm:pb-7">
        {/* Headline */}
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-black tracking-tight text-white leading-tight max-w-xl mx-auto">
          Build the body you’re working for.
        </h1>
        <p
          onClick={() => onOpenFunnel?.()}
          className="mt-2.5 text-xs sm:text-sm text-[#A8C9B0] font-medium tracking-wide cursor-pointer hover:text-white transition-colors"
        >
          Calculate My Macros
        </p>

        {/* Bottom Bar: Swipe Down Feature */}
        <div className="mt-5 pt-1">
          <button
            type="button"
            onClick={onExplore}
            className="group inline-flex flex-col items-center gap-1.5 text-[#A8C9B0] hover:text-white transition-all cursor-pointer"
            aria-label="Swipe down to explore the website"
          >
            <span className="text-[10px] sm:text-xs font-bold tracking-wider uppercase text-[#A8C9B0] group-hover:text-white transition-colors">
              Scroll or swipe to explore
            </span>
            <div className="w-8 h-8 rounded-full bg-white/5 border border-[#A8C9B0]/20 flex items-center justify-center group-hover:bg-[#A8C9B0]/20 group-hover:border-[#A8C9B0] transition-all animate-bounce shadow-sm">
              <ChevronDown className="w-4 h-4 text-[#A8C9B0] group-hover:text-white" />
            </div>
          </button>
        </div>
      </div>
    </section>
  );
};
