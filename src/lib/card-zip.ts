/**
 * Bulk card import from a ZIP. Runs in the browser (preview) and on the
 * server (actual import), so both sides read the archive the same way.
 *
 * Layout: one folder per card, named after the card.
 *   cards.zip/Royal Peacock/front.svg   → card "Royal Peacock"
 *   cards.zip/Royal Peacock/back.svg
 * Function, religion and price are chosen in the upload form, not the ZIP.
 * Images named front / back / dimension(s) / size are put in that order; the
 * rest follow in natural filename order.
 */
import { unzipSync } from "fflate";
import {
  MAX_CARD_BYTES,
  MAX_CARD_IMAGES,
  MAX_SVG_BYTES,
  MIN_CARD_IMAGES,
  checkSvgText,
  formatMB,
} from "@/lib/svg";

export const MAX_ZIP_BYTES = 40 * 1024 * 1024;
const MAX_TOTAL_UNZIPPED = 150 * 1024 * 1024;
const MAX_CARDS_PER_ZIP = 300;

export type ZipCardImage = { name: string; svg: string };

export type ZipCard = {
  /** Folder path inside the zip; identifies the card between preview and import. */
  path: string;
  title: string;
  images: ZipCardImage[];
  /** Problems that stop this card from being imported. */
  errors: string[];
};

export type ZipParseResult = {
  cards: ZipCard[];
  /** Files that were skipped (not SVG, too large…). */
  skipped: string[];
  /** A problem with the whole archive. */
  error: string | null;
};

const VIEW_ORDER = [/^front/, /^back/, /^(dimension|dimensions|size|measure)/];

function imageRank(fileName: string) {
  const base = fileName.toLowerCase().replace(/^[\d\s._-]+/, "");
  const idx = VIEW_ORDER.findIndex((re) => re.test(base));
  return idx === -1 ? VIEW_ORDER.length : idx;
}

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });

function isJunk(path: string) {
  return path.startsWith("__MACOSX/") || path.split("/").some((part) => part.startsWith("."));
}

function cleanTitle(folder: string) {
  return folder.replace(/[_]+/g, " ").replace(/\s+/g, " ").trim();
}

export function parseCardZip(bytes: Uint8Array, zipName = "cards.zip"): ZipParseResult {
  const skipped: string[] = [];

  if (bytes.byteLength > MAX_ZIP_BYTES) {
    return { cards: [], skipped, error: "The ZIP file is larger than 40 MB. Split it into smaller ZIPs." };
  }

  let totalSize = 0;
  let entries: Record<string, Uint8Array>;
  try {
    entries = unzipSync(bytes, {
      // Decide before decompressing, so oversized files never get inflated.
      filter: (file) => {
        if (file.name.endsWith("/") || isJunk(file.name)) return false;
        if (!/\.svg$/i.test(file.name)) {
          skipped.push(`${file.name} (not an SVG)`);
          return false;
        }
        if (file.originalSize > MAX_SVG_BYTES) {
          skipped.push(
            `${file.name} (${formatMB(file.originalSize)}; the limit is ${formatMB(MAX_SVG_BYTES)} per image)`,
          );
          return false;
        }
        totalSize += file.originalSize;
        return totalSize <= MAX_TOTAL_UNZIPPED;
      },
    });
  } catch {
    return { cards: [], skipped, error: "This file couldn't be opened as a ZIP." };
  }

  if (totalSize > MAX_TOTAL_UNZIPPED) {
    return { cards: [], skipped, error: "The ZIP contains too much data. Split it into smaller ZIPs." };
  }

  // Group SVGs by the folder they sit in.
  const folders = new Map<string, ZipCardImage[]>();
  const decoder = new TextDecoder();
  for (const [path, data] of Object.entries(entries)) {
    const slash = path.lastIndexOf("/");
    const folder = slash === -1 ? "" : path.slice(0, slash);
    const name = path.slice(slash + 1);
    const list = folders.get(folder) ?? [];
    list.push({ name, svg: decoder.decode(data) });
    folders.set(folder, list);
  }

  if (folders.size > MAX_CARDS_PER_ZIP) {
    return {
      cards: [],
      skipped,
      error: `The ZIP has ${folders.size} card folders; the limit is ${MAX_CARDS_PER_ZIP} per upload.`,
    };
  }

  const cards: ZipCard[] = [];
  for (const [path, images] of folders) {
    const parts = path ? path.split("/") : [];
    const own = parts.at(-1) ?? zipName.replace(/\.zip$/i, "");

    images.sort((a, b) => imageRank(a.name) - imageRank(b.name) || collator.compare(a.name, b.name));

    const errors: string[] = [];
    if (images.length < MIN_CARD_IMAGES) {
      errors.push(`Needs at least ${MIN_CARD_IMAGES} images (front and back); found ${images.length}.`);
    }
    if (images.length > MAX_CARD_IMAGES) {
      errors.push(`Has ${images.length} images; the limit is ${MAX_CARD_IMAGES}.`);
    }
    const cardBytes = images.reduce((sum, img) => sum + img.svg.length, 0);
    if (cardBytes > MAX_CARD_BYTES) {
      errors.push(`Images total ${formatMB(cardBytes)}; the limit is ${formatMB(MAX_CARD_BYTES)} per card.`);
    }
    for (const img of images) {
      const problem = checkSvgText(img.svg);
      if (problem) errors.push(`${img.name} ${problem}.`);
    }

    cards.push({ path, title: cleanTitle(own), images, errors });
  }

  cards.sort((a, b) => collator.compare(a.path, b.path));
  if (cards.length === 0) {
    const error = skipped.length
      ? `No usable SVG images in this ZIP. Skipped: ${skipped.join("; ")}.`
      : "No SVG images were found in this ZIP.";
    return { cards, skipped, error };
  }
  return { cards, skipped, error: null };
}
