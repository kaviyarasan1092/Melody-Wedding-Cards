import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PRICE_RANGES } from "@/lib/taxonomy";
import type { BrowseTile } from "@/lib/types";

/**
 * Price ranges shown as invitation cards. Each tier's sample card gets a
 * little more elaborate — plain sheet, bordered card, ornamented card,
 * card in an envelope — so shoppers see what their budget looks like.
 * Once real designs exist in a range, the newest one replaces the sample.
 */
const TIERS = ["Simple & elegant", "Bordered classics", "Ornate designs", "Boxed & enveloped"];

function SampleInvite({ tier }: { tier: number }) {
  const lines = (
    <>
      <span className="hidden text-[8px] uppercase tracking-[0.3em] opacity-60 sm:inline">Together with their families</span>
      <span className="font-display text-xl italic leading-tight sm:mt-3 sm:text-2xl">Kavya</span>
      <span className="font-display text-sm text-vermilion">&amp;</span>
      <span className="font-display text-xl italic leading-tight sm:text-2xl">Rohan</span>
      <span className="mt-3 h-px w-10 bg-current opacity-30" />
      <span className="mt-2 hidden text-[8px] uppercase tracking-[0.25em] opacity-60 sm:inline">Request your presence</span>
    </>
  );

  if (tier === 0) {
    // Plain single sheet
    return (
      <div className="absolute inset-[14%] flex flex-col items-center justify-center bg-paper text-center text-navy shadow-lg">
        {lines}
      </div>
    );
  }

  if (tier === 1) {
    // Card with a printed double border
    return (
      <div className="absolute inset-[12%] flex flex-col items-center justify-center bg-paper text-center text-navy shadow-xl">
        <div className="absolute inset-2 border border-navy/40" />
        <div className="absolute inset-3 border border-navy/20" />
        {lines}
      </div>
    );
  }

  if (tier === 2) {
    // Ornamented card with a vermilion arch panel
    return (
      <div className="absolute inset-[10%] flex flex-col items-center justify-center overflow-hidden bg-navy text-center text-peach shadow-2xl">
        <div className="absolute inset-3 rounded-t-full border border-peach/50" />
        <div className="absolute inset-5 rounded-t-full border border-peach/25" />
        {["left-2 top-2", "right-2 top-2 rotate-90", "bottom-2 right-2 rotate-180", "bottom-2 left-2 -rotate-90"].map(
          (pos) => (
            <svg key={pos} viewBox="0 0 20 20" className={`absolute h-5 w-5 text-vermilion ${pos}`} aria-hidden="true">
              <path d="M1 19 V1 H19 M1 8 Q8 8 8 1" fill="none" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          ),
        )}
        <span className="relative mb-1 text-lg text-vermilion">✻</span>
        <div className="relative flex flex-col items-center">{lines}</div>
      </div>
    );
  }

  // Card tucked into an envelope with a wax seal
  return (
    <div className="absolute inset-x-[8%] bottom-[6%] top-[4%]">
      <div className="absolute inset-x-[8%] top-0 flex h-[70%] flex-col items-center justify-start bg-paper pt-6 text-center text-navy shadow-xl">
        <div className="absolute inset-2 border border-vermilion/40" />
        <span className="text-[8px] uppercase tracking-[0.3em] opacity-60">The wedding of</span>
        <span className="mt-2 font-display text-2xl italic leading-tight">Kavya</span>
        <span className="font-display text-sm text-vermilion">&amp;</span>
        <span className="font-display text-xl italic leading-tight sm:text-2xl">Rohan</span>
      </div>
      <div className="absolute inset-x-0 bottom-0 h-[52%] bg-vermilion shadow-2xl">
        <svg viewBox="0 0 100 50" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
          <path d="M0 0 L50 30 L100 0" fill="none" stroke="#c43f12" strokeWidth="0.8" />
        </svg>
        <span className="absolute left-1/2 top-[60%] flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-navy font-display text-lg italic text-peach shadow-md ring-2 ring-navy/40">
          M
        </span>
      </div>
    </div>
  );
}

export function PriceTiers({ tiles }: { tiles: BrowseTile[] }) {
  return (
    <div className="grid grid-cols-2 gap-x-5 gap-y-12 lg:grid-cols-4 lg:gap-x-8">
      {PRICE_RANGES.map((range, idx) => {
        const tile = tiles.find((t) => t.slug === range.slug);
        const count = tile?.count ?? 0;
        return (
          <Link key={range.slug} href={`/cards?price=${range.slug}`} className="group block">
            {/* Card display */}
            <div className="relative aspect-[3/4] overflow-hidden bg-navy-soft/60 ring-1 ring-paper/10 transition-colors duration-500 group-hover:bg-navy-soft">
              <div
                className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-midnight/40 to-transparent"
                aria-hidden="true"
              />
              <div className="absolute inset-0 transition-transform duration-700 group-hover:-translate-y-1.5 group-hover:scale-[1.02]">
                <SampleInvite tier={idx} />
              </div>
              <span className="absolute left-3 top-3 font-display text-sm italic text-peach/70">
                {String(idx + 1).padStart(2, "0")}
              </span>
            </div>

            {/* Details */}
            <div className="mt-5 border-t border-paper/15 pt-4">
              <p className="text-[11px] font-medium uppercase tracking-[0.25em] text-peach">{TIERS[idx]}</p>
              <p className="mt-2 font-display text-3xl leading-none text-paper transition-colors group-hover:text-peach md:text-4xl">
                {range.label}
              </p>
              <div className="mt-3 flex items-center justify-between gap-3 text-sm text-paper/55">
                <span>
                  per card · {count === 0 ? "designs coming soon" : `${count} ${count === 1 ? "design" : "designs"}`}
                </span>
                <ArrowRight
                  size={18}
                  className="shrink-0 text-paper/40 transition-all group-hover:translate-x-1 group-hover:text-peach"
                />
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
