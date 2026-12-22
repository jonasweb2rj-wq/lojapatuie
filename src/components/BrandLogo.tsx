import React from 'react';

interface BrandLogoProps {
  tone?: 'dark' | 'light' | 'bordeaux';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  tone = 'dark',
  size = 'md',
  className = '',
}) => {
  const colorClass =
    tone === 'light'
      ? 'text-[#FAF8F5]'
      : tone === 'bordeaux'
      ? 'text-[#5C0A0A]'
      : 'text-[#161110]';

  const subColorClass =
    tone === 'light'
      ? 'text-[#E8D5B0]'
      : tone === 'bordeaux'
      ? 'text-[#8C6E45]'
      : 'text-[#8C6E45]';

  const mainSize =
    size === 'sm'
      ? 'text-xl leading-none tracking-[0.06em]'
      : size === 'lg'
      ? 'text-4xl md:text-5xl leading-none tracking-[0.06em]'
      : 'text-[26px] leading-none tracking-[0.08em]';

  const subSize =
    size === 'sm'
      ? 'text-[8px] tracking-[0.38em] mt-1'
      : size === 'lg'
      ? 'text-[11px] tracking-[0.48em] mt-2'
      : 'text-[9px] tracking-[0.42em] mt-1';

  return (
    <span className={`inline-flex flex-col items-center select-none whitespace-nowrap shrink-0 ${className}`}>
      <span className={`font-serif font-medium ${mainSize} ${colorClass}`}>
        Pantiê
      </span>
      <span className={`font-sans uppercase font-normal ${subSize} ${subColorClass} pl-[0.42em]`}>
        Lingerie
      </span>
    </span>
  );
};
