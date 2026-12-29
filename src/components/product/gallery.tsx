"use client";

import { useState } from "react";
import { ProductImage } from "@/components/catalog/product-image";
import { cn } from "@/lib/cn";

export function Gallery({ images, name }: { images: string[]; name: string }) {
  const [selected, setSelected] = useState(0);

  return (
    <div>
      <div className="relative aspect-4/3 overflow-hidden rounded-panel bg-mist">
        <ProductImage
          src={images[selected] ?? null}
          alt={name}
          sizes="(min-width: 1280px) 680px, (min-width: 1024px) 55vw, 100vw"
          preload
        />
      </div>
      {images.length > 1 && (
        <ul className="mt-4 flex flex-wrap gap-3">
          {images.map((image, index) => (
            <li key={image}>
              <button
                type="button"
                aria-label={`Fotoja ${index + 1} nga ${images.length}`}
                aria-pressed={index === selected}
                onClick={() => setSelected(index)}
                className={cn(
                  "relative block aspect-4/3 w-20 overflow-hidden rounded-control border bg-mist",
                  index === selected ? "border-ink" : "border-transparent hover:border-muted",
                )}
              >
                <ProductImage src={image} sizes="80px" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
