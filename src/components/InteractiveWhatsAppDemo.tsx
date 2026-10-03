import React from 'react';
import {
  Camera,
  Send,
  CheckCheck,
  Smile,
  Flame,
  ArrowLeft,
} from 'lucide-react';
import { BrandLogo } from './BrandLogo';

export const InteractiveWhatsAppDemo: React.FC = () => {
  return (
    <div
      className="relative mx-auto max-w-[330px] sm:max-w-[360px] w-full select-none"
      id="interactive-whatsapp-phone-container"
    >
      {/* Soft ambient moss glow */}
      <div className="absolute -inset-2 bg-[#EBF3EC] rounded-[44px] blur-xl -z-10 pointer-events-none" />

      {/* MINIMALISTIC REALISTIC SMARTPHONE FRAME - Thin sleek floating line contour */}
      <div className="bg-[#FFFFFF] p-2 rounded-[38px] sm:rounded-[42px] shadow-[0_16px_40px_-15px_rgba(27,62,9,0.08)] border border-[#1B3E09]/[0.06] relative">
        {/* Sleek Minimalist Screen Container */}
        <div className="bg-[#F9FBF9] rounded-[30px] sm:rounded-[34px] overflow-hidden flex flex-col relative border border-[#1B3E09]/[0.06]">
          
          {/* MINIMALIST STATUS BAR (09:41, battery) */}
          <div className="pt-2 px-5 pb-1 flex items-center justify-between text-[#1B3E09] text-[10px] font-semibold tracking-tight z-30 shrink-0 bg-[#FFFFFF]">
            <span className="font-bold text-[#1B3E09]">09:41</span>
            
            {/* Minimalist punch-hole camera */}
            <div className="w-2.5 h-2.5 rounded-full bg-[#1B3E09] mx-auto" />

            <div className="flex items-center gap-1.5">
              <span className="text-[9px] font-bold text-[#1B3E09]/60">5G</span>
              <div className="w-3.5 h-2 border border-[#1B3E09]/40 rounded-[2px] p-[1px] flex items-center">
                <div className="w-full h-full bg-[#1B3E09] rounded-[0.5px]" />
              </div>
            </div>
          </div>

          {/* MINIMALIST WHATSAPP TOP BAR */}
          <div className="bg-[#FFFFFF] text-[#1B3E09] px-3.5 py-2 flex items-center justify-between shadow-xs z-30 shrink-0 border-b border-[#1B3E09]/[0.06]">
            <div className="flex items-center gap-2">
              <ArrowLeft className="w-3.5 h-3.5 text-[#1B3E09]/70" />

              {/* FitByMacro Avatar */}
              <div className="w-7 h-7 rounded-full bg-[#EBF3EC] border border-[#1B3E09]/[0.06] overflow-hidden flex items-center justify-center">
                <BrandLogo size="xs" showGlow={false} />
              </div>

              {/* Name & Subtitle - No mention of the word AI */}
              <div className="flex flex-col">
                <div className="flex items-center gap-1">
                  <span className="font-bold text-xs leading-none text-[#1B3E09]">
                    FitByMacro
                  </span>
                  <span className="w-3 h-3 rounded-full bg-[#1B3E09] flex items-center justify-center text-[7px] font-black text-[#EBF3EC]">
                    ✓
                  </span>
                </div>
                <span className="text-[9.5px] text-[#1B3E09] font-medium leading-tight mt-0.5">
                  Verified Nutritionist
                </span>
              </div>
            </div>
          </div>

          {/* CHAT MESSAGES - Static Clean Photo Style (No Loading, No Swiping Needed) */}
          <div className="p-3 flex flex-col space-y-2.5 text-xs">
            
            {/* 1. USER SENDS MEAL */}
            <div className="flex justify-end">
              <div className="bg-[#EBF3EC] text-[#1B3E09] rounded-2xl rounded-tr-xs p-2 shadow-xs border border-[#1B3E09]/[0.06] flex items-center gap-2 max-w-[88%]">
                <img
                  src="https://images.unsplash.com/photo-1525351484163-7529414344d8?auto=format&fit=crop&w=260&q=80"
                  alt="2 eggs and avocado"
                  referrerPolicy="no-referrer"
                  className="w-12 h-12 rounded-xl object-cover shrink-0 border border-[#1B3E09]/[0.06]"
                  loading="lazy"
                />
                <div className="pr-1">
                  <p className="text-xs font-bold text-[#1B3E09] leading-tight">
                    2 eggs + ½ avocado
                  </p>
                  <div className="flex items-center gap-1 text-[8.5px] text-[#1B3E09]/60 mt-1 justify-end">
                    <span>12:42</span>
                    <CheckCheck className="w-3 h-3 text-[#1B3E09]" />
                  </div>
                </div>
              </div>
            </div>

            {/* 2. FITBYMACRO NUTRITION RESULTS CARD (Static, Clean, Clear Hierarchy) */}
            <div className="flex justify-start">
              <div className="w-full bg-[#FFFFFF] text-[#1B3E09] rounded-2xl rounded-tl-xs p-2.5 shadow-sm border border-[#1B3E09]/[0.06] space-y-2">
                
                {/* Visual Priority 1: CALORIES (Strongest Element) */}
                <div className="bg-[#EBF3EC] rounded-xl px-2.5 py-1.5 border border-[#1B3E09]/[0.06] flex items-center justify-between">
                  <div>
                    <div className="text-[9px] font-black uppercase tracking-wider text-[#1B3E09]">
                      Total Calories
                    </div>
                    <div className="flex items-baseline gap-1">
                      <span className="text-2xl sm:text-3xl font-black font-mono tracking-tight text-[#1B3E09]">
                        390
                      </span>
                      <span className="text-xs font-bold text-[#1B3E09] uppercase">kcal</span>
                    </div>
                  </div>

                  <div className="w-7 h-7 rounded-lg bg-[#1B3E09] flex items-center justify-center text-[#EBF3EC]">
                    <Flame className="w-4 h-4 fill-[#EBF3EC]/20 text-[#EBF3EC]" />
                  </div>
                </div>

                {/* Visual Priority 2: DAILY CALORIE TRACKING */}
                <div className="bg-[#F9FBF9] rounded-xl px-2.5 py-1.5 border border-[#1B3E09]/[0.06] space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[10px] font-bold text-[#1B3E09]/75">
                      Daily Calorie Budget
                    </span>
                    <span className="font-mono font-black text-[#1B3E09] text-xs">
                      1,610 kcal remaining
                    </span>
                  </div>

                  {/* Simple Daily Progress Bar: 390 / 2,000 */}
                  <div className="w-full bg-[#EBF3EC] h-2 rounded-full overflow-hidden border border-[#1B3E09]/[0.04]">
                    <div
                      className="bg-[#1B3E09] h-full rounded-full"
                      style={{ width: `${(390 / 2000) * 100}%` }}
                    />
                  </div>

                  <div className="flex justify-between items-center text-[9px] font-mono text-[#1B3E09]/60">
                    <span>390 consumed</span>
                    <span className="font-semibold text-[#1B3E09]">2,000 kcal goal</span>
                  </div>
                </div>

                {/* Visual Priority 3: MACRONUTRIENT ROW */}
                <div className="grid grid-cols-3 gap-1 text-center">
                  <div className="bg-[#EBF3EC] border border-[#1B3E09]/[0.06] rounded-lg py-1 px-0.5">
                    <div className="text-[9px] font-semibold text-[#1B3E09] uppercase">Protein</div>
                    <div className="text-xs font-black font-mono text-[#1B3E09]">18g</div>
                  </div>
                  <div className="bg-[#EBF3EC]/60 border border-[#1B3E09]/[0.06] rounded-lg py-1 px-0.5">
                    <div className="text-[9px] font-semibold text-[#1B3E09]/80 uppercase">Carbs</div>
                    <div className="text-xs font-black font-mono text-[#1B3E09]">12g</div>
                  </div>
                  <div className="bg-[#EBF3EC]/40 border border-[#1B3E09]/[0.06] rounded-lg py-1 px-0.5">
                    <div className="text-[9px] font-semibold text-[#1B3E09]/80 uppercase">Fat</div>
                    <div className="text-xs font-black font-mono text-[#1B3E09]">29g</div>
                  </div>
                </div>

                {/* Visual Priority 4: SHORT NUTRITIONAL EXPLANATION */}
                <div className="bg-[#F9FBF9] rounded-lg p-2 border border-[#1B3E09]/[0.06] space-y-1 text-left text-[10px] leading-tight text-[#1B3E09]/80">
                  <div>
                    <strong className="text-[#1B3E09]">Protein (18g)</strong> — Supports muscle and helps keep you full.
                  </div>
                  <div>
                    <strong className="text-[#1B3E09]">Carbs (12g)</strong> — Provides energy for your body.
                  </div>
                  <div>
                    <strong className="text-[#1B3E09]">Fat (29g)</strong> — Supports hormones and nutrient absorption.
                  </div>
                </div>

                {/* Timestamp */}
                <div className="flex items-center justify-end text-[8.5px] text-[#1B3E09]/60">
                  <span className="font-mono">12:43</span>
                </div>
              </div>
            </div>
          </div>

          {/* MINIMALIST BOTTOM INPUT BAR */}
          <div className="bg-[#FFFFFF] px-2.5 py-2 flex items-center gap-1.5 z-30 shrink-0 border-t border-[#1B3E09]/[0.06]">
            <div className="flex-1 bg-[#F9FBF9] rounded-full px-2.5 py-1 flex items-center gap-1.5 text-[#1B3E09]/60 border border-[#1B3E09]/[0.06]">
              <Smile className="w-3.5 h-3.5 text-[#1B3E09]/60" />
              <input
                type="text"
                readOnly
                placeholder="Type a message…"
                className="flex-1 bg-transparent text-[#1B3E09] placeholder-[#1B3E09]/40 text-[11px] focus:outline-none select-none font-medium"
              />
              <Camera className="w-3.5 h-3.5 text-[#1B3E09]/60" />
            </div>

            <div className="w-7 h-7 rounded-full bg-[#1B3E09] text-[#EBF3EC] flex items-center justify-center shrink-0 shadow-xs">
              <Send className="w-3 h-3 ml-0.5 fill-[#EBF3EC]" />
            </div>
          </div>

          {/* Innovative Realistic Phone Very Thin Floating Line */}
          <div className="bg-[#FFFFFF] pb-2 pt-0.5 flex justify-center z-30">
            <div className="w-24 h-[1px] bg-[#1B3E09]/20 rounded-full" />
          </div>
        </div>
      </div>
    </div>
  );
};
