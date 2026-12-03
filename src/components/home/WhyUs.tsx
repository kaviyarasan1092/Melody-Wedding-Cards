"use client";

import { motion } from "framer-motion";
import { SectionHeading } from "@/components/SectionHeading";

const POINTS = [
  {
    numeral: "i.",
    title: "Unique designs",
    desc: "Every card is composed in-house — you won't find our designs on a hundred other sites.",
  },
  {
    numeral: "ii.",
    title: "WhatsApp first",
    desc: "No confusing checkout forms. Pick your favourites and chat with us directly for pricing and edits.",
  },
  {
    numeral: "iii.",
    title: "Custom touches",
    desc: "Names, dates, colours and wording — every design can be personalised to your celebration.",
  },
  {
    numeral: "iv.",
    title: "Pan-India delivery",
    desc: "Printed and shipped across India, with digital versions available instantly.",
  },
];

export function WhyUs({ number = "04" }: { number?: string }) {
  return (
    <section className="relative overflow-hidden bg-navy py-24 text-paper md:py-32">
      <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full border-[48px] border-vermilion/15" />
      <div className="relative mx-auto grid max-w-7xl gap-12 px-5 md:px-8 lg:grid-cols-[1fr_1.3fr] lg:gap-20">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <SectionHeading
            number={number}
            eyebrow="Why Melody Cards"
            tone="dark"
            title={
              <>
                Designed to be <em className="text-peach">remembered</em>
              </>
            }
            intro="An invitation is the first note your guests hear. We make sure it sets the right tone."
          />
          <div className="staff-lines hidden w-full text-paper/10 lg:block" />
        </div>

        <div className="grid gap-px overflow-hidden bg-paper/10 sm:grid-cols-2">
          {POINTS.map((point, idx) => (
            <motion.div
              key={point.title}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.6, delay: idx * 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="group bg-navy p-8 transition-colors hover:bg-navy-soft md:p-10"
            >
              <span className="font-display text-5xl italic text-vermilion">
                {point.numeral}
              </span>
              <h3 className="mt-6 font-display text-2xl">{point.title}</h3>
              <p className="mt-3 leading-relaxed text-paper/60">{point.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
