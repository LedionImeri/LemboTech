import "server-only";
import sharp from "sharp";
import { MAX_UPLOAD_BYTES } from "@/lib/validation/admin";
import { db } from "@/server/db";

const ALLOWED_FORMATS = ["jpeg", "png", "webp", "heif"]; // sharp reports AVIF as heif.
const MAX_SIDE = 1600;

/**
 * Stores an uploaded photo and returns its address, or null when the file is not a
 * photo. The picture is always drawn anew: this keeps out files that only pretend to
 * be photos, and removes hidden data such as where it was taken.
 */
export async function storeImage(file: File) {
  if (file.size === 0 || file.size > MAX_UPLOAD_BYTES) return null;
  const input = Buffer.from(await file.arrayBuffer());

  let data: Buffer;
  try {
    const image = sharp(input, { limitInputPixels: 50_000_000 });
    const { format } = await image.metadata();
    if (!ALLOWED_FORMATS.includes(format)) return null;
    data = await image
      .rotate() // Applies the camera's orientation before that note is removed.
      .resize(MAX_SIDE, MAX_SIDE, { fit: "inside", withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer();
  } catch {
    return null;
  }

  await removeUnusedImages();
  const { id } = await db.image.create({
    data: { data: new Uint8Array(data) },
    select: { id: true },
  });
  return `/foto/${id}`;
}

/** Deletes photos that no product or order shows. New ones may still be in an open form. */
const removeUnusedImages = () => db.$executeRaw`
  DELETE FROM "images" AS i
  WHERE i."createdAt" < now() - interval '1 day'
    AND NOT EXISTS (SELECT 1 FROM "products" WHERE '/foto/' || i."id" = ANY("images"))
    AND NOT EXISTS (SELECT 1 FROM "order_items" WHERE "productImage" = '/foto/' || i."id")`;
