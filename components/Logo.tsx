export function Logo({ className = "w-32" }: { className?: string }) {
  return (
    <svg viewBox="0 0 200 160" className={className} xmlns="http://www.w3.org/2000/svg">
      <defs>
        <path id="arch-path" d="M 25,120 A 75,75 0 0,1 175,120" fill="transparent" />
      </defs>
      
      {/* Blue Top Arch */}
      <path d="M 10,120 A 90,90 0 0,1 190,120 L 165,120 A 65,65 0 0,0 35,120 Z" fill="#293b8f" />
      
      {/* Arch Text */}
      <text fill="white" fontSize="20" fontWeight="bold" letterSpacing="1">
        <textPath href="#arch-path" startOffset="50%" textAnchor="middle" dominantBaseline="middle">
          RAAHAT HOSPITAL
        </textPath>
      </text>
      
      {/* Green Circle Background */}
      <circle cx="100" cy="85" r="45" fill="#16a34a" />
      
      {/* Blue Heart/Figures */}
      <path d="M 100,120 C 70,100 65,75 80,65 C 90,60 100,75 100,75 C 100,75 110,60 120,65 C 135,75 130,100 100,120 Z" fill="none" stroke="#293b8f" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="78" cy="55" r="7" fill="#293b8f" />
      <circle cx="122" cy="50" r="9" fill="#293b8f" />
      
      {/* Red Heartbeat Line */}
      <path d="M 30,105 L 75,105 L 85,85 L 100,130 L 110,95 L 120,110 L 130,105 L 170,105" fill="none" stroke="#dc2626" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      
      {/* Bottom curved lines */}
      <path d="M 30,135 Q 100,125 170,135" fill="none" stroke="#16a34a" strokeWidth="2" />
      
      {/* Bottom Text */}
      <text x="100" y="152" fill="#293b8f" fontSize="16" fontWeight="bold" textAnchor="middle" letterSpacing="1" fontFamily="sans-serif">
        CARE 4 CURE
      </text>
      
      <path d="M 60,158 Q 100,154 140,158" fill="none" stroke="#293b8f" strokeWidth="2" />
    </svg>
  );
}
