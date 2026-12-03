"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { functionBySlug } from "@/lib/taxonomy";
import { SectionHeading } from "@/components/SectionHeading";
import { CollectionPlaceholder } from "@/components/CollectionPlaceholder";
import { HomeOccasionArt, hasHomeOccasionArt } from "@/components/scenes/homeOccasions";

// The occasions highlighted on the homepage; the rest live on /categories.
const HIGHLIGHTED = ["marriage", "engagement", "birthday", "house-warming"];

export function CategoryShowcase() {
  const categories = HIGHLIGHTED.map((slug) => {
    const fn = functionBySlug(slug)!;
    return { id: slug, slug, name: fn.label };
  });

  return (
    <section className="mx-auto max-w-7xl px-5 py-24 md:px-8 md:py-32">
      <SectionHeading
        number="02"
        eyebrow="Collections"
        title={
          <>
            Find the right <em className="text-vermilion">tune</em> for your
            occasion
          </>
        }
        action={
          <Link
            href="/categories"
            className="group inline-flex items-center gap-2 self-start border-b border-navy/30 pb-1 text-sm font-medium uppercase tracking-[0.2em] text-navy transition-colors hover:border-vermilion hover:text-vermilion md:self-auto"
          >
            All occasions
            <ArrowUpRight size={16} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        }
      />

      <div className="grid grid-cols-2 gap-x-5 gap-y-12 md:grid-cols-4 md:gap-x-8">
        {categories.map((cat, idx) => (
          <motion.div
            key={cat.id}
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.6, delay: idx * 0.08, ease: [0.22, 1, 0.36, 1] }}
            className={idx % 2 === 1 ? "md:mt-12" : ""}
          >
            <Link href={`/cards?function=${cat.slug}`} className="group block">
              <div className="relative aspect-[3/4] overflow-hidden rounded-t-full bg-navy ring-1 ring-navy/10">
                {/* Always the designed artwork, never an uploaded card. */}
                {hasHomeOccasionArt(cat.slug) ? (
                  <HomeOccasionArt slug={cat.slug} name={cat.name} />
                ) : (
                  <CollectionPlaceholder name={cat.name} index={idx} />
                )}
                <div className="absolute inset-0 bg-vermilion/0 transition-colors duration-500 group-hover:bg-vermilion/15" />
              </div>
              <div className="mt-5 flex items-start justify-between gap-3 border-t border-navy/15 pt-4">
                <div>
                  <span className="font-display text-sm italic text-vermilion">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-1 font-display text-xl leading-tight text-navy md:text-2xl">
                    {cat.name}
                  </h3>
                </div>
                <ArrowUpRight
                  size={20}
                  className="mt-1 shrink-0 text-navy/40 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-vermilion"
                />
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
