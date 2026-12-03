"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import type { Card } from "@/lib/types";
import { useCartStore } from "@/lib/cart-store";
import { buildWhatsappCardInquiryUrl } from "@/lib/whatsapp";
import { functionBySlug, religionBySlug } from "@/lib/taxonomy";
import { CardCarousel } from "@/components/CardCarousel";

/** `preview`: admin preview of an unsaved card — same look, no links or cart. */
export function CardDetail({ card, preview = false }: { card: Card; preview?: boolean }) {
  const images = card.images?.length ? card.images : [];
  const addItem = useCartStore((s) => s.addItem);

  return (
    <div className="mx-auto grid max-w-6xl grid-cols-1 items-start gap-10 px-5 py-14 md:grid-cols-[minmax(0,19rem)_1fr] md:gap-12 md:px-8 lg:grid-cols-[minmax(0,21rem)_1fr] lg:gap-16">
      {/* Kept compact so the whole card fits on screen; hover zoom shows detail. */}
      <div className="mx-auto w-full max-w-[17rem] sm:max-w-[19rem] md:max-w-none">
        <CardCarousel images={images} title={card.title} />
      </div>

      <div className="flex flex-col">
        <div className="flex flex-wrap gap-x-4 gap-y-1">
          {functionBySlug(card.occasion) && (
            <MaybeLink
              preview={preview}
              href={`/cards?function=${card.occasion}`}
              className="text-xs font-medium uppercase tracking-[0.28em] text-vermilion hover:underline"
            >
              {functionBySlug(card.occasion)?.label}
            </MaybeLink>
          )}
          {religionBySlug(card.religion) && (
            <MaybeLink
              preview={preview}
              href={`/cards?religion=${card.religion}`}
              className="text-xs font-medium uppercase tracking-[0.28em] text-navy/50 hover:text-vermilion"
            >
              {religionBySlug(card.religion)?.label}
            </MaybeLink>
          )}
        </div>
        <h1 className="mt-3 font-display text-4xl leading-tight text-navy md:text-5xl">
          {card.title}
        </h1>
        <p className="mt-5 font-display text-3xl text-vermilion">
          ₹{card.price}
        </p>

        {card.description && (
          <p className="mt-6 leading-relaxed text-navy/70">
            {card.description}
          </p>
        )}

        <div className="mt-10 flex flex-col gap-3 sm:flex-row">
          <button
            onClick={() =>
              !preview &&
              addItem({
                cardId: card.id,
                title: card.title,
                price: card.price,
                image: images[0] ?? null,
              })
            }
            className="flex items-center justify-center gap-2 bg-navy px-8 py-4 text-sm font-medium uppercase tracking-[0.2em] text-paper transition-colors hover:bg-vermilion"
          >
            <ShoppingBag size={16} />
            Add to Cart
          </button>
          <a
            href={preview ? undefined : buildWhatsappCardInquiryUrl(card.title, card.price)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 bg-[#25D366] px-8 py-4 text-sm font-medium uppercase tracking-[0.2em] text-white shadow-md transition-transform hover:scale-[1.02]"
          >
            Enquire on WhatsApp
          </a>
        </div>
      </div>
    </div>
  );
}

function MaybeLink({
  preview,
  href,
  className,
  children,
}: {
  preview: boolean;
  href: string;
  className: string;
  children: React.ReactNode;
}) {
  if (preview) return <span className={className}>{children}</span>;
  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}
