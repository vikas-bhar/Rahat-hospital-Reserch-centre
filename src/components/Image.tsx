import React from 'react';

interface ImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: any;
  alt: string;
  fill?: boolean;
  priority?: boolean;
  unoptimized?: boolean;
  quality?: number;
}

export function Image({ src, alt, fill, priority, unoptimized, quality, className = '', style, ...props }: ImageProps) {
  const imageSrc = typeof src === 'object' && src !== null && 'src' in src ? (src as { src: string }).src : src;
  const loadingAttr = priority ? 'eager' : 'lazy';
  
  if (fill) {
    return (
      <img
        src={imageSrc}
        alt={alt}
        className={`absolute inset-0 w-full h-full object-cover ${className}`}
        style={style}
        loading={loadingAttr}
        referrerPolicy="no-referrer"
        {...props}
      />
    );
  }

  return (
    <img
      src={imageSrc}
      alt={alt}
      className={className}
      style={style}
      loading={loadingAttr}
      referrerPolicy="no-referrer"
      {...props}
    />
  );
}
