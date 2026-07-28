"use client";

import { useEffect, useState } from "react";
import { BookOpen } from "lucide-react";
import { normalizeCoverImagePath } from "@/lib/blog-image";

interface BlogImageProps {
  src: string | null;
  alt: string;
  className?: string;
  /** extra classes applied to the fallback wrapper */
  fallbackClassName?: string;
}

/**
 * Render a blog post image with a graceful fallback.
 * Uses a plain <img> so that onError reliably fires, wrapped to fill its
 * absolutely-positioned parent container (same behaviour as Next <Image fill>).
 */
export function BlogImage({ src, alt, className }: BlogImageProps) {
  const [failed, setFailed] = useState(false);
  const resolvedSrc = normalizeCoverImagePath(src);

  useEffect(() => {
    setFailed(false);
  }, [resolvedSrc]);

  if (!resolvedSrc || failed) {
    return (
      <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-CareBusiness-100 to-care-50">
        <BookOpen className="h-12 w-12 text-CareBusiness-200" />
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={resolvedSrc}
      alt={alt}
      onError={() => setFailed(true)}
      className={className ?? "absolute inset-0 w-full h-full object-cover"}
    />
  );
}
