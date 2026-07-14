'use client'

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { db } from '../../lib/firebase';
import { doc, onSnapshot } from 'firebase/firestore';

interface RaahatLogoProps {
  className?: string;
  size?: number;
}

export function RaahatLogo({ className = '', size }: RaahatLogoProps) {
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const widthHeight = size || 120;

  // Validate the URL: it should start with '/', 'http', or 'https' to be valid for next/image
  const isValidUrl = logoUrl && (logoUrl.startsWith('/') || logoUrl.startsWith('http'));

  useEffect(() => {
    const unsub = onSnapshot(doc(db, 'site_settings', 'logo'), (doc) => {
        if (doc.exists()) {
            setLogoUrl(doc.data().logoUrl);
        }
    });
    return () => unsub();
  }, []);

  return (
    <Image 
      src={isValidUrl ? logoUrl! : "/logo.svg"} 
      alt="Raahat Hospital Logo" 
      className={`object-contain ${className}`}
      width={widthHeight}
      height={widthHeight}
      priority
    />
  );
}


