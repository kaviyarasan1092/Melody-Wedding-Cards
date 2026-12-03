"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Plus, X } from "lucide-react";
import type { Card } from "@/lib/types";
import { useCartStore } from "@/lib/cart-store";
import { functionBySlug, religionBySlug } from "@/lib/taxonomy";
import { CardCarousel } from "@/components/CardCarousel";

type PreviewHandlers = {
  /** Open the customer detail view for this card. */
  onOpen: () => void;
  onRemove: () => void;
};

/**
 * In `preview` mode (admin bulk upload) the tile looks exactly as customers
 * see it, but opens a detail preview instead of navigating, and the cart
 * button does nothing.
 */
export function CardTile({ card, preview }: { card: Card; preview?: PreviewHandlers }) {
  const addItem = useCartStore((s) => s.addItem);
  const cover = card.images?.[0] ?? null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="group relative flex flex-col"
    >
      {preview && (
        <button
          type="button"
          onClick={preview.onRemove}
          aria-label={`Remove ${card.title}`}
          className="absolute -right-2 -top-2 z-10 flex items-center gap-1 rounded-full bg-red-600 px-2.5 py-1 text-xs font-medium text-white shadow-md hover:bg-red-700"
        >
          <X size={12} /> Remove
        </button>
      )}
      <TileTarget
        href={`/cards/${card.id}`}
        onOpen={preview?.onOpen}
        className="relative block aspect-[3/4] overflow-hidden bg-paper p-3 shadow-[0_18px_40px_-28px_rgba(20,43,63,0.55)] ring-1 ring-navy/10 transition-transform duration-500 group-hover:-translate-y-1.5"
      >
        <div className="relative h-full w-full overflow-hidden bg-paper-dim">
          <CardCarousel images={card.images ?? []} title={card.title} variant="tile" />
        </div>
        {card.is_featured && (
          <span className="absolute left-0 top-6 bg-vermilion px-3 py-1 text-[10px] font-medium uppercase tracking-[0.2em] text-paper">
            Featured
          </span>
        )}
      </TileTarget>

      <div className="flex flex-1 flex-col pt-4">
        {(card.occasion || card.religion) && (
          <span className="text-[11px] font-medium uppercase tracking-[0.2em] text-vermilion">
            {[functionBySlug(card.occasion)?.label, religionBySlug(card.religion)?.label]
              .filter(Boolean)
              .join(" · ")}
          </span>
        )}
        <TileTarget href={`/cards/${card.id}`} onOpen={preview?.onOpen}>
          <h3 className="mt-1 line-clamp-1 font-display text-xl text-navy transition-colors group-hover:text-vermilion">
            {card.title}
          </h3>
        </TileTarget>
        <div className="mt-auto flex items-center justify-between pt-3">
          <span className="text-lg text-navy">₹{card.price}</span>
          <button
            onClick={() =>
              !preview &&
              addItem({
                cardId: card.id,
                title: card.title,
                price: card.price,
                image: cover,
              })
            }
            aria-label={`Add ${card.title} to shortlist`}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-navy/20 text-navy transition-colors hover:border-vermilion hover:bg-vermilion hover:text-paper"
          >
            <Plus size={16} />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

/** A link to the card page, or (in preview mode) a button that opens the preview. */
function TileTarget({
  href,
  onOpen,
  className,
  children,
}: {
  href: string;
  onOpen?: () => void;
  className?: string;
  children: React.ReactNode;
}) {
  if (!onOpen) {
    return (
      <Link href={href} className={className}>
        {children}
      </Link>
    );
  }
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onOpen}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onOpen();
        }
      }}
      className={`cursor-pointer ${className ?? ""}`}
    >
      {children}
    </div>
  );
}
