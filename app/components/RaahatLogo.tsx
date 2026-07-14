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
        {/* Radial green gradient for the glowing green center */}
        <radialGradient id="innerGreenGradient" cx="300" cy="280" r="140" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#3FE477" />
          <stop offset="70%" stopColor="#1DB554" />
          <stop offset="100%" stopColor="#117936" />
        </radialGradient>
        
        {/* Arching path for the blue semi-circular ribbon over the top */}
        <path id="topRibbonPath" d="M 120 280 A 180 180 0 0 1 480 280" fill="none" />
      </defs>

      {/* Solid white background circle to support clean presentation */}
      <circle cx="300" cy="300" r="285" fill="#FFFFFF" />

      {/* Wide blue semi-circular ribbon arching over the top */}
      <path 
        d="M 100 280 A 200 200 0 0 1 500 280" 
        stroke="#0B4DA2" 
        strokeWidth="60" 
        fill="none" 
        strokeLinecap="butt"
      />
      
      {/* Green gradient circular background */}
      <circle cx="300" cy="280" r="140" fill="url(#innerGreenGradient)" />
      
      {/* Bold white uppercase text along the blue arching ribbon */}
      <text fill="#FFFFFF" fontSize="30" fontWeight="900" fontFamily="system-ui, -apple-system, sans-serif" letterSpacing="5">
        <textPath href="#topRibbonPath" startOffset="50%" textAnchor="middle">
          RAAHAT HOSPITAL
        </textPath>
      </text>

      {/* Inside the green circle: two stylized blue abstract figures forming a heart */}
      {/* Left abstract human figure body */}
      <path 
        d="M 235 274 C 192 286, 172 338, 198 380 C 218 412, 252 420, 274 422 C 256 412, 238 385, 234 360 C 230 332, 245 304, 252 285 Z" 
        fill="#0B4DA2" 
        stroke="#FFFFFF" 
        strokeWidth="5" 
        strokeLinejoin="round" 
      />
      {/* Left abstract human figure head */}
      <circle cx="242" cy="248" r="15" fill="#0B4DA2" stroke="#FFFFFF" strokeWidth="4.5" />

      {/* Right abstract human figure body */}
      <path 
        d="M 292 248 C 334 240, 368 285, 362 334 C 356 380, 314 416, 274 412 C 292 402, 312 374, 308 338 C 304 302, 286 272, 276 250 Z" 
        fill="#0B4DA2" 
        stroke="#FFFFFF" 
        strokeWidth="5" 
        strokeLinejoin="round" 
      />
      {/* Right abstract human figure head */}
      <circle cx="324" cy="222" r="18" fill="#0B4DA2" stroke="#FFFFFF" strokeWidth="4.5" />

      {/* Integrated prominent red heartbeat (ECG) line running across the center */}
      {/* White background outline for contrast */}
      <path 
        d="M 160 372 L 200 372 Q 208 382, 216 360 T 224 372 L 268 372 L 274 400 L 282 220 L 290 425 L 298 372 L 340 372 Q 348 358, 356 384 T 364 372 L 440 372" 
        stroke="#FFFFFF" 
        strokeWidth="9" 
        strokeLinecap="round" 
        strokeLinejoin="round" 
      />
      {/* Red core line */}
      <path 
        d="M 160 372 L 200 372 Q 208 382, 216 360 T 224 372 L 268 372 L 274 400 L 282 220 L 290 425 L 298 372 L 340 372 Q 348 358, 356 384 T 364 372 L 440 372" 
        stroke="#E51C23" 
        strokeWidth="5" 
        strokeLinecap="round" 
        strokeLinejoin="round" 
      />

      {/* Green horizon line supporting the text "CARE 4 CURE" */}
      <line x1="160" y1="480" x2="440" y2="480" stroke="#1DB554" strokeWidth="6" strokeLinecap="round" />

      {/* "CARE 4 CURE" in dark blue capital letters on solid white background */}
      <text 
        x="300" 
        y="465" 
        fill="#0B4DA2" 
        fontSize="28" 
        fontWeight="900" 
        fontFamily="system-ui, -apple-system, sans-serif" 
        letterSpacing="6" 
        textAnchor="middle"
      >
        CARE 4 CURE
      </text>
    </svg>
  );
}
