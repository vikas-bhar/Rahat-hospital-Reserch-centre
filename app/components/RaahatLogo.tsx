import React from 'react';

interface RaahatLogoProps {
  className?: string;
  size?: number;
}

export function RaahatLogo({ className = '', size = 50 }: RaahatLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 240 240"
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        {/* Gradients */}
        <radialGradient id="greenBg" cx="50%" cy="50%" r="50%" fx="45%" fy="45%">
          <stop offset="0%" stopColor="#4ade80" />
          <stop offset="60%" stopColor="#22c55e" />
          <stop offset="100%" stopColor="#15803d" />
        </radialGradient>
        <linearGradient id="blueRing" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#1d4ed8" />
          <stop offset="50%" stopColor="#1e40af" />
          <stop offset="100%" stopColor="#172554" />
        </linearGradient>
        
        {/* Curved path for RAAHAT HOSPITAL */}
        {/* Center (120, 115), radius of 80 */}
        <path
          id="raahatTextPath"
          d="M 38 115 A 82 82 0 0 1 202 115"
          fill="none"
        />
        {/* Curved path for CARE 4 CURE */}
        <path
          id="care4CureTextPath"
          d="M 45 155 A 85 85 0 0 0 195 155"
          fill="none"
        />
      </defs>

      {/* Main Blue Ring */}
      <circle cx="120" cy="115" r="95" fill="url(#blueRing)" />
      
      {/* Inner White separating ring */}
      <circle cx="120" cy="115" r="77" fill="white" />
      
      {/* Inner Green Gradient Circle */}
      <circle cx="120" cy="115" r="73" fill="url(#greenBg)" />

      {/* "RAAHAT HOSPITAL" Curved text on top of blue ring */}
      <text className="font-sans font-black tracking-widest text-[16.5px]">
        <textPath href="#raahatTextPath" startOffset="50%" textAnchor="middle" fill="white">
          RAAHAT HOSPITAL
        </textPath>
      </text>

      {/* Dual Human figures forming a Heart */}
      {/* Left blue figure */}
      <circle cx="100" cy="85" r="9" fill="#1e40af" />
      <path
        d="M 100 97 C 82 101, 74 122, 94 141 C 103 150, 114 158, 120 163 C 117 155, 110 144, 110 136 C 110 123, 107 106, 100 97 Z"
        fill="#1e40af"
      />

      {/* Right blue figure */}
      <circle cx="140" cy="85" r="9" fill="#1e40af" />
      <path
        d="M 140 97 C 158 101, 166 122, 146 141 C 137 150, 126 158, 120 163 C 123 155, 130 144, 130 136 C 130 123, 133 106, 140 97 Z"
        fill="#1e40af"
      />

      {/* Red ECG pulse line running horizontally */}
      <path
        d="M 38 140 L 78 140 L 83 140 L 89 132 L 95 148 L 101 140 L 111 140 L 116 112 L 122 168 L 128 140 L 138 140 L 144 133 L 150 147 L 156 140 L 202 140"
        stroke="#ef4444"
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />

      {/* Horizon green landscape arc covering bottom part of blue circle */}
      <path
        d="M 10 185 C 60 162, 180 162, 230 185 C 240 215, 210 215, 200 215 C 160 188, 80 188, 40 215 C 30 215, 0 215, 10 185 Z"
        fill="#22c55e"
      />
      
      {/* Dynamic green grass horizon line stroke */}
      <path
        d="M 10 185 C 60 162, 180 162, 230 185"
        stroke="#16a34a"
        strokeWidth="3.5"
        fill="none"
      />

      {/* Text "CARE 4 CURE" written underneath in blue */}
      <text x="120" y="215" textAnchor="middle" className="font-sans font-extrabold tracking-widest text-[19px]" fill="#1e40af">
        CARE 4 CURE
      </text>
    </svg>
  );
}
