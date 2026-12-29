"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { Prisma } from "@/generated/prisma/client";
import { OrderStatus } from "@/generated/prisma/enums";
import { isOrderNumber, orderStatusLabels } from "@/lib/orders";
import { slugify } from "@/lib/slug";
import { categorySchema, productSchema } from "@/lib/validation/admin";
import type { CategoryInput, ProductInput } from "@/lib/validation/admin";
import type { ActionResult, FormResult } from "@/lib/validation/text";
import { requireAdmin } from "@/server/auth/session";
import { CATALOG_TAG } from "@/server/catalog/queries";
import { db } from "@/server/db";
import { storeImage } from "./images";
import { changeOrderStatus } from "./orders";
import { createProduct, deleteProduct, updateProduct } from "./products";
import { setCustomerActive } from "./users";

// Every action checks the administrator itself: anyone can send a request to it.

const INVALID: ActionResult = { ok: false, message: "Kërkesa nuk është e vlefshme." };
const isId = (value: unknown): value is string => z.uuid().safeParse(value).success;
const isErrorCode = (error: unknown, code: string) =>
  error instanceof Prisma.PrismaClientKnownRequestError && error.code === code;

export async function changeOrderStatusAction(
  orderNumber: string,
  from: OrderStatus,
  to: OrderStatus,
): Promise<ActionResult> {
  await requireAdmin();
  const statuses = z.tuple([z.enum(OrderStatus), z.enum(OrderStatus)]).safeParse([from, to]);
  if (typeof orderNumber !== "string" || !isOrderNumber(orderNumber) || !statuses.success) {
    return INVALID;
  }

  const result = await changeOrderStatus(orderNumber, ...statuses.data);
  if (result === "saved" && to === "CANCELLED") updateTag(CATALOG_TAG);
  refresh();
  switch (result) {
    case "saved":
      return { ok: true, message: `Statusi i ri: ${orderStatusLabels[to]}.` };
    case "changed":
      return { ok: false, message: "Porosia ka ndryshuar ndërkohë. Shiko statusin e ri." };
    case "invalid":
      return { ok: false, message: "Ky ndryshim i statusit nuk lejohet." };
  }
}

const CATEGORY_MISSING = { fieldErrors: { categoryId: ["Kjo kategori nuk ekziston më."] } };

export async function createProductAction(input: ProductInput): Promise<FormResult<ProductInput>> {
  await requireAdmin();
  const parsed = productSchema.safeParse(input);
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors };

  try {
    await createProduct(parsed.data);
  } catch (error) {
    if (isErrorCode(error, "P2003")) return CATEGORY_MISSING;
    if (isErrorCode(error, "P2002")) return { message: "Provo përsëri: adresa sapo u zu." };
    throw error;
  }
  updateTag(CATALOG_TAG);
  redirect("/admin/produktet");
}

export async function updateProductAction(
  id: string,
  seenStock: number,
  input: ProductInput,
): Promise<FormResult<ProductInput>> {
  await requireAdmin();
  const parsed = productSchema.safeParse(input);
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors };
  if (!isId(id) || !Number.isInteger(seenStock)) return INVALID;

  try {
    const result = await updateProduct(id, parsed.data, seenStock);
    if (result === "missing") return { message: "Ky produkt nuk ekziston më." };
    if (result === "stock_changed") {
      refresh();
      return {
        fieldErrors: { stock: ["Stoku ndryshoi ndërkohë nga një porosi. Kontrolloje dhe ruaj përsëri."] },
      };
    }
  } catch (error) {
    if (isErrorCode(error, "P2003")) return CATEGORY_MISSING;
    throw error;
  }
  updateTag(CATALOG_TAG);
  return { success: "Ndryshimet u ruajtën." };
}

export async function deleteProductAction(id: string): Promise<ActionResult> {
  await requireAdmin();
  if (!isId(id)) return INVALID;
  if ((await deleteProduct(id)) === "ordered") {
    return { ok: false, message: "Ky produkt është porositur dhe nuk mund të fshihet. Mund ta fshehësh." };
  }
  updateTag(CATALOG_TAG);
  redirect("/admin/produktet");
}

export type UploadResult = { ok: true; path: string } | { ok: false; message: string };

export async function uploadImageAction(formData: FormData): Promise<UploadResult> {
  await requireAdmin();
  // A request made by hand can contain anything.
  const file = formData instanceof FormData ? formData.get("foto") : null;
  const path = file instanceof File ? await storeImage(file) : null;
  return path
    ? { ok: true, path }
    : { ok: false, message: "Zgjidh një foto JPG, PNG, WebP ose AVIF deri në 4 MB." };
}

/** Creates a category, or changes the one with this id. Its address never changes. */
export async function saveCategoryAction(
  id: string | null,
  input: CategoryInput,
): Promise<FormResult<CategoryInput>> {
  await requireAdmin();
  const parsed = categorySchema.safeParse(input);
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors };
  if (id !== null && !isId(id)) return INVALID;

  const { name } = parsed.data;
  const data = { name, sortOrder: Number(parsed.data.sortOrder) };
  try {
    if (id) await db.category.update({ where: { id }, data });
    else await db.category.create({ data: { ...data, slug: slugify(name) || "kategori" } });
  } catch (error) {
    if (isErrorCode(error, "P2002")) return { fieldErrors: { name: ["Kjo kategori ekziston."] } };
    if (isErrorCode(error, "P2025")) return { message: "Kjo kategori nuk ekziston më." };
    throw error;
  }
  updateTag(CATALOG_TAG);
  return { success: id ? "U ruajt." : `Kategoria "${name}" u shtua.` };
}

export async function deleteCategoryAction(id: string): Promise<ActionResult> {
  await requireAdmin();
  if (!isId(id)) return INVALID;
  try {
    // The database itself refuses to delete a category that has products.
    await db.category.deleteMany({ where: { id } });
  } catch (error) {
    if (!isErrorCode(error, "P2003")) throw error;
    return { ok: false, message: "Kategoria ka produkte. Zhvendosi ose fshiji ato së pari." };
  }
  updateTag(CATALOG_TAG);
  return { ok: true, message: "Kategoria u fshi." };
}

export async function setCustomerActiveAction(id: string, isActive: boolean): Promise<ActionResult> {
  await requireAdmin();
  if (!isId(id) || typeof isActive !== "boolean") return INVALID;
  if (!(await setCustomerActive(id, isActive))) {
    return { ok: false, message: "Vetëm llogaritë e klientëve mund të ndryshohen." };
  }
  refresh();
  return { ok: true, message: isActive ? "Llogaria u aktivizua." : "Llogaria u çaktivizua." };
}
