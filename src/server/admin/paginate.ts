import "server-only";

export const ADMIN_PAGE_SIZE = 20;

/** Loads one page. A page past the end becomes the last one. */
export async function paginate<Row>(
  requested: number,
  count: Promise<number>,
  findRows: (skip: number) => Promise<Row[]>,
) {
  const total = await count;
  const pageCount = Math.max(1, Math.ceil(total / ADMIN_PAGE_SIZE));
  const page = Math.min(Math.max(requested, 1), pageCount);
  return { rows: await findRows((page - 1) * ADMIN_PAGE_SIZE), total, page, pageCount };
}
