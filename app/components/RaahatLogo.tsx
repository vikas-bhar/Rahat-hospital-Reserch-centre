import React from 'react';
import Image from 'next/image';
import raahatLogoImg from '../../src/assets/images/raahat_medical_logo_1783931445903.jpg';

interface RaahatLogoProps {
  className?: string;
  size?: number;
}

export function RaahatLogo({ className = '', size = 50 }: RaahatLogoProps) {
  return (
    <div 
      className={`${className} relative overflow-hidden flex items-center justify-center`}
      style={{ width: size, height: size }}
    >
      <Image
        src={raahatLogoImg}
        alt="Raahat Hospital Logo"
        fill
        className="object-contain"
        referrerPolicy="no-referrer"
        placeholder="blur"
      />
    </div>
  );
}

