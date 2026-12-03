"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

const OCCASIONS = [
  "Weddings",
  "Engagements",
  "Birthdays",
  "Housewarmings",
  "Baby Showers",
  "Anniversaries",
  "Festivals",
  "Naming Ceremonies",
];

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] as const },
});

export function Hero() {
  return (
    <>
      <section className="paper-grain relative overflow-hidden">
        {/* Musical staff running across the hero */}
        <div className="pointer-events-none absolute inset-x-0 top-[58%] text-navy/[0.07]">
          <div className="staff-lines w-full" />
        </div>

        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 pb-20 pt-14 md:px-8 lg:grid-cols-[1.1fr_1fr] lg:gap-8 lg:pb-28 lg:pt-20">
          {/* Copy */}
          <div>
            <motion.p
              {...fadeUp(0)}
              className="flex items-center gap-3 text-xs font-medium uppercase tracking-[0.28em] text-vermilion"
            >
              <span className="font-display text-sm normal-case italic tracking-normal">
                Op. 01
              </span>
              <span className="h-px w-10 bg-vermilion/40" />
              Invitation Studio
            </motion.p>

            <motion.h1
              {...fadeUp(0.1)}
              className="mt-6 font-display text-[2.9rem] leading-[0.98] text-navy sm:text-6xl lg:text-[5.25rem]"
            >
              Every celebration
              <br />
              has a{" "}
              <span className="relative inline-block italic text-vermilion">
                melody
                <svg
                  viewBox="0 0 200 20"
                  className="absolute -bottom-2 left-0 h-3 w-full text-peach"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    d="M2 14 C 40 2, 80 2, 110 10 S 170 18, 198 6"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              .
            </motion.h1>

            <motion.p
              {...fadeUp(0.2)}
              className="mt-8 font-display text-2xl italic text-navy/80 md:text-[1.7rem]"
            >
              Let your invitation play it first.
            </motion.p>

            <motion.p
              {...fadeUp(0.28)}
              className="mt-4 max-w-lg text-lg leading-relaxed text-navy/60"
            >
              Wedding, engagement, birthday and festival invitations, designed
              in-house. Shortlist your favourites and send them to us on
              WhatsApp for a personalised quote.
            </motion.p>

            <motion.div
              {...fadeUp(0.36)}
              className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center"
            >
              <Link
                href="/categories"
                className="group inline-flex items-center justify-center gap-3 bg-navy px-8 py-4 text-sm font-medium uppercase tracking-[0.2em] text-paper transition-colors hover:bg-vermilion"
              >
                Browse Collections
                <ArrowRight
                  size={16}
                  className="transition-transform group-hover:translate-x-1"
                />
              </Link>
              <Link
                href="/#contact"
                className="inline-flex items-center justify-center self-center border-b-2 border-vermilion px-1 py-3 sm:self-auto text-sm font-medium uppercase tracking-[0.2em] text-navy transition-colors hover:text-vermilion"
              >
                Talk to us
              </Link>
            </motion.div>

            <motion.dl
              {...fadeUp(0.44)}
              className="mt-14 grid max-w-lg grid-cols-3 gap-4 border-t border-navy/10 pt-6"
            >
              {[
                ["Designed", "in-house"],
                ["Personalised", "for you"],
                ["Delivered", "Pan-India"],
              ].map(([a, b]) => (
                <div key={a}>
                  <dt className="font-display text-base text-navy sm:text-lg md:text-xl">{a}</dt>
                  <dd className="text-sm text-navy/50">{b}</dd>
                </div>
              ))}
            </motion.dl>
          </div>

          {/* Composed stack of invitations */}
          <div className="relative mx-auto h-[420px] w-full max-w-[460px] sm:h-[520px]">
            <div className="absolute right-[6%] top-[4%] h-56 w-56 rounded-full bg-vermilion sm:h-72 sm:w-72" />
            <div className="absolute bottom-[10%] left-[2%] h-24 w-24 rounded-full border-[10px] border-peach" />

            {/* Back card */}
            <motion.div
              initial={{ opacity: 0, y: 40, rotate: -14 }}
              animate={{ opacity: 1, y: 0, rotate: -9 }}
              transition={{ duration: 1, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="invite-frame absolute left-[4%] top-[12%] flex h-[300px] w-[210px] flex-col items-center justify-center bg-peach-light p-6 text-center text-navy shadow-xl sm:h-[360px] sm:w-[250px]"
            >
              <span className="text-[10px] uppercase tracking-[0.3em] text-navy/60">
                You&apos;re invited
              </span>
              <span className="mt-3 font-display text-3xl italic">Aadhya</span>
              <span className="font-display text-sm">turns one</span>
              <span className="mt-6 h-px w-12 bg-navy/30" />
              <span className="mt-3 text-[10px] uppercase tracking-[0.25em] text-navy/60">
                Sunday · 4 pm
              </span>
            </motion.div>

            {/* Front card */}
            <motion.div
              initial={{ opacity: 0, y: 60, rotate: 10 }}
              animate={{ opacity: 1, y: 0, rotate: 5 }}
              transition={{ duration: 1, delay: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="invite-frame absolute right-[2%] top-[18%] flex h-[340px] w-[240px] flex-col items-center justify-between bg-navy px-7 py-10 text-center text-peach shadow-2xl sm:h-[410px] sm:w-[290px]"
            >
              <span className="text-[10px] uppercase tracking-[0.35em] text-peach/80">
                Save the date
              </span>
              <div>
                <span className="block font-display text-4xl italic text-paper sm:text-5xl">
                  Kavya
                </span>
                <span className="my-2 block font-display text-2xl text-vermilion">&amp;</span>
                <span className="block font-display text-4xl italic text-paper sm:text-5xl">
                  Rohan
                </span>
              </div>
              <div className="w-full">
                <div className="staff-lines w-full text-peach/30" style={{ height: 29, backgroundSize: "100% 29px", backgroundImage: "repeating-linear-gradient(to bottom, currentColor 0, currentColor 1px, transparent 1px, transparent 7px)" }} />
                <span className="mt-3 block text-[10px] uppercase tracking-[0.3em]">
                  Chennai · February
                </span>
              </div>
            </motion.div>

            {/* Floating note */}
            <motion.span
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.9 }}
              className="animate-drift absolute bottom-[4%] right-[14%] font-display text-6xl text-navy"
              aria-hidden="true"
            >
              ♫
            </motion.span>
          </div>
        </div>
      </section>

      {/* Occasions marquee */}
      <div className="overflow-hidden border-y border-navy bg-vermilion py-4 text-paper">
        <div className="animate-marquee flex w-max items-center gap-10 whitespace-nowrap">
          {[...OCCASIONS, ...OCCASIONS].map((o, i) => (
            <span key={i} className="flex items-center gap-10 font-display text-2xl italic">
              {o}
              <span className="text-base not-italic text-navy" aria-hidden="true">
                ♪
              </span>
            </span>
          ))}
        </div>
      </div>
    </>
  );
}
