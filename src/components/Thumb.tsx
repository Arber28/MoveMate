import { useState } from "react";
import { Package } from "lucide-react";

/** Produktbild mit Lazy Loading und ruhigem Platzhalter (statt externem placehold.co). */
export function Thumb({
  src,
  alt,
  size = 56,
  className = "",
}: {
  src: string | null | undefined;
  alt: string;
  size?: number;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const showImage = !!src && !failed;

  return (
    <div
      className={`relative shrink-0 overflow-hidden rounded-[10px] bg-surface-2 ${className}`}
      style={{ width: size, height: size }}
    >
      {showImage ? (
        <img
          src={src}
          alt={alt}
          width={size}
          height={size}
          loading="lazy"
          decoding="async"
          draggable={false}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={`h-full w-full object-cover transition-opacity duration-300 ${
            loaded ? "opacity-100" : "opacity-0"
          }`}
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center text-label-3">
          <Package size={size * 0.42} strokeWidth={1.6} />
        </div>
      )}
    </div>
  );
}
