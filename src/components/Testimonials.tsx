import React from 'react';
import { Star, CheckCircle2, Trophy, Flame, Sparkles } from 'lucide-react';
import { TESTIMONIALS } from '../data/content';

export const Testimonials: React.FC = () => {
  return (
    <section id="testimonials" className="py-20 bg-[#F9FBF9] border-b border-[#1B3E09]/[0.06]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EBF3EC] text-[#1B3E09] text-xs font-bold uppercase tracking-wider border border-[#1B3E09]/[0.06]">
            <Sparkles className="w-3.5 h-3.5 text-[#1B3E09]" />
            <span>Real Results & Stories</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-[#1B3E09]">
            <span>Loved by Busy Professionals,</span>{' '}
            <span className="text-[#1B3E09] underline decoration-[#1B3E09]/30">Parents & Athletes</span>
          </h2>
          <p className="text-base sm:text-lg text-[#1B3E09]/75 font-medium leading-relaxed">
            See how everyday people transformed their relationship with nutrition when logging became effortless.
          </p>
        </div>

        {/* Highlight Stats Bar */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-14">
          <div className="bg-white rounded-2xl p-5 border border-[#1B3E09]/[0.06] text-center shadow-[0_4px_20px_rgba(27,62,9,0.02)]">
            <div className="text-2xl sm:text-3xl font-black text-[#1B3E09] font-mono">94%</div>
            <div className="text-xs sm:text-sm text-[#1B3E09]/70 font-medium mt-1">30-day logging streak retention</div>
          </div>
          <div className="bg-white rounded-2xl p-5 border border-[#1B3E09]/[0.06] text-center shadow-[0_4px_20px_rgba(27,62,9,0.02)]">
            <div className="text-2xl sm:text-3xl font-black text-[#1B3E09] font-mono">3.8x</div>
            <div className="text-xs sm:text-sm text-[#1B3E09]/70 font-medium mt-1">Higher adherence vs apps</div>
          </div>
          <div className="bg-white rounded-2xl p-5 border border-[#1B3E09]/[0.06] text-center shadow-[0_4px_20px_rgba(27,62,9,0.02)]">
            <div className="text-2xl sm:text-3xl font-black text-[#1B3E09] font-mono">3 Sec</div>
            <div className="text-xs sm:text-sm text-[#1B3E09]/70 font-medium mt-1">Average time to log a meal</div>
          </div>
          <div className="bg-white rounded-2xl p-5 border border-[#1B3E09]/[0.06] text-center shadow-[0_4px_20px_rgba(27,62,9,0.02)]">
            <div className="text-2xl sm:text-3xl font-black text-[#1B3E09] font-mono">4.9 ★</div>
            <div className="text-xs sm:text-sm text-[#1B3E09]/70 font-medium mt-1">From 850+ active members</div>
          </div>
        </div>

        {/* Testimonials Grid (3-4 reviews) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {TESTIMONIALS.map((t) => (
            <div
              key={t.id}
              className="bg-white rounded-3xl p-6 sm:p-8 border border-[#1B3E09]/[0.06] shadow-[0_4px_24px_rgba(27,62,9,0.03)] hover:border-[#1B3E09]/15 hover:shadow-[0_8px_30px_rgba(27,62,9,0.06)] transition-all flex flex-col justify-between group"
            >
              <div>
                {/* Result Pill & Rating */}
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EBF3EC] text-[#1B3E09] text-xs font-bold border border-[#1B3E09]/[0.06]">
                    <Trophy className="w-3.5 h-3.5 text-[#1B3E09]" />
                    <span>{t.result}</span>
                  </span>
                  <div className="flex items-center gap-1">
                    {[...Array(t.rating)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-amber-500 text-amber-500" />
                    ))}
                  </div>
                </div>

                {/* Quote */}
                <p className="text-[#1B3E09] text-sm sm:text-base leading-relaxed mb-6 font-medium">
                  "{t.quote}"
                </p>
              </div>

              {/* Author Info */}
              <div className="pt-4 border-t border-[#1B3E09]/[0.06] flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <img
                    src={t.avatar}
                    alt={t.name}
                    className="w-11 h-11 rounded-full object-cover border border-[#1B3E09]/[0.08]"
                  />
                  <div>
                    <div className="font-bold text-[#1B3E09] text-sm flex items-center gap-1.5">
                      <span>{t.name}</span>
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#1B3E09]" />
                    </div>
                    <div className="text-xs text-[#1B3E09]/60">{t.highlightTag} • {t.location}</div>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[11px] font-mono text-[#1B3E09] bg-[#EBF3EC] px-2.5 py-1 rounded-md border border-[#1B3E09]/[0.06] font-bold">
                    🔥 {t.streakDays}d streak
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
