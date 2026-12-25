'use client';

interface BrandLogoProps {
  size?: number;
  className?: string;
}

export function BrandLogo({ size = 36, className = '' }: BrandLogoProps) {
  return (
    <img
      src="/cadence-logo.jpg"
      alt="Cadence"
      width={size}
      height={size}
      className={`block shrink-0 rounded-xl object-cover ${className}`}
      style={{ width: size, height: size }}
    />
  );
}