"use client";

import Link from "next/link";
import { startTransition, useActionState, useEffect, useMemo, useState } from "react";
import { AlertTriangle, ArrowLeft, CheckCircle2, Eye, FileArchive, FolderTree, Undo2, X } from "lucide-react";
import { FUNCTIONS, RELIGIONS, functionBySlug, religionBySlug } from "@/lib/taxonomy";
import { MAX_ZIP_BYTES, parseCardZip, type ZipCard } from "@/lib/card-zip";
import { viewLabel } from "@/lib/card-views";
import type { Card } from "@/lib/types";
import { CardTile } from "@/components/CardTile";
import { CardDetail } from "@/components/CardDetail";
import { importCardsFromZip, type BulkImportState } from "@/app/admin/actions";

type Row = {
  path: string;
  include: boolean;
  title: string;
  occasion: string;
  religion: string;
  price: string;
  is_featured: boolean;
};

const cellInput =
  "w-full rounded border border-navy/15 bg-white px-2 py-1.5 text-sm text-navy outline-none focus:border-vermilion";

const initialState: BulkImportState = { error: null, imported: [], failed: [] };

export function BulkUpload() {
  const [state, formAction, pending] = useActionState(importCardsFromZip, initialState);

  const [zipFile, setZipFile] = useState<File | null>(null);
  const [parseError, setParseError] = useState<string | null>(null);
  const [cards, setCards] = useState<ZipCard[]>([]);
  const [skipped, setSkipped] = useState<string[]>([]);
  const [rows, setRows] = useState<Row[]>([]);
  const [reading, setReading] = useState(false);

  // Defaults applied to cards whose folders don't say otherwise.
  const [defaultOccasion, setDefaultOccasion] = useState("");
  const [defaultReligion, setDefaultReligion] = useState("");
  const [defaultPrice, setDefaultPrice] = useState("");

  // "setup": choose ZIP and details. "preview": see cards as customers will, remove any, then save.
  const [view, setView] = useState<"setup" | "preview">("setup");
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  // Preview images as blob URLs, freed when the ZIP changes or the page closes.
  const previews = useMemo(
    () =>
      cards.map((c) =>
        c.images.map((img) => URL.createObjectURL(new Blob([img.svg], { type: "image/svg+xml" }))),
      ),
    [cards],
  );
  useEffect(() => () => previews.flat().forEach((u) => URL.revokeObjectURL(u)), [previews]);

  async function onZipChosen(file: File | undefined) {
    setParseError(null);
    setCards([]);
    setRows([]);
    setSkipped([]);
    setZipFile(file ?? null);
    if (!file) return;
    if (file.size > MAX_ZIP_BYTES) {
      setParseError("The ZIP file is larger than 40 MB. Split it into smaller ZIPs.");
      return;
    }

    setReading(true);
    const result = parseCardZip(new Uint8Array(await file.arrayBuffer()), file.name);
    setReading(false);

    if (result.error) {
      setParseError(result.error);
      return;
    }
    setCards(result.cards);
    setSkipped(result.skipped);
    setRows(
      result.cards.map((c) => ({
        path: c.path,
        include: c.errors.length === 0,
        title: c.title,
        occasion: "",
        religion: "",
        price: "",
        is_featured: false,
      })),
    );
  }

  // After a successful import, clear the preview so the same ZIP isn't imported twice.
  const [handledState, setHandledState] = useState(state);
  if (state !== handledState) {
    setHandledState(state);
    if (state.imported.length > 0) {
      setCards([]);
      setRows([]);
      setSkipped([]);
      setZipFile(null);
      setView("setup");
      setOpenIndex(null);
    }
  }

  function update(index: number, patch: Partial<Row>) {
    setRows((prev) => prev.map((r, i) => (i === index ? { ...r, ...patch } : r)));
  }

  // What will actually be sent, with defaults filled in.
  const resolved = rows.map((r) => ({
    ...r,
    occasion: r.occasion || defaultOccasion,
    religion: r.religion || defaultReligion,
    price: r.price || defaultPrice,
  }));
  const selected = resolved.filter((r, i) => r.include && cards[i]?.errors.length === 0);
  const missing = selected.filter((r) => !r.title.trim() || !r.occasion || r.price === "");
  const validCount = cards.filter((c) => c.errors.length === 0).length;

  // Unsaved cards shaped exactly like stored ones, for the customer-view preview.
  const previewCards: { index: number; card: Card }[] = resolved.flatMap((r, i) =>
    r.include && cards[i]?.errors.length === 0
      ? [
          {
            index: i,
            card: {
              id: `preview-${i}`,
              title: r.title.trim(),
              description: null,
              price: Number(r.price),
              images: previews[i] ?? [],
              religion: r.religion || null,
              occasion: r.occasion || null,
              is_featured: r.is_featured,
              created_at: "",
            },
          },
        ]
      : [],
  );
  const removedInPreview = rows.flatMap((r, i) =>
    !r.include && cards[i]?.errors.length === 0 ? [{ index: i, title: r.title }] : [],
  );
  const openCard = previewCards.find((p) => p.index === openIndex)?.card ?? null;

  useEffect(() => {
    if (openIndex === null) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpenIndex(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openIndex]);

  const done = !pending && (state.imported.length > 0 || state.failed.length > 0);

  return (
    <div className="flex flex-col gap-6">
      {/* How to structure the ZIP */}
      {view === "setup" && (
      <div className="grid gap-6 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-navy/10 md:grid-cols-[1fr_auto]">
        <div>
          <h3 className="flex items-center gap-2 font-display text-lg text-navy">
            <FolderTree size={18} /> How to prepare the ZIP
          </h3>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm text-navy/70">
            <li>
              <strong>One folder per card.</strong> The folder name becomes the card title.
            </li>
            <li>
              Put <strong>at least 2 SVG images</strong> in each card folder: front, back and
              optionally a dimensions view (max 8 images, 5 MB each, 10 MB per card).
            </li>
            <li>
              Name files <code>front.svg</code>, <code>back.svg</code>, <code>dimensions.svg</code>{" "}
              (or number them <code>1.svg</code>, <code>2.svg</code>…) to set the carousel order.
            </li>
            <li>
              Don&apos;t put function or religion folders in the ZIP. After choosing the ZIP you set
              the function, religion and price below, for all cards at once or card by card.
            </li>
          </ul>
        </div>
        <pre className="self-start rounded-lg bg-paper-dim p-4 text-xs leading-relaxed text-navy/80">
          {`cards.zip
├─ Royal Peacock/
│  ├─ front.svg
│  ├─ back.svg
│  └─ dimensions.svg
├─ Golden Mandap/
│  ├─ front.svg
│  └─ back.svg
└─ Little Star/
   ├─ front.svg
   └─ back.svg`}
        </pre>
      </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          // Pressing Enter in a field must not save; saving happens only from the preview.
          if (!zipFile || view !== "preview") return;
          const formData = new FormData();
          formData.set("zip", zipFile);
          formData.set("rows", JSON.stringify(selected));
          startTransition(() => formAction(formData));
        }}
        className="flex flex-col gap-6"
      >

        {view === "setup" && (
        <>
        {/* Step 1: choose ZIP + defaults */}
        <div className="grid gap-4 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-navy/10 md:grid-cols-4">
          <label className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-navy/20 p-4 text-center text-sm text-navy/70 hover:border-vermilion hover:text-vermilion md:row-span-2">
            <FileArchive size={26} />
            {reading ? "Reading ZIP…" : (zipFile?.name ?? "Choose a ZIP file")}
            <span className="text-xs text-navy/40">Max 40 MB</span>
            <input
              type="file"
              accept=".zip,application/zip"
              className="sr-only"
              onChange={(e) => {
                onZipChosen(e.target.files?.[0]);
                e.target.value = ""; // allow choosing the same ZIP again
              }}
            />
          </label>

          <p className="text-sm text-navy/60 md:col-span-3">
            Choose the function, religion and price for all cards in this ZIP. You can override
            any of them for an individual card in the list below.
          </p>
          <label className="flex flex-col gap-1.5 text-sm text-navy/80">
            Function
            <select value={defaultOccasion} onChange={(e) => setDefaultOccasion(e.target.value)} className={cellInput}>
              <option value="">Choose…</option>
              {FUNCTIONS.map((f) => (
                <option key={f.slug} value={f.slug}>
                  {f.label}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1.5 text-sm text-navy/80">
            Religion
            <select value={defaultReligion} onChange={(e) => setDefaultReligion(e.target.value)} className={cellInput}>
              <option value="">Any / not specific</option>
              {RELIGIONS.map((r) => (
                <option key={r.slug} value={r.slug}>
                  {r.label}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1.5 text-sm text-navy/80">
            Price per card (₹)
            <input
              type="number"
              min="0"
              step="0.01"
              value={defaultPrice}
              onChange={(e) => setDefaultPrice(e.target.value)}
              className={cellInput}
            />
          </label>
        </div>

        {parseError && (
          <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
            {parseError}
          </p>
        )}

        {/* Step 2: review */}
        {cards.length > 0 && (
          <div className="rounded-2xl bg-white shadow-sm ring-1 ring-navy/10">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-navy/10 px-6 py-4">
              <h3 className="font-display text-lg text-navy">
                Found {cards.length} card{cards.length === 1 ? "" : "s"}
                {validCount < cards.length && (
                  <span className="ml-2 text-sm text-red-600">({cards.length - validCount} with problems)</span>
                )}
              </h3>
              <div className="flex gap-3 text-xs">
                <button
                  type="button"
                  onClick={() => setRows((p) => p.map((r, i) => ({ ...r, include: cards[i].errors.length === 0 })))}
                  className="text-navy/60 hover:text-vermilion"
                >
                  Select all valid
                </button>
                <button
                  type="button"
                  onClick={() => setRows((p) => p.map((r) => ({ ...r, include: false })))}
                  className="text-navy/60 hover:text-vermilion"
                >
                  Select none
                </button>
              </div>
            </div>

            <ul className="divide-y divide-navy/10">
              {cards.map((card, i) => {
                const row = rows[i];
                const r = resolved[i];
                const broken = card.errors.length > 0;
                return (
                  <li key={card.path || "(root)"} className={`grid gap-4 px-6 py-4 lg:grid-cols-[auto_1fr] ${broken ? "bg-red-50/40" : ""}`}>
                    <div className="flex items-start gap-3">
                      <input
                        type="checkbox"
                        checked={row.include}
                        disabled={broken}
                        onChange={(e) => update(i, { include: e.target.checked })}
                        aria-label={`Import ${row.title}`}
                        className="mt-1"
                      />
                      <div className="flex gap-2">
                        {previews[i]?.map((src, j) => (
                          <figure key={src} className="w-16 text-center">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={src} alt="" className="aspect-[3/4] w-16 rounded bg-paper-dim object-contain ring-1 ring-navy/10" />
                            <figcaption className="mt-1 truncate text-[10px] text-navy/50" title={card.images[j].name}>
                              {viewLabel(j)}
                            </figcaption>
                          </figure>
                        ))}
                      </div>
                    </div>

                    <div className="flex min-w-0 flex-col gap-2">
                      <p className="truncate text-xs text-navy/40" title={card.path}>
                        {card.path || "(top level of ZIP)"}
                      </p>
                      <div className="grid gap-2 sm:grid-cols-[2fr_1.2fr_1.2fr_0.8fr_auto]">
                        <input
                          value={row.title}
                          onChange={(e) => update(i, { title: e.target.value })}
                          placeholder="Title"
                          aria-label="Title"
                          disabled={broken}
                          className={cellInput}
                        />
                        <select
                          value={row.occasion}
                          onChange={(e) => update(i, { occasion: e.target.value })}
                          aria-label="Function"
                          disabled={broken}
                          className={cellInput}
                        >
                          <option value="">
                            {defaultOccasion ? `As above (${functionBySlug(defaultOccasion)?.label})` : "Function…"}
                          </option>
                          {FUNCTIONS.map((f) => (
                            <option key={f.slug} value={f.slug}>
                              {f.label}
                            </option>
                          ))}
                        </select>
                        <select
                          value={row.religion}
                          onChange={(e) => update(i, { religion: e.target.value })}
                          aria-label="Religion"
                          disabled={broken}
                          className={cellInput}
                        >
                          <option value="">{defaultReligion ? `As above (${religionBySlug(defaultReligion)?.label})` : "Any religion"}</option>
                          {RELIGIONS.map((rel) => (
                            <option key={rel.slug} value={rel.slug}>
                              {rel.label}
                            </option>
                          ))}
                        </select>
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={row.price}
                          onChange={(e) => update(i, { price: e.target.value })}
                          placeholder={defaultPrice ? `₹${defaultPrice}` : "₹ Price"}
                          aria-label="Price"
                          disabled={broken}
                          className={cellInput}
                        />
                        <label className="flex items-center gap-1.5 text-xs text-navy/70">
                          <input
                            type="checkbox"
                            checked={row.is_featured}
                            disabled={broken}
                            onChange={(e) => update(i, { is_featured: e.target.checked })}
                          />
                          Featured
                        </label>
                      </div>
                      {broken ? (
                        <ul className="text-xs text-red-700">
                          {card.errors.map((err) => (
                            <li key={err} className="flex items-start gap-1">
                              <AlertTriangle size={12} className="mt-0.5 shrink-0" /> {err}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        row.include &&
                        (!r.occasion || r.price === "") && (
                          <p className="text-xs text-amber-700">
                            Needs {[!r.occasion && "a function", r.price === "" && "a price"].filter(Boolean).join(" and ")}.
                          </p>
                        )
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>

            {skipped.length > 0 && (
              <details className="border-t border-navy/10 px-6 py-3 text-xs text-navy/60">
                <summary className="cursor-pointer">
                  {skipped.length} file{skipped.length === 1 ? "" : "s"} skipped
                </summary>
                <ul className="mt-2 max-h-40 list-disc overflow-y-auto pl-5">
                  {skipped.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              </details>
            )}
          </div>
        )}

        </>
        )}

        {/* Step 3: preview exactly as customers will see it */}
        {view === "preview" && (
          <div className="flex flex-col gap-6">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-navy/10">
              <div>
                <h3 className="flex items-center gap-2 font-display text-lg text-navy">
                  <Eye size={18} /> Preview: {previewCards.length} card{previewCards.length === 1 ? "" : "s"}
                </h3>
                <p className="mt-1 text-sm text-navy/60">
                  This is how the cards will look in the shop. Click a card to see its page, swipe
                  or use the arrows to check every image, and remove anything you don&apos;t want.
                  Nothing is saved until you press <strong>Proceed</strong>.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setView("setup")}
                className="flex items-center gap-1.5 text-sm text-navy/60 hover:text-vermilion"
              >
                <ArrowLeft size={14} /> Back to details
              </button>
            </div>

            {previewCards.length === 0 ? (
              <p className="rounded-lg bg-amber-50 px-4 py-3 text-sm text-amber-800">
                All cards have been removed. Restore some below or go back to the details.
              </p>
            ) : (
              <div className="bg-paper px-2 py-6 sm:px-4">
                <div className="grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-4 md:gap-x-8">
                  {previewCards.map(({ index, card }) => (
                    <CardTile
                      key={card.id}
                      card={card}
                      preview={{
                        onOpen: () => setOpenIndex(index),
                        onRemove: () => update(index, { include: false }),
                      }}
                    />
                  ))}
                </div>
              </div>
            )}

            {removedInPreview.length > 0 && (
              <div className="rounded-lg bg-white px-4 py-3 text-sm ring-1 ring-navy/10">
                <p className="text-navy/60">Removed (won&apos;t be saved):</p>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {removedInPreview.map((r) => (
                    <li key={r.index}>
                      <button
                        type="button"
                        onClick={() => update(r.index, { include: true })}
                        className="flex items-center gap-1.5 rounded-full border border-navy/15 px-3 py-1 text-xs text-navy/70 hover:border-vermilion hover:text-vermilion"
                      >
                        <Undo2 size={12} /> {r.title || "(untitled)"}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Customer card page, opened from a preview tile */}
        {view === "preview" && openCard && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`Preview of ${openCard.title}`}
            className="fixed inset-0 z-50 overflow-y-auto bg-navy/60 p-4 backdrop-blur-sm"
            onClick={() => setOpenIndex(null)}
          >
            <div
              className="relative mx-auto my-8 max-w-6xl bg-paper shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-3 border-b border-navy/10 bg-white px-5 py-3">
                <span className="text-xs font-medium uppercase tracking-[0.2em] text-navy/50">
                  Customer view preview
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      if (openIndex !== null) update(openIndex, { include: false });
                      setOpenIndex(null);
                    }}
                    className="flex items-center gap-1 rounded-full bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700"
                  >
                    <X size={12} /> Remove this card
                  </button>
                  <button
                    type="button"
                    onClick={() => setOpenIndex(null)}
                    aria-label="Close preview"
                    className="flex h-8 w-8 items-center justify-center rounded-full text-navy hover:bg-paper-dim"
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>
              <CardDetail card={openCard} preview />
            </div>
          </div>
        )}

        {/* Result of the import */}
        {state.error && (
          <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
            {state.error}
          </p>
        )}
        {done && (
          <div role="status" className="flex flex-col gap-2 rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
            {state.imported.length > 0 && (
              <p className="flex items-center gap-2 font-medium">
                <CheckCircle2 size={16} /> Imported {state.imported.length} card
                {state.imported.length === 1 ? "" : "s"}.{" "}
                <Link href="/admin/cards" className="underline">
                  View all cards
                </Link>
              </p>
            )}
            {state.failed.length > 0 && (
              <ul className="text-red-700">
                {state.failed.map((f) => (
                  <li key={f.path}>
                    <strong>{f.path}</strong>: {f.reason}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {cards.length > 0 && view === "preview" && (
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="submit"
              disabled={pending || selected.length === 0 || missing.length > 0}
              className="rounded-full bg-navy px-8 py-3 text-sm font-semibold uppercase tracking-wider text-paper hover:bg-vermilion disabled:opacity-50"
            >
              {pending
                ? "Saving…"
                : `Proceed & save ${selected.length} card${selected.length === 1 ? "" : "s"}`}
            </button>
            <button
              type="button"
              onClick={() => setView("setup")}
              disabled={pending}
              className="text-sm text-navy/60 hover:text-vermilion"
            >
              Back to details
            </button>
          </div>
        )}

        {cards.length > 0 && view === "setup" && (
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => {
                setView("preview");
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              disabled={selected.length === 0 || missing.length > 0}
              className="flex items-center gap-2 rounded-full bg-navy px-8 py-3 text-sm font-semibold uppercase tracking-wider text-paper hover:bg-vermilion disabled:opacity-50"
            >
              <Eye size={16} />
              Preview {selected.length} card{selected.length === 1 ? "" : "s"}
            </button>
            {missing.length > 0 && (
              <span className="text-sm text-amber-700">
                {missing.length} selected card{missing.length === 1 ? " is" : "s are"} missing a title, function or
                price.
              </span>
            )}
          </div>
        )}
      </form>
    </div>
  );
}
