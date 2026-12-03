"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ObjectId } from "mongodb";
import { getDb } from "@/lib/mongodb";
import { getSession } from "@/lib/auth/session";
import { isAdminEmail } from "@/lib/admin";
import { functionBySlug, religionBySlug } from "@/lib/taxonomy";
import {
  MAX_CARD_BYTES,
  MAX_CARD_IMAGES,
  MIN_CARD_IMAGES,
  formatMB,
  svgToDataUri,
  validateSvgFile,
} from "@/lib/svg";
import { MAX_ZIP_BYTES, parseCardZip } from "@/lib/card-zip";

export type CardFormState = { error: string | null };

async function requireAdmin() {
  const session = await getSession();

  if (!session || !isAdminEmail(session.email)) {
    throw new Error("Not authorized");
  }

  return session;
}

function revalidateCardPages() {
  revalidatePath("/admin", "layout");
  revalidatePath("/categories", "layout");
  revalidatePath("/cards", "layout");
  revalidatePath("/");
}

type CardFields = {
  title: string;
  religion: string | null;
  occasion: string;
  description: string | null;
  price: number;
  is_featured: boolean;
};

function readFields(formData: FormData): CardFields | string {
  const title = String(formData.get("title") ?? "").trim();
  const religion = String(formData.get("religion") ?? "");
  const occasion = String(formData.get("occasion") ?? "");
  const description = String(formData.get("description") ?? "").trim();
  const price = Number(formData.get("price"));

  if (!title) return "Title is required.";
  if (!functionBySlug(occasion)) return "Please choose a function.";
  if (religion && !religionBySlug(religion)) return "Unknown religion.";
  if (!Number.isFinite(price) || price < 0) return "Please enter a valid price.";

  return {
    title,
    religion: religion || null,
    occasion,
    description: description || null,
    price,
    is_featured: formData.get("is_featured") === "on",
  };
}

async function readNewImages(formData: FormData): Promise<string[] | string> {
  const files = formData
    .getAll("images")
    .filter((f): f is File => f instanceof File && f.size > 0);

  const images: string[] = [];
  for (const file of files) {
    const result = await validateSvgFile(file);
    if (!result.ok) return result.error;
    images.push(result.dataUri);
  }
  return images;
}

/**
 * Final image list in the order the admin arranged it. "image_order" holds
 * tokens like "e:2" (existing image #2) or "n:0" (first newly uploaded file).
 */
async function buildImages(formData: FormData, existing: string[]): Promise<string[] | string> {
  const added = await readNewImages(formData);
  if (typeof added === "string") return added;

  let order: unknown;
  try {
    order = JSON.parse(String(formData.get("image_order") ?? "null"));
  } catch {
    order = null;
  }
  if (!Array.isArray(order)) return [...existing, ...added];

  const images: string[] = [];
  const used = new Set<string>();
  const decodedSize = (uri: string) => Math.floor(((uri.length - uri.indexOf(",") - 1) * 3) / 4);
  for (const token of order) {
    const m = /^([en]):(\d+)$/.exec(String(token));
    if (!m || used.has(m[0])) return "The image order was invalid. Please try again.";
    used.add(m[0]);
    const src = (m[1] === "e" ? existing : added)[Number(m[2])];
    if (!src) return "The image order was invalid. Please try again.";
    images.push(src);
  }
  const total = images.reduce((sum, uri) => sum + decodedSize(uri), 0);
  if (total > MAX_CARD_BYTES) {
    return `This card's images total ${formatMB(total)}; the limit is ${formatMB(MAX_CARD_BYTES)} per card.`;
  }
  return images;
}

export async function createCard(
  _prev: CardFormState,
  formData: FormData,
): Promise<CardFormState> {
  await requireAdmin();

  const fields = readFields(formData);
  if (typeof fields === "string") return { error: fields };

  const images = await buildImages(formData, []);
  if (typeof images === "string") return { error: images };
  if (images.length < MIN_CARD_IMAGES) {
    return { error: `Please add at least ${MIN_CARD_IMAGES} SVG images (front and back).` };
  }
  if (images.length > MAX_CARD_IMAGES) {
    return { error: `A card can have at most ${MAX_CARD_IMAGES} images.` };
  }

  const db = await getDb();
  await db.collection("cards").insertOne({
    ...fields,
    images,
    created_at: new Date(),
  });

  revalidateCardPages();
  redirect("/admin/cards?saved=created");
}

export async function updateCard(
  _prev: CardFormState,
  formData: FormData,
): Promise<CardFormState> {
  await requireAdmin();

  const id = String(formData.get("id") ?? "");
  if (!ObjectId.isValid(id)) return { error: "Card not found." };

  const fields = readFields(formData);
  if (typeof fields === "string") return { error: fields };

  const db = await getDb();
  const existing = await db.collection("cards").findOne({ _id: new ObjectId(id) });
  if (!existing) return { error: "This card no longer exists." };

  const images = await buildImages(formData, (existing.images as string[] | undefined) ?? []);
  if (typeof images === "string") return { error: images };
  if (images.length < MIN_CARD_IMAGES) {
    return { error: `A card needs at least ${MIN_CARD_IMAGES} SVG images (front and back).` };
  }
  if (images.length > MAX_CARD_IMAGES) {
    return { error: `A card can have at most ${MAX_CARD_IMAGES} images.` };
  }

  await db.collection("cards").updateOne(
    { _id: new ObjectId(id) },
    { $set: { ...fields, images, updated_at: new Date() } },
  );

  revalidateCardPages();
  redirect("/admin/cards?saved=updated");
}

export async function deleteCard(id: string) {
  await requireAdmin();
  if (!ObjectId.isValid(id)) return;
  const db = await getDb();

  await db.collection("cards").deleteOne({ _id: new ObjectId(id) });

  revalidateCardPages();
}

export async function toggleFeatured(id: string, isFeatured: boolean) {
  await requireAdmin();
  if (!ObjectId.isValid(id)) return;
  const db = await getDb();

  await db
    .collection("cards")
    .updateOne({ _id: new ObjectId(id) }, { $set: { is_featured: isFeatured } });

  revalidateCardPages();
}

export type BulkImportState = {
  error: string | null;
  imported: { title: string; images: number }[];
  failed: { path: string; reason: string }[];
};

type BulkRow = {
  path: string;
  include: boolean;
  title: string;
  occasion: string;
  religion: string;
  price: number;
  is_featured: boolean;
};

export async function importCardsFromZip(
  _prev: BulkImportState,
  formData: FormData,
): Promise<BulkImportState> {
  await requireAdmin();
  const empty = { imported: [], failed: [] };

  const zip = formData.get("zip");
  if (!(zip instanceof File) || zip.size === 0) return { error: "Please choose a ZIP file.", ...empty };
  if (zip.size > MAX_ZIP_BYTES) return { error: "The ZIP file is larger than 40 MB.", ...empty };

  let rows: BulkRow[];
  try {
    rows = JSON.parse(String(formData.get("rows") ?? "[]"));
    if (!Array.isArray(rows)) throw new Error();
  } catch {
    return { error: "The card list was invalid. Please choose the ZIP again.", ...empty };
  }

  // Re-read the archive here; the browser preview is never trusted.
  const parsed = parseCardZip(new Uint8Array(await zip.arrayBuffer()), zip.name);
  if (parsed.error) return { error: parsed.error, ...empty };
  const byPath = new Map(parsed.cards.map((c) => [c.path, c]));

  const imported: BulkImportState["imported"] = [];
  const failed: BulkImportState["failed"] = [];
  const docs = [];
  const now = Date.now();

  for (const row of rows) {
    if (!row?.include) continue;
    const card = byPath.get(String(row.path));
    const label = row.title || row.path || "(root)";
    if (!card) {
      failed.push({ path: label, reason: "Folder not found in the ZIP." });
      continue;
    }
    if (card.errors.length) {
      failed.push({ path: label, reason: card.errors.join(" ") });
      continue;
    }
    const title = String(row.title ?? "").trim();
    const price = Number(row.price);
    if (!title) {
      failed.push({ path: card.path, reason: "Title is required." });
      continue;
    }
    if (!functionBySlug(row.occasion)) {
      failed.push({ path: label, reason: "Please choose a function." });
      continue;
    }
    if (row.religion && !religionBySlug(row.religion)) {
      failed.push({ path: label, reason: "Unknown religion." });
      continue;
    }
    if (!Number.isFinite(price) || price < 0) {
      failed.push({ path: label, reason: "Please enter a valid price." });
      continue;
    }

    docs.push({
      title,
      occasion: row.occasion,
      religion: row.religion || null,
      description: null,
      price,
      is_featured: Boolean(row.is_featured),
      images: card.images.map((img) => svgToDataUri(img.svg)),
      // Keep the ZIP order in "newest first" listings.
      created_at: new Date(now - docs.length),
    });
    imported.push({ title, images: card.images.length });
  }

  if (docs.length) {
    const db = await getDb();
    await db.collection("cards").insertMany(docs);
    revalidateCardPages();
  }

  return {
    error: docs.length === 0 && failed.length === 0 ? "No cards were selected for import." : null,
    imported,
    failed,
  };
}
