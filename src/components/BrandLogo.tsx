import React from 'react';
import brandLogoSrc from '../assets/images/fitbymacro_brand_logo_1789842729656.jpg';

interface BrandLogoProps {
  className?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  showGlow?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  className = '',
  size = 'md',
  showGlow = true,
}) => {
  const sizeMap = {
    xs: 'w-6 h-6',
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16',
  };

  return (
    <div
      className={`relative rounded-full overflow-hidden shrink-0 flex items-center justify-center bg-black transition-transform duration-300 group-hover:scale-105 ${
        sizeMap[size]
      } ${
        showGlow
          ? 'ring-1 ring-emerald-400/80 shadow-md shadow-emerald-500/30'
          : 'ring-1 ring-white/20'
      } ${className}`}
    >
      <img
        src={brandLogoSrc}
        alt="Fitbymacro WhatsApp Nutrition Tracker"
        className="w-full h-full object-cover rounded-full select-none pointer-events-none"
        referrerPolicy="no-referrer"
        loading="eager"
      />
    </div>
  );
};

export default BrandLogo;
