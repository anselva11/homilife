import { useState } from 'react';
import { Building2 } from 'lucide-react';

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackLabel,
  iconClassName = 'h-10 w-10 text-brand-primary/40',
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-brand-soft via-brand-tint to-sky-100 text-center ${className}`}
      >
        <Building2 className={iconClassName} />
        {fallbackLabel && (
          <span className="mt-2 px-3 text-xs font-medium text-navy/60">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
