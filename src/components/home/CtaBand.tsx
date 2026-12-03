"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function CtaBand() {
  const number = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "";
  const text = encodeURIComponent(
    "Hi Melody Cards! I'd like to discuss a custom invitation design.",
  );

  return (
    <section className="mx-auto max-w-7xl px-5 md:px-8">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="invite-frame relative grid overflow-hidden bg-vermilion px-8 py-16 text-paper md:grid-cols-[1.4fr_1fr] md:items-center md:px-16 md:py-20"
      >
        <span
          className="pointer-events-none absolute -bottom-16 -right-6 font-display text-[16rem] leading-none text-navy/15 md:text-[20rem]"
          aria-hidden="true"
        >
          ♪
        </span>
        <div className="relative">
          <p className="text-xs font-medium uppercase tracking-[0.28em] text-paper/80">
            <span className="font-display text-sm normal-case italic tracking-normal">
              Encore
            </span>{" "}
            — Bespoke
          </p>
          <h2 className="mt-4 font-display text-4xl leading-[1.05] md:text-5xl">
            Can&apos;t find the <em>perfect</em> design?
          </h2>
          <p className="mt-5 max-w-lg text-lg text-paper/85">
            Tell us your theme, colours and story — we&apos;ll compose a
            custom invitation just for your celebration.
          </p>
        </div>
        <div className="relative mt-10 flex flex-col gap-4 md:mt-0 md:items-end">
          <a
            href={`https://wa.me/${number}?text=${text}`}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center justify-center gap-3 bg-navy px-8 py-4 text-sm font-medium uppercase tracking-[0.2em] text-paper transition-colors hover:bg-midnight"
          >
            Request custom design
            <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
          </a>
          <Link
            href="/categories"
            className="inline-flex items-center justify-center border border-paper/60 px-8 py-4 text-sm font-medium uppercase tracking-[0.2em] text-paper transition-colors hover:bg-paper hover:text-vermilion"
          >
            Browse collections
          </Link>
        </div>
      </motion.div>
    </section>
  );
}
