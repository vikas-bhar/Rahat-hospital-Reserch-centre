import React, { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { doc, onSnapshot } from 'firebase/firestore';
import { getDirectImageUrl } from '../lib/doctors';

interface RaahatLogoProps {
  className?: string;
  size?: number;
}

export function RaahatLogo({ className = '', size }: RaahatLogoProps) {
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const widthHeight = size || 120;

  useEffect(() => {
    if (!db) return;
    const unsub = onSnapshot(doc(db, 'site_settings', 'logo'), (docSnap) => {
        if (docSnap.exists()) {
            const rawUrl = docSnap.data().logoUrl;
            setLogoUrl(rawUrl ? getDirectImageUrl(rawUrl) : null);
        }
    }, (error) => {
        console.warn("Firestore logo subscription failed.", error);
    });
    return () => unsub();
  }, []);

  const fallbackLogo = "/assets/gallery/raahat-logo.webp";
  const [imgError, setImgError] = useState(false);
  const src = (!imgError && logoUrl) ? logoUrl : fallbackLogo;

  return (
    <img 
      src={src} 
      alt="Raahat Hospital Logo" 
      className={`object-contain w-[111px] ${className}`}
      width={111}
      height={widthHeight}
      decoding="async"
      onError={() => {
        if (!imgError) setImgError(true);
      }}
      referrerPolicy="no-referrer"
    />
  );
}
