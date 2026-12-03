import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Card } from "@/lib/types";
import { CardTile } from "@/components/CardTile";
import { SectionHeading } from "@/components/SectionHeading";

export function FeaturedCards({ cards }: { cards: Card[] }) {
  if (cards.length === 0) return null;

  return (
    <section className="paper-grain bg-paper-dim py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <SectionHeading
          number="03"
          eyebrow="Handpicked"
          title={
            <>
              Featured <em className="text-vermilion">designs</em>
            </>
          }
          intro="Our current favourites — each one can be reworded, recoloured and printed for your celebration."
          action={
            <Link
              href="/categories"
              className="group inline-flex items-center gap-2 self-start border-b border-navy/30 pb-1 text-sm font-medium uppercase tracking-[0.2em] text-navy transition-colors hover:border-vermilion hover:text-vermilion md:self-auto"
            >
              View all
              <ArrowUpRight size={16} />
            </Link>
          }
        />

        <div className="grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-4 md:gap-x-8">
          {cards.map((card) => (
            <CardTile key={card.id} card={card} />
          ))}
        </div>
      </div>
    </section>
  );
}
