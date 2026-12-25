import { useState } from 'react';
import { BRAND } from '../data/siteData';

interface BrandLogoProps {
  variant?: 'hero' | 'navbar' | 'footer' | 'about';
  className?: string;
}

export function BrandLogo({ variant = 'hero', className = '' }: BrandLogoProps) {
  const [failed, setFailed] = useState(false);

  const renderIcon = (sizeClass: string, frameClass: string) => {
    if (failed) {
      return (
        <div
          aria-hidden="true"
          data-fixed-dark="true"
          className={`flex shrink-0 items-center justify-center rounded-lg border border-theme-border bg-[#0d111d] font-display font-bold text-[#21C5E8] ${sizeClass}`}
        >
          D
        </div>
      );
    }

    return (
      <div
        className={`relative shrink-0 overflow-hidden bg-[#0d111d] ${sizeClass} ${frameClass}`}
      >
        <img
          src={BRAND.iconSrc}
          alt="DEEP TECHNOLOGIES D symbol"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="h-full w-full object-contain"
        />
      </div>
    );
  };

  if (variant === 'navbar') {
    return (
      <div className={`flex shrink-0 items-center gap-2.5 sm:gap-3 ${className}`}>
        {renderIcon('h-9 w-9 sm:h-10 sm:w-10', 'rounded-lg border border-theme-border')}
        <div className="flex flex-col justify-center leading-none">
          <span className="font-display text-[13px] font-bold tracking-[0.06em] whitespace-nowrap text-theme-heading sm:text-[15px]">
            DEEP <span className="font-semibold text-theme-secondary">TECHNOLOGIES</span>
          </span>
          <span className="mt-1 text-[8px] font-medium tracking-[0.16em] whitespace-nowrap text-theme-secondary sm:text-[9px]">
            {BRAND.tagline}
          </span>
        </div>
      </div>
    );
  }

  if (variant === 'footer') {
    return (
      <div className={`flex items-center gap-3.5 ${className}`}>
        {renderIcon('h-12 w-12', 'rounded-xl border border-theme-border')}
        <div className="flex flex-col justify-center leading-none">
          <span className="font-display text-base font-bold tracking-[0.06em] whitespace-nowrap text-theme-heading">
            DEEP <span className="font-semibold text-theme-secondary">TECHNOLOGIES</span>
          </span>
          <span className="mt-1.5 text-[10px] font-medium tracking-[0.18em] whitespace-nowrap text-theme-secondary">
            {BRAND.tagline}
          </span>
        </div>
      </div>
    );
  }

  if (variant === 'about') {
    return (
      <div
        data-fixed-dark="true"
        className={`flex w-full items-center gap-5 rounded-2xl border border-[#243247] bg-[#0d111d] p-6 sm:gap-6 sm:p-8 shadow-[0_20px_60px_-24px_rgba(22,139,255,0.22)] ${className}`}
      >
        {renderIcon('h-16 w-16 sm:h-20 sm:w-20', 'rounded-xl')}
        <div className="min-w-0 flex-1">
          <p className="font-display text-xl font-bold leading-tight tracking-[0.04em] text-white sm:text-2xl lg:text-[26px]">
            DEEP <span className="font-semibold text-[#C8D2DF]">TECHNOLOGIES</span>
          </p>
          <p className="mt-2 text-[11px] font-medium tracking-[0.18em] text-[#C8D2DF]/80 sm:text-xs">
            {BRAND.tagline}
          </p>
        </div>
      </div>
    );
  }

  // Hero showcase badge — intentionally dark plaque preserving original brand symbol presentation
  return (
    <div
      data-fixed-dark="true"
      className={`relative flex w-full flex-row items-center gap-5 rounded-2xl border border-[#243247] bg-[#0d111d] p-6 sm:gap-7 sm:p-8 lg:p-9 shadow-[0_24px_80px_-24px_rgba(22,139,255,0.3)] ${className}`}
    >
      {renderIcon('h-16 w-16 sm:h-24 sm:w-24', 'rounded-xl')}
      <div className="min-w-0 flex-1">
        <p className="font-display text-xl font-bold leading-tight tracking-[0.05em] text-white sm:text-2xl xl:text-[28px]">
          DEEP <span className="font-semibold text-[#C8D2DF]">TECHNOLOGIES</span>
        </p>
        <p className="mt-2.5 text-[10px] font-medium tracking-[0.18em] text-[#C8D2DF]/80 sm:text-[11px] xl:text-xs">
          {BRAND.tagline}
        </p>
        <div
          aria-hidden="true"
          className="mt-4 h-px w-20 bg-gradient-to-r from-[#168BFF] via-[#21C5E8] to-transparent"
        />
      </div>
    </div>
  );
}
