import { useEffect, useState } from 'react';
import { Shirt } from 'lucide-react';

interface JerseyImageProps {
  src: string;
  alt: string;
  club?: string;
  className?: string;
  placeholderLabel?: string;
  onImageError?: () => void;
  onImageLoad?: () => void;
}

export function JerseyImage({
  src,
  alt,
  club,
  className = '',
  placeholderLabel,
  onImageError,
  onImageLoad,
}: JerseyImageProps) {
  const [failed, setFailed] = useState(false);
  const normalizedSrc = src.trim();

  useEffect(() => {
    setFailed(false);
  }, [normalizedSrc]);

  if (!normalizedSrc || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 text-slate-500 p-4 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Shirt className="w-12 h-12 text-[#0b1933]/40 mb-2" aria-hidden="true" />
        <span className="text-xs font-medium text-slate-600 line-clamp-2">
          {placeholderLabel || club || alt || 'Foto jersey belum tersedia'}
        </span>
      </div>
    );
  }

  return (
    <img
      key={normalizedSrc}
      src={normalizedSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onLoad={() => {
        setFailed(false);
        onImageLoad?.();
      }}
      onError={() => {
        setFailed(true);
        onImageError?.();
      }}
      className={className}
    />
  );
}
