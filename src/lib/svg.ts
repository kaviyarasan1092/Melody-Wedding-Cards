/** Card artwork must be SVG. Shared by the admin form (client) and server actions. */

// Traced artwork (e.g. VTracer output) is often 1–2 MB per side.
export const MAX_SVG_BYTES = 5 * 1024 * 1024; // 5 MB per file
// All images of one card together; keeps each card well under MongoDB's 16 MB document limit.
export const MAX_CARD_BYTES = 10 * 1024 * 1024;

export function formatMB(bytes: number): string {
  return `${(bytes / (1024 * 1024)).toFixed(1).replace(/\.0$/, "")} MB`;
}
export const MIN_CARD_IMAGES = 2; // e.g. front + back
export const MAX_CARD_IMAGES = 8;

export function looksLikeSvgFile(file: { name: string; type: string }): boolean {
  return file.type === "image/svg+xml" || /\.svg$/i.test(file.name);
}

// Content that could run code if the SVG were ever opened directly.
const UNSAFE_PATTERNS: [RegExp, string][] = [
  [/<script[\s>]/i, "a <script> tag"],
  [/<foreignObject[\s>]/i, "a <foreignObject> element"],
  [/\son[a-z]+\s*=/i, "an event handler attribute (onclick, onload…)"],
  [/(?:href|src)\s*=\s*["']?\s*javascript:/i, "a javascript: link"],
];

/** Returns an error message, or null when the text is an acceptable SVG. */
export function checkSvgText(text: string): string | null {
  // Strip a BOM, XML declaration, doctype and comments before the root tag.
  const head = text
    .replace(/^﻿/, "")
    .replace(/<\?xml[\s\S]*?\?>/g, "")
    .replace(/<!DOCTYPE[\s\S]*?>/gi, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .trimStart();

  if (!/^<svg[\s>]/i.test(head)) {
    return "is not a valid SVG file";
  }
  for (const [pattern, what] of UNSAFE_PATTERNS) {
    if (pattern.test(text)) return `contains ${what}, which isn't allowed`;
  }
  return null;
}

export async function validateSvgFile(
  file: File,
): Promise<{ ok: true; dataUri: string } | { ok: false; error: string }> {
  const label = `"${file.name}"`;
  if (!looksLikeSvgFile(file)) {
    return { ok: false, error: `${label} is not an SVG. Only .svg images can be uploaded.` };
  }
  if (file.size > MAX_SVG_BYTES) {
    return {
      ok: false,
      error: `${label} is ${formatMB(file.size)}; the limit is ${formatMB(MAX_SVG_BYTES)} per image.`,
    };
  }
  const text = await file.text();
  const problem = checkSvgText(text);
  if (problem) return { ok: false, error: `${label} ${problem}.` };

  return { ok: true, dataUri: svgToDataUri(text) };
}

/** Server-side: SVG markup → base64 data URI for storage. */
export function svgToDataUri(text: string): string {
  return `data:image/svg+xml;base64,${Buffer.from(text, "utf8").toString("base64")}`;
}
