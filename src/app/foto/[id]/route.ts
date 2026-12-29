import { z } from "zod";
import { db } from "@/server/db";

/** Photos uploaded by administrators. An address always shows the same photo. */
export async function GET(_request: Request, { params }: RouteContext<"/foto/[id]">) {
  const id = z.uuid().safeParse((await params).id);
  const image =
    id.success && (await db.image.findUnique({ where: { id: id.data }, select: { data: true } }));
  if (!image) return new Response(null, { status: 404 });

  return new Response(image.data, {
    headers: {
      "Content-Type": "image/webp",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
