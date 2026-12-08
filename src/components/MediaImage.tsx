import React, { useState } from 'react';

interface MediaImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export const MediaImage: React.FC<MediaImageProps> = ({
  src,
  alt,
  className = '',
  fallbackTitle,
}) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`bg-gradient-to-br from-light-primary-container via-light-inverse-surface to-light-primary flex flex-col items-center justify-center p-4 text-center select-none ${className}`}
      >
        <div className="w-9 h-9 rounded-sm bg-light-secondary text-light-on-secondary flex items-center justify-center font-headline text-headline-sm mb-2">
          श
        </div>
        <span className="font-label text-label-sm text-light-on-primary/80 line-clamp-2 max-w-[180px]">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
