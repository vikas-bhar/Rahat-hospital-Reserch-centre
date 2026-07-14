import React from 'react';
import Image from 'next/image';

interface RaahatLogoProps {
  className?: string;
  size?: number;
}

export function RaahatLogo({ className = '', size }: RaahatLogoProps) {
  const widthHeight = size || 120;
  return (
    <Image 
      src="/logo.svg" 
      alt="Raahat Hospital Logo" 
      className={`object-contain ${className}`}
      width={widthHeight}
      height={widthHeight}
      priority
    />
  );
}


