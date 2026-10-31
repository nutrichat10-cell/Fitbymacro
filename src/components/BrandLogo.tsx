import React from 'react';

interface BrandLogoProps {
  className?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'auto' | 'light' | 'dark';
  mode?: 'wordmark' | 'icon' | 'banner';
  showGlow?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  className = '',
  size = 'md',
  variant = 'dark',
  mode = 'wordmark',
  showGlow = false,
}) => {
  // Transparent, tightly cropped brand logo assets (zero background box, zero multiply artifacts)
  const darkLogoSrc = '/assets/brand/fit_by_macro_logo_transparent.png';
  const lightLogoSrc = '/assets/brand/fit_by_macro_logo_light.png';
  const iconSrc = '/assets/brand/fit_by_macro_icon.png';
  const bannerLogoSrc = '/assets/aistudio/image_126d9b35.png';

  const logoSrc = variant === 'light' ? lightLogoSrc : darkLogoSrc;

  // Proportional heights for the elegant 3.1:1 horizontal wordmark
  const wordmarkSizeMap = {
    xs: 'h-6 sm:h-7',
    sm: 'h-7 sm:h-8',
    md: 'h-8 sm:h-9 md:h-10',
    lg: 'h-10 sm:h-12 md:h-14',
    xl: 'h-14 sm:h-16 md:h-20',
  };

  // Banner sizing for the artistic hero centerpiece logo
  const bannerSizeMap = {
    xs: 'max-h-12',
    sm: 'max-h-16',
    md: 'max-h-24 sm:max-h-32',
    lg: 'max-h-36 sm:max-h-48 md:max-h-56',
    xl: 'max-h-48 sm:max-h-64 md:max-h-72',
  };

  // Icon sizing for compact avatar circles (WhatsApp contact header and chat avatars)
  const iconSizeMap = {
    xs: 'w-6 h-6',
    sm: 'w-8 h-8',
    md: 'w-9 h-9',
    lg: 'w-12 h-12',
    xl: 'w-16 h-16',
  };

  if (mode === 'banner') {
    return (
      <div className={`inline-flex items-center justify-center shrink-0 select-none ${className}`}>
        <img
          src={bannerLogoSrc}
          alt="Fit by Macro"
          className={`w-auto object-contain select-none pointer-events-none drop-shadow-[0_4px_24px_rgba(27,62,9,0.08)] ${bannerSizeMap[size]}`}
          loading="eager"
        />
      </div>
    );
  }

  if (mode === 'icon') {
    return (
      <div
        className={`relative rounded-full overflow-hidden shrink-0 flex items-center justify-center bg-[#FAF8F5] border border-[#1B3E09]/15 shadow-2xs ${iconSizeMap[size]} ${
          showGlow ? 'ring-2 ring-[#1B3E09]/20' : ''
        } ${className}`}
      >
        <img
          src={iconSrc}
          alt="Fit by Macro"
          className="w-full h-full object-cover select-none pointer-events-none p-0.5"
          loading="eager"
        />
      </div>
    );
  }

  // Wordmark mode: completely native layout presence without background boxes or blending artifacts
  return (
    <div
      className={`inline-flex items-center shrink-0 select-none transition-transform duration-200 hover:scale-[1.02] active:scale-[0.99] ${className}`}
    >
      <img
        src={logoSrc}
        alt="Fit by Macro"
        className={`w-auto object-contain select-none pointer-events-none ${wordmarkSizeMap[size]}`}
        loading="eager"
        style={{
          aspectRatio: '1586 / 512',
        }}
      />
    </div>
  );
};

export default BrandLogo;
