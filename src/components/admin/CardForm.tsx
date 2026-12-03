"use client";

import Link from "next/link";
import { startTransition, useActionState, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, ImagePlus, RotateCcw, X } from "lucide-react";
import type { Card } from "@/lib/types";
import { FUNCTIONS, RELIGIONS } from "@/lib/taxonomy";
import type { CardFormState } from "@/app/admin/actions";
import {
  MAX_CARD_IMAGES,
  MAX_CARD_BYTES,
  MAX_SVG_BYTES,
  MIN_CARD_IMAGES,
  checkSvgText,
  formatMB,
  looksLikeSvgFile,
} from "@/lib/svg";
import { viewLabel } from "@/lib/card-views";

type Props = {
  card?: Card;
  action: (prev: CardFormState, formData: FormData) => Promise<CardFormState>;
};

type ImageItem =
  | { key: string; kind: "existing"; index: number; src: string }
  | { key: string; kind: "new"; file: File; src: string };

const inputClass =
  "rounded-lg border border-navy/15 bg-white px-3 py-2 text-navy outline-none focus:border-vermilion";

function initialItems(card?: Card): ImageItem[] {
  return (card?.images ?? []).map((src, index) => ({
    key: `e${index}`,
    kind: "existing",
    index,
    src,
  }));
}

export function CardForm({ card, action }: Props) {
  const isEdit = Boolean(card);
  const [state, formAction, pending] = useActionState(action, { error: null });
  const [clientError, setClientError] = useState<string | null>(null);
  const [items, setItems] = useState<ImageItem[]>(() => initialItems(card));
  const previewUrls = useRef<Set<string>>(new Set());

  const newFiles = items.filter((i): i is Extract<ImageItem, { kind: "new" }> => i.kind === "new");
  // Tells the server the final order: "e:<existing index>" or "n:<position in new files>".
  const order = items.map((i) =>
    i.kind === "existing" ? `e:${i.index}` : `n:${newFiles.indexOf(i)}`,
  );

  // Free preview URLs when the form goes away.
  useEffect(() => {
    const urls = previewUrls.current;
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  async function addFiles(list: FileList | null) {
    if (!list?.length) return;
    setClientError(null);
    const files: File[] = [];

    for (const file of Array.from(list)) {
      if (!looksLikeSvgFile(file)) {
        setClientError(`"${file.name}" is not an SVG. Only .svg images can be uploaded.`);
        return;
      }
      if (file.size > MAX_SVG_BYTES) {
        setClientError(
          `"${file.name}" is ${formatMB(file.size)}; the limit is ${formatMB(MAX_SVG_BYTES)} per image.`,
        );
        return;
      }
      const problem = checkSvgText(await file.text());
      if (problem) {
        setClientError(`"${file.name}" ${problem}.`);
        return;
      }
      files.push(file);
    }

    const newBytes = [...newFiles.map((i) => i.file), ...files].reduce((sum, f) => sum + f.size, 0);
    if (newBytes > MAX_CARD_BYTES) {
      setClientError(`New images total ${formatMB(newBytes)}; the limit is ${formatMB(MAX_CARD_BYTES)} per card.`);
      return;
    }

    if (items.length + files.length > MAX_CARD_IMAGES) {
      setClientError(`A card can have at most ${MAX_CARD_IMAGES} images.`);
      return;
    }

    const added: ImageItem[] = files.map((file) => {
      const src = URL.createObjectURL(file);
      previewUrls.current.add(src);
      return { key: src, kind: "new", file, src };
    });
    setItems((prev) => [...prev, ...added]);
  }

  function move(from: number, to: number) {
    setItems((prev) => {
      if (to < 0 || to >= prev.length) return prev;
      const next = [...prev];
      const [it] = next.splice(from, 1);
      next.splice(to, 0, it);
      return next;
    });
  }

  function remove(key: string) {
    setItems((prev) => prev.filter((i) => i.key !== key));
  }

  const changedImages =
    items.length !== (card?.images.length ?? 0) || items.some((i, pos) => i.kind === "new" || i.index !== pos);

  const error = clientError ?? state.error;

  return (
    <form
      onSubmit={(e) => {
        // Submit manually so React doesn't clear the form if saving fails.
        e.preventDefault();
        setClientError(null);
        if (items.length < MIN_CARD_IMAGES) {
          setClientError(`Please add at least ${MIN_CARD_IMAGES} SVG images (front and back).`);
          return;
        }
        const formData = new FormData(e.currentTarget);
        newFiles.forEach((i) => formData.append("images", i.file));
        startTransition(() => formAction(formData));
      }}
      className="grid gap-8 lg:grid-cols-[1fr_1.1fr]"
    >
      {card && <input type="hidden" name="id" value={card.id} />}
      <input type="hidden" name="image_order" value={JSON.stringify(order)} />

      {/* Details */}
      <div className="flex flex-col gap-4 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-navy/10">
        <label className="flex flex-col gap-1.5 text-sm text-navy/80">
          Title
          <input name="title" required defaultValue={card?.title} className={inputClass} />
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5 text-sm text-navy/80">
            Function
            <select name="occasion" required defaultValue={card?.occasion ?? ""} className={inputClass}>
              <option value="" disabled>
                Choose a function
              </option>
              {FUNCTIONS.map((f) => (
                <option key={f.slug} value={f.slug}>
                  {f.label}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5 text-sm text-navy/80">
            Religion
            <select name="religion" defaultValue={card?.religion ?? ""} className={inputClass}>
              <option value="">Any / not specific</option>
              {RELIGIONS.map((r) => (
                <option key={r.slug} value={r.slug}>
                  {r.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="flex flex-col gap-1.5 text-sm text-navy/80">
          Price per card (₹)
          <input
            name="price"
            type="number"
            min="0"
            step="0.01"
            required
            defaultValue={card?.price}
            className={inputClass}
          />
        </label>

        <label className="flex flex-col gap-1.5 text-sm text-navy/80">
          Description
          <textarea
            name="description"
            rows={4}
            defaultValue={card?.description ?? ""}
            className={inputClass}
          />
        </label>

        <label className="flex items-center gap-2 text-sm text-navy/80">
          <input type="checkbox" name="is_featured" defaultChecked={card?.is_featured} />
          Feature on homepage
        </label>
      </div>

      {/* Images */}
      <div className="flex flex-col gap-4 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-navy/10">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="font-display text-lg text-navy">Carousel images</h3>
          <span className="text-xs text-navy/50">
            SVG only · max {formatMB(MAX_SVG_BYTES)} each · {items.length}/{MAX_CARD_IMAGES} (min {MIN_CARD_IMAGES})
          </span>
        </div>

        <div className="grid grid-cols-3 gap-3">
          {items.map((item, pos) => (
            <div key={item.key} className="flex flex-col gap-1.5">
              <div className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.src}
                  alt={viewLabel(pos)}
                  className={`aspect-[3/4] w-full rounded-lg bg-paper-dim object-contain ${
                    item.kind === "new" ? "ring-2 ring-vermilion/40" : "ring-1 ring-navy/10"
                  }`}
                />
                <button
                  type="button"
                  onClick={() => remove(item.key)}
                  aria-label={`Remove ${viewLabel(pos)} image`}
                  className="absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-navy shadow ring-1 ring-navy/10 hover:text-vermilion"
                >
                  <X size={14} />
                </button>
                {item.kind === "new" && (
                  <span className="absolute left-1.5 top-1.5 rounded bg-vermilion px-1.5 py-0.5 text-[10px] uppercase tracking-wider text-white">
                    New
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between text-xs text-navy/70">
                <button
                  type="button"
                  onClick={() => move(pos, pos - 1)}
                  disabled={pos === 0}
                  aria-label="Move earlier"
                  className="rounded p-1 hover:bg-paper-dim disabled:opacity-25"
                >
                  <ChevronLeft size={14} />
                </button>
                <span className="font-medium">
                  {pos + 1}. {viewLabel(pos)}
                </span>
                <button
                  type="button"
                  onClick={() => move(pos, pos + 1)}
                  disabled={pos === items.length - 1}
                  aria-label="Move later"
                  className="rounded p-1 hover:bg-paper-dim disabled:opacity-25"
                >
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          ))}

          {items.length < MAX_CARD_IMAGES && (
            <label className="flex aspect-[3/4] cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-navy/20 text-center text-xs text-navy/60 hover:border-vermilion hover:text-vermilion">
              <ImagePlus size={22} />
              {items.length === 0 ? "Add front & back SVGs" : "Add SVG"}
              <input
                type="file"
                accept=".svg,image/svg+xml"
                multiple
                className="sr-only"
                onChange={(e) => {
                  addFiles(e.target.files);
                  e.target.value = "";
                }}
              />
            </label>
          )}
        </div>

        <div className="flex items-start justify-between gap-4">
          <p className="text-xs text-navy/50">
            Customers swipe through these in order: front, back, then dimensions or other views.
            Use the arrows to reorder. The first image is the cover in listings.
          </p>
          {isEdit && changedImages && (
            <button
              type="button"
              onClick={() => setItems(initialItems(card))}
              className="flex shrink-0 items-center gap-1 text-xs text-navy/60 hover:text-vermilion"
            >
              <RotateCcw size={12} />
              Reset images
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-3 lg:col-span-2">
        {error && (
          <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </p>
        )}
        <div className="flex items-center gap-3">
          <button
            type="submit"
            disabled={pending}
            className="rounded-full bg-navy px-8 py-3 text-sm font-semibold uppercase tracking-wider text-paper hover:bg-vermilion disabled:opacity-60"
          >
            {pending ? "Saving..." : isEdit ? "Save changes" : "Upload card"}
          </button>
          <Link href="/admin/cards" className="text-sm text-navy/60 hover:text-vermilion">
            Cancel
          </Link>
        </div>
      </div>
    </form>
  );
}
