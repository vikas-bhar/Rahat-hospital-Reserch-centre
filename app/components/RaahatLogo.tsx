/* eslint-disable @next/next/no-img-element */
'use client'

import React, { useState, useEffect } from 'react';
import { db } from '../../lib/firebase';
import { doc, onSnapshot } from 'firebase/firestore';

interface RaahatLogoProps {
  className?: string;
  size?: number;
}

export function RaahatLogo({ className = '', size }: RaahatLogoProps) {
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const widthHeight = size || 120;

  useEffect(() => {
    const unsub = onSnapshot(doc(db, 'site_settings', 'logo'), (doc) => {
        if (doc.exists()) {
            setLogoUrl(doc.data().logoUrl);
        }
    });
    return () => unsub();
  }, []);

  const src = logoUrl || "/logo.svg";

  return (
    <img 
      src={src} 
      alt="Raahat Hospital Logo" 
      className={`object-contain ${className}`}
      width={widthHeight}
      height={widthHeight}
    />
  );
}


