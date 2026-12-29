"use client";

import { ArrowLeft, Trash2, Upload } from "lucide-react";
import { useId, useState, useTransition } from "react";
import { ProductImage } from "@/components/catalog/product-image";
import { MAX_IMAGES, MAX_UPLOAD_BYTES } from "@/lib/validation/admin";
import { uploadImageAction } from "@/server/admin/actions";

type ImageManagerProps = {
  images: string[];
  error?: string;
  onChange: (images: string[]) => void;
};

const buttonStyle = "flex size-9 items-center justify-center rounded-full bg-paper hover:bg-line";

/** Uploads photos and puts them in order. The product itself changes only on saving. */
export function ImageManager({ images, error, onChange }: ImageManagerProps) {
  const id = useId();
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const message = uploadError ?? error;

  function upload(files: File[]) {
    setUploadError(null);
    startTransition(async () => {
      let current = images;
      for (const file of files.slice(0, MAX_IMAGES - images.length)) {
        if (file.size > MAX_UPLOAD_BYTES) {
          setUploadError(`"${file.name}" është mbi 4 MB.`);
          continue;
        }
        const data = new FormData();
        data.set("foto", file);
        try {
          const result = await uploadImageAction(data);
          if (result.ok) onChange((current = [...current, result.path]));
          else setUploadError(result.message);
        } catch {
          setUploadError("Fotoja nuk u ngarkua. Provo përsëri.");
        }
      }
    });
  }

  return (
    <div>
      <ul className="flex flex-wrap gap-4">
        {images.map((image, index) => (
          <li key={image} className="w-40">
            <div className="relative aspect-4/3 overflow-hidden rounded-control bg-mist">
              <ProductImage src={image} alt={`Fotoja ${index + 1}`} sizes="160px" />
            </div>
            <div className="mt-1 flex items-center justify-between">
              <span className="text-xs text-muted">{index === 0 ? "Kryesorja" : `Fotoja ${index + 1}`}</span>
              <span className="flex">
                {index > 0 && (
                  <button
                    type="button"
                    aria-label={`Zhvendos foton ${index + 1} më përpara`}
                    className={buttonStyle}
                    onClick={() => onChange(images.with(index - 1, image).with(index, images[index - 1]))}
                  >
                    <ArrowLeft aria-hidden className="size-4" />
                  </button>
                )}
                <button
                  type="button"
                  aria-label={`Hiq foton ${index + 1}`}
                  className={buttonStyle}
                  onClick={() => onChange(images.filter((other) => other !== image))}
                >
                  <Trash2 aria-hidden className="size-4" />
                </button>
              </span>
            </div>
          </li>
        ))}
        {images.length < MAX_IMAGES && (
          <li>
            <input
              id={id}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              multiple
              disabled={isPending}
              className="peer sr-only"
              onChange={(event) => {
                upload([...(event.target.files ?? [])]);
                event.target.value = "";
              }}
            />
            <label
              htmlFor={id}
              className="flex aspect-4/3 w-40 cursor-pointer flex-col items-center justify-center gap-2 rounded-control border border-dashed border-muted text-sm peer-focus-visible:outline-2 hover:border-ink"
            >
              <Upload aria-hidden className="size-5" />
              {isPending ? "Duke ngarkuar…" : "Shto foto"}
            </label>
          </li>
        )}
      </ul>
      <p className="mt-3 text-sm text-muted">
        Deri në {MAX_IMAGES} foto, secila deri në 4 MB. Përdor vetëm foto që ke të drejtë t’i publikosh.
      </p>
      <p role="alert" className="text-sm text-danger">
        {message && <span className="mt-2 block">{message}</span>}
      </p>
    </div>
  );
}
