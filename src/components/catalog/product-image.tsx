"use client";

import { ImageOff } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/cn";

type ProductImageProps = {
  src: string | null;
  sizes: string;
  /** Leave out when the product's name is right next to the photo. */
  alt?: string;
  preload?: boolean;
  className?: string;
};

/** Fills its parent. Shows a neutral picture when the photo is missing or fails to load. */
export function ProductImage({ src, sizes, alt = "", preload, className }: ProductImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (!src || src === failedSrc) {
    return (
      <div className="flex size-full flex-col items-center justify-center gap-2 text-muted">
        <ImageOff aria-hidden className="size-8" strokeWidth={1.25} />
        <p className="text-xs">Pa foto</p>
      </div>
    );
  }
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      preload={preload}
      onError={() => setFailedSrc(src)}
      // Multiply blends a white photo background into the gray tile.
      className={cn("object-contain mix-blend-multiply", className)}
    />
  );
}
