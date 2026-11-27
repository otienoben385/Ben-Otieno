import { useState } from 'react';
import { Compass } from 'lucide-react';

interface EditorialImageProps {
  src: string;
  alt: string;
  titleFallback: string;
  className?: string;
}

export function EditorialImage({
  src,
  alt,
  titleFallback,
  className = 'w-full h-full object-cover',
}: EditorialImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-slate-200 via-slate-100 to-emerald-950/10 text-slate-600 p-6 text-center ${className}`}
      >
        <Compass className="w-7 h-7 text-[#114B3C] mb-2" aria-hidden="true" />
        <span className="font-display text-sm font-medium text-slate-800">
          {titleFallback}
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
