import { useState } from 'react';
import { Flower2 } from 'lucide-react';

interface ShopImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function ShopImage({ src, alt, className = '', fallbackTitle }: ShopImageProps) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#FFF5F8] via-[#FCEBF1] to-[#F9DCE6] text-[#8E576B] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Flower2 className="w-8 h-8 mb-2 stroke-[1.5] text-[#D6246E]/70" aria-hidden="true" />
        <span className="font-serif text-base font-medium text-[#5A3443] line-clamp-2">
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
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
