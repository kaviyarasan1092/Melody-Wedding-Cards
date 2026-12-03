"use client";

import { motion } from "framer-motion";
import { SectionHeading } from "@/components/SectionHeading";

const TESTIMONIALS = [
  {
    name: "Priya & Arjun",
    occasion: "Wedding Invitations",
    quote:
      "The design felt like it was made just for us. The WhatsApp ordering made it so easy to get exactly what we wanted without any back and forth.",
  },
  {
    name: "Meera R.",
    occasion: "Daughter's Birthday",
    quote:
      "So many options and the quality was beautiful. Loved how quickly they replied on WhatsApp with a quote.",
  },
  {
    name: "Karthik S.",
    occasion: "House Warming",
    quote:
      "Unique designs, not the templates you see everywhere else. Highly recommend Melody Cards for anyone who wants something different.",
  },
];

export function Testimonials({ number = "05" }: { number?: string }) {
  return (
    <section id="about" className="mx-auto max-w-7xl px-5 py-24 md:px-8 md:py-32">
      <SectionHeading
        number={number}
        eyebrow="Kind words"
        align="center"
        title={
          <>
            Stories from our <em className="text-vermilion">celebrations</em>
          </>
        }
      />

      <div className="grid gap-10 md:grid-cols-3 md:gap-0 md:divide-x md:divide-navy/10">
        {TESTIMONIALS.map((t, idx) => (
          <motion.figure
            key={t.name}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.6, delay: idx * 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col md:px-10 first:md:pl-0 last:md:pr-0"
          >
            <span
              className="font-display text-7xl leading-none text-vermilion"
              aria-hidden="true"
            >
              &ldquo;
            </span>
            <blockquote className="-mt-4 font-display text-xl leading-snug text-navy md:text-[1.35rem]">
              {t.quote}
            </blockquote>
            <figcaption className="mt-auto flex items-center gap-4 pt-8">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-peach-light font-display text-lg text-navy">
                {t.name.charAt(0)}
              </span>
              <span>
                <span className="block font-medium text-navy">{t.name}</span>
                <span className="text-xs uppercase tracking-[0.18em] text-navy/50">
                  {t.occasion}
                </span>
              </span>
            </figcaption>
          </motion.figure>
        ))}
      </div>
    </section>
  );
}
