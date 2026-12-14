import { useState } from 'react';

interface ResilientImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackLabel: string;
  variant?: 'avatar' | 'cover';
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackLabel,
  variant = 'cover',
}: ResilientImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    const initials = fallbackLabel
      .split(' ')
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();

    if (variant === 'avatar') {
      return (
        <div
          className={`flex items-center justify-center bg-light-secondary-container text-light-on-secondary-container font-headline font-bold select-none ${className}`}
          role="img"
          aria-label={alt}
        >
          <span className="text-sm">{initials}</span>
        </div>
      );
    }

    return (
      <div
        className={`flex flex-col items-center justify-center p-4 bg-gradient-to-br from-light-secondary-container via-light-surface-container-low to-light-tertiary-container text-light-on-secondary-container text-center select-none ${className}`}
        role="img"
        aria-label={alt}
      >
        <span className="material-symbols-outlined text-[28px] text-light-primary mb-1" aria-hidden="true">
          diversity_2
        </span>
        <span className="font-headline text-sm font-bold leading-snug line-clamp-2">
          {fallbackLabel}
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
}
