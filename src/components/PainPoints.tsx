import React from 'react';
import { Scale, Utensils, MessageSquare, Sparkles } from 'lucide-react';

interface PainPointsProps {
  onOpenFunnel?: () => void;
}

export const PainPoints: React.FC<PainPointsProps> = () => {
  const benefits = [
    {
      title: 'No searching large food databases or scanning barcodes',
      description:
        'Stop scrolling through 50 duplicate entries or hunting for barcodes. Just send a photo, voice note, or text describing what was on your plate.',
      icon: Utensils,
      highlight: 'Zero Barcode Scanning',
    },
    {
      title: 'No weighing every single gram on a food scale',
      description:
        'You do not need a digital scale in your kitchen or restaurant. Fitbymacro estimates realistic portions and macros so you stay consistent without obsessive measuring.',
      icon: Scale,
      highlight: 'Zero Food Scales',
    },
    {
      title: 'Lives in WhatsApp — no separate app to forget',
      description:
        'Most tracking apps get abandoned after two weeks. Fitbymacro lives right inside WhatsApp, the app you already open every single day.',
      icon: MessageSquare,
      highlight: 'Already in Your Pocket',
    },
  ];

  return (
    <section id="benefits" className="py-20 bg-[#F9FBF9] border-b border-[#1B3E09]/[0.06]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EBF3EC] text-[#1B3E09] text-xs font-bold uppercase tracking-wider border border-[#1B3E09]/[0.06]">
            <Sparkles className="w-3.5 h-3.5 text-[#1B3E09]" />
            <span>The Difference</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-black tracking-tight text-[#1B3E09]">
            <span>Why Tracking with Fitbymacro</span>{' '}
            <span className="text-[#1B3E09] underline decoration-[#1B3E09]/30">is Easier</span>
          </h2>
          <p className="text-base sm:text-lg text-[#1B3E09]/75 font-medium leading-relaxed">
            Traditional calorie apps fail because logging every meal is an exhausting chore. Fitbymacro removes the friction entirely.
          </p>
        </div>

        {/* 3 Main Pillar Benefit Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
          {benefits.map((benefit, i) => {
            const IconComp = benefit.icon;
            return (
              <div
                key={i}
                className="bg-white rounded-3xl p-7 sm:p-8 border border-[#1B3E09]/[0.06] shadow-[0_4px_24px_rgba(27,62,9,0.03)] hover:border-[#1B3E09]/15 hover:shadow-[0_8px_30px_rgba(27,62,9,0.06)] transition-all flex flex-col justify-between group"
              >
                <div>
                  <div className="w-12 h-12 rounded-2xl bg-[#EBF3EC] border border-[#1B3E09]/[0.06] flex items-center justify-center text-[#1B3E09] mb-6 group-hover:scale-105 transition-transform">
                    <IconComp className="w-5 h-5 text-[#1B3E09]" />
                  </div>
                  <span className="text-xs font-bold text-[#1B3E09]/70 uppercase tracking-wider">
                    {benefit.highlight}
                  </span>
                  <h3 className="text-lg font-black text-[#1B3E09] mt-1.5 mb-3 leading-snug">
                    {benefit.title}
                  </h3>
                  <p className="text-[#1B3E09]/75 text-sm leading-relaxed font-medium">
                    {benefit.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
