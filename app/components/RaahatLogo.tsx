import React from 'react';

interface RaahatLogoProps {
  className?: string;
  size?: number;
}

export function RaahatLogo({ className = '', size }: RaahatLogoProps) {
  return (
    <svg 
      className={className}
      viewBox="0 0 600 600" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      style={size ? { width: size, height: size } : undefined}
    >
      <defs>
        {/* Radial green gradient centered to match the glowing green center of the reference image */}
        <radialGradient id="innerGreenGradient" cx="300" cy="270" r="132" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#3FE477" />
          <stop offset="60%" stopColor="#1DB554" />
          <stop offset="100%" stopColor="#117936" />
        </radialGradient>
        
        {/* Curved path for RAAHAT HOSPITAL text along the upper half of the blue ring */}
        <path id="topTextPath" d="M 145 270 A 155 155 0 0 1 455 270" fill="none" />
        
        {/* Curved path for CARE 4 CURE text inside the smile-curved ribbon */}
        <path id="ribbonTextPath" d="M 135 415 Q 300 470 465 415" fill="none" />
      </defs>

      {/* 1. Thick Royal Blue Circular Outer Ring */}
      <circle cx="300" cy="270" r="175" fill="#0B4DA2" />
      
      {/* 2. Inner Circle with Radial Green Gradient */}
      <circle cx="300" cy="270" r="132" fill="url(#innerGreenGradient)" />
      
      {/* 3. Text curved along the top ring */}
      <text fill="#FFFFFF" fontSize="35" fontWeight="900" fontFamily="system-ui, -apple-system, sans-serif" letterSpacing="5.5">
        <textPath href="#topTextPath" startOffset="50%" textAnchor="middle">
          RAAHAT HOSPITAL
        </textPath>
      </text>

      {/* 4. Blue heart-shaped icon formed by two abstract human figures in the center */}
      {/* Left abstract human figure body */}
      <path 
        d="M 235 254 C 192 266, 172 318, 198 360 C 218 392, 252 400, 274 402 C 256 392, 238 365, 234 340 C 230 312, 245 284, 252 265 Z" 
        fill="#0B4DA2" 
        stroke="#FFFFFF" 
        strokeWidth="5" 
        strokeLinejoin="round" 
      />
      {/* Left abstract human figure head */}
      <circle cx="242" cy="228" r="15" fill="#0B4DA2" stroke="#FFFFFF" strokeWidth="4.5" />

      {/* Right abstract human figure body */}
      <path 
        d="M 292 228 C 334 220, 368 265, 362 314 C 356 360, 314 396, 274 402 C 292 392, 312 364, 308 328 C 304 292, 286 262, 276 240 Z" 
        fill="#0B4DA2" 
        stroke="#FFFFFF" 
        strokeWidth="5" 
        strokeLinejoin="round" 
      />
      {/* Right abstract human figure head */}
      <circle cx="324" cy="202" r="18" fill="#0B4DA2" stroke="#FFFFFF" strokeWidth="4.5" />

      {/* 5. Red ECG heartbeat line running horizontally through the heart with white outline */}
      {/* White background line to create outline effect */}
      <path 
        d="M 120 362 L 170 362 Q 178 372, 186 350 T 194 362 L 268 362 L 274 390 L 282 210 L 290 415 L 298 362 L 340 362 Q 348 348, 356 374 T 364 362 L 480 362" 
        stroke="#FFFFFF" 
        strokeWidth="9" 
        strokeLinecap="round" 
        strokeLinejoin="round" 
      />
      {/* Red core line */}
      <path 
        d="M 120 362 L 170 362 Q 178 372, 186 350 T 194 362 L 268 362 L 274 390 L 282 210 L 290 415 L 298 362 L 340 362 Q 348 348, 356 374 T 364 362 L 480 362" 
        stroke="#E51C23" 
        strokeWidth="4.5" 
        strokeLinecap="round" 
        strokeLinejoin="round" 
      />

      {/* 6. Green curved swoosh underneath the ribbon following the smile curve */}
      <path 
        d="M 40 455 Q 300 515 560 455 Q 300 480 40 455 Z" 
        fill="#1DB554" 
      />

      {/* 7. White curved ribbon banner at the bottom containing "CARE 4 CURE" in blue serif uppercase letters */}
      {/* Ribbon end folds */}
      <path d="M 125 390 L 105 415 L 135 435 Z" fill="#FFFFFF" stroke="#0B4DA2" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M 475 390 L 495 415 L 465 435 Z" fill="#FFFFFF" stroke="#0B4DA2" strokeWidth="2.5" strokeLinejoin="round" />

      {/* Ribbon main face */}
      <path 
        d="M 125 390 Q 300 445 475 390 L 465 435 Q 300 490 135 435 Z" 
        fill="#FFFFFF" 
        stroke="#0B4DA2" 
        strokeWidth="2.5" 
        strokeLinejoin="round"
      />
      
      {/* Serif Blue uppercase text curved along the ribbon path */}
      <text fill="#0B4DA2" fontSize="24" fontWeight="900" fontFamily="Georgia, serif" letterSpacing="4">
        <textPath href="#ribbonTextPath" startOffset="50%" textAnchor="middle">
          CARE 4 CURE
        </textPath>
      </text>
    </svg>
  );
}
