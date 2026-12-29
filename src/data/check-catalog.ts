import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { productImagePath, seedCategories, seedProducts } from "./catalog";
import credits from "./image-credits.json";

const PHOTO_FOLDER = "produktet-foto";

function isWebp(file: string) {
  try {
    const data = readFileSync(file);
    return data.toString("latin1", 0, 4) === "RIFF" && data.toString("latin1", 8, 12) === "WEBP";
  } catch {
    return false;
  }
}

/** Lists everything wrong with the demo catalog. The seed refuses to run on a problem. */
export function findCatalogProblems(publicFolder = path.resolve("public")) {
  const problems: string[] = [];
  const slugs = seedProducts.map(({ slug }) => slug);
  const creditBySlug = new Map(Object.entries(credits));

  for (const { slug, price, oldPrice, stock, specs, specSource } of seedProducts) {
    if (!isWebp(path.join(publicFolder, productImagePath(slug)))) {
      problems.push(`${slug}: the photo is missing or is not WebP`);
    }
    const credit = creditBySlug.get(slug);
    if (!credit?.author || !credit.license || !credit.source.startsWith("https://")) {
      problems.push(`${slug}: the photo credit is incomplete`);
    } else if (credit.license.startsWith("CC") && !credit.licenseUrl) {
      problems.push(`${slug}: the license link is missing`);
    }
    const validPrice = /^\d+\.\d{2}$/;
    if (!validPrice.test(price)) problems.push(`${slug}: invalid price`);
    if (oldPrice && (!validPrice.test(oldPrice) || Number(oldPrice) <= Number(price))) {
      problems.push(`${slug}: the old price must be higher than the price`);
    }
    if (!Number.isInteger(stock) || stock < 0) problems.push(`${slug}: invalid stock`);
    if (Object.keys(specs).length < 3) problems.push(`${slug}: too few specifications`);
    if (!specSource.startsWith("https://")) problems.push(`${slug}: no specification source`);
  }

  if (new Set(slugs).size !== slugs.length) problems.push("a slug is used twice");
  for (const { slug } of seedCategories) {
    if (!seedProducts.some(({ category }) => category === slug)) {
      problems.push(`${slug}: the category has no products`);
    }
  }
  const files = readdirSync(path.join(publicFolder, PHOTO_FOLDER));
  for (const name of [...files.map((file) => file.replace(/\.webp$/, "")), ...creditBySlug.keys()]) {
    if (!slugs.includes(name)) problems.push(`${name}: a photo or credit without a product`);
  }
  return problems;
}
