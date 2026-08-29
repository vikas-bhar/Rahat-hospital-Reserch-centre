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
    if (!db) return;
    const unsub = onSnapshot(doc(db, 'site_settings', 'logo'), (doc) => {
        if (doc.exists()) {
            setLogoUrl(doc.data().logoUrl);
        }
    }, (error) => {
        console.warn("Firestore logo subscription failed.", error);
    });
    return () => unsub();
  }, []);

  const src = logoUrl || "https://i.ibb.co/0VjzQJJv/Whats-App-Image-2026-07-12-at-23-44-59.jpg";

  return (
    <img 
      src={src} 
      alt="Raahat Hospital Logo" 
      className={`object-contain w-[111px] ${className}`}
      width={111}
      height={widthHeight}
    />
  );
}


