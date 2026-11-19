import React, { useEffect, useState } from 'react';

interface ImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: any;
  alt: string;
  fill?: boolean;
  priority?: boolean;
  unoptimized?: boolean;
  quality?: number;
  fallbackSrc?: string;
}

const DEFAULT_GALLERY_FALLBACK = '/assets/gallery/gallery-building.webp';

export function Image({ src, alt, fill, priority, unoptimized, quality, fallbackSrc = DEFAULT_GALLERY_FALLBACK, className = '', style, onError, ...props }: ImageProps) {
  const resolvedSrc = typeof src === 'object' && src !== null && 'src' in src ? (src as { src: string }).src : src;
  const [imgSrc, setImgSrc] = useState<string>(resolvedSrc || fallbackSrc);

  useEffect(() => {
    setImgSrc(resolvedSrc || fallbackSrc);
  }, [resolvedSrc, fallbackSrc]);

  const loadingAttr = priority ? 'eager' : 'lazy';

  const handleImgError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    if (imgSrc !== fallbackSrc) {
      setImgSrc(fallbackSrc);
    }
    if (onError) {
      onError(e);
    }
  };
  
  if (fill) {
    return (
      <img
        src={imgSrc}
        alt={alt}
        className={`absolute inset-0 w-full h-full object-cover ${className}`}
        style={style}
        loading={loadingAttr}
        decoding="async"
        onError={handleImgError}
        referrerPolicy="no-referrer"
        {...props}
      />
    );
  }

  return (
    <img
      src={imgSrc}
      alt={alt}
      className={className}
      style={style}
      loading={loadingAttr}
      decoding="async"
      onError={handleImgError}
      referrerPolicy="no-referrer"
      {...props}
    />
  );
}
