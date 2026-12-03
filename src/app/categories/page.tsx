import Link from "next/link";
import { connection } from "next/server";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { getBrowseSummary } from "@/lib/data";
import { FUNCTIONS, RELIGIONS } from "@/lib/taxonomy";
import { PriceTiers } from "@/components/PriceTiers";
import { ReligionArt } from "@/components/scenes/ReligionArt";

export const metadata = {
  title: "Collections | Melody Cards",
  description:
    "Browse Hindu, Muslim and Christian invitation cards for engagements, marriages, birthdays, ear piercing, puberty, house warming, baby showers and more — by function or by budget.",
};

const countLabel = (n: number) =>
  n === 0 ? "Coming soon" : `${n} ${n === 1 ? "design" : "designs"}`;

function GroupHeading({
  id,
  numeral,
  title,
  intro,
  dark = false,
}: {
  id: string;
  numeral: string;
  title: React.ReactNode;
  intro: string;
  dark?: boolean;
}) {
  return (
    <div id={id} className="mb-10 grid scroll-mt-32 gap-4 md:mb-14 md:grid-cols-[auto_1fr] md:items-end md:gap-10">
      <span
        className={`font-display text-7xl italic leading-none md:text-8xl ${
          dark ? "text-vermilion" : "text-vermilion/90"
        }`}
      >
        {numeral}
      </span>
      <div className={`border-t pt-4 ${dark ? "border-paper/15" : "border-navy/15"}`}>
        <h2 className={`font-display text-3xl md:text-4xl ${dark ? "text-paper" : "text-navy"}`}>
          {title}
        </h2>
        <p className={`mt-2 max-w-xl ${dark ? "text-paper/60" : "text-navy/60"}`}>{intro}</p>
      </div>
    </div>
  );
}

export default async function CategoriesPage() {
  // Render per request so counts come from the live DB, not a build-time
  // snapshot (the Railway DB isn't reachable during the build).
  await connection();
  const summary = await getBrowseSummary();
  const tileFor = (group: keyof typeof summary, slug: string) =>
    summary[group].find((t) => t.slug === slug);

  return (
    <>
      {/* Page header */}
      <section className="mx-auto max-w-7xl px-5 pb-16 pt-16 md:px-8 md:pt-24">
        <p className="flex items-center gap-3 text-xs font-medium uppercase tracking-[0.28em] text-vermilion">
          <span className="font-display text-sm normal-case italic tracking-normal">Repertoire</span>
          <span className="h-px w-10 bg-vermilion/40" />
          All collections
        </p>
        <div className="mt-4 grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:items-end">
          <h1 className="font-display text-5xl leading-[1.02] text-navy md:text-6xl lg:text-7xl">
            Browse by <em className="text-vermilion">faith</em>, <em className="text-vermilion">function</em>{" "}
            or <em className="text-vermilion">budget</em>
          </h1>
          <div>
            <p className="text-lg text-navy/60">
              Start wherever feels natural — every design can be reworded and recoloured for your family.
            </p>
            <nav className="mt-6 flex flex-wrap gap-2">
              {[
                ["#religion", "i. Religion"],
                ["#function", "ii. Function"],
                ["#price", "iii. Price"],
              ].map(([href, label]) => (
                <a
                  key={href}
                  href={href}
                  className="border border-navy/20 px-4 py-2 text-xs font-medium uppercase tracking-[0.2em] text-navy transition-colors hover:border-navy hover:bg-navy hover:text-paper"
                >
                  {label}
                </a>
              ))}
              <Link
                href="/cards"
                className="inline-flex items-center gap-2 bg-vermilion px-4 py-2 text-xs font-medium uppercase tracking-[0.2em] text-paper transition-colors hover:bg-navy"
              >
                All designs <ArrowRight size={14} />
              </Link>
            </nav>
          </div>
        </div>
      </section>

      {/* I. Religion */}
      <section className="mx-auto max-w-7xl px-5 pb-24 md:px-8 md:pb-32">
        <GroupHeading
          id="religion"
          numeral="i."
          title={
            <>
              By <em>religion</em>
            </>
          }
          intro="Designs shaped by the traditions, symbols and colours of your faith."
        />
        <div className="grid gap-x-8 gap-y-12 sm:grid-cols-3">
          {RELIGIONS.map((r) => {
            const tile = tileFor("religion", r.slug);
            return (
              <Link key={r.slug} href={`/cards?religion=${r.slug}`} className="group block">
                <div className="relative aspect-[4/5] overflow-hidden rounded-t-full ring-1 ring-navy/10">
                  {/* Always the designed artwork, never an uploaded card. */}
                  <ReligionArt religion={r.slug} label={r.label} />
                  <div className="absolute inset-0 bg-vermilion/0 transition-colors duration-500 group-hover:bg-vermilion/15" />
                </div>
                <div className="mt-5 flex items-start justify-between gap-3 border-t border-navy/15 pt-4">
                  <div>
                    <h3 className="font-display text-3xl text-navy transition-colors group-hover:text-vermilion">
                      {r.label}
                    </h3>
                    <p className="mt-1 text-navy/60">{r.blurb}</p>
                    <p className="mt-3 text-xs font-medium uppercase tracking-[0.2em] text-vermilion">
                      {countLabel(tile?.count ?? 0)}
                    </p>
                  </div>
                  <ArrowUpRight
                    size={22}
                    className="mt-2 shrink-0 text-navy/40 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-vermilion"
                  />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* II. Function */}
      <section className="paper-grain bg-paper-dim py-24 md:py-32">
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <GroupHeading
            id="function"
            numeral="ii."
            title={
              <>
                By <em>function</em>
              </>
            }
            intro="From the first engagement announcement to a new home's first guests."
          />
          <div className="grid gap-px overflow-hidden bg-navy/10 ring-1 ring-navy/10 sm:grid-cols-2 lg:grid-cols-3">
            {FUNCTIONS.map((f, idx) => {
              const tile = tileFor("function", f.slug);
              return (
                <Link
                  key={f.slug}
                  href={`/cards?function=${f.slug}`}
                  className="group flex items-center gap-5 bg-paper p-5 transition-colors hover:bg-white md:p-6"
                >
                  <div className="relative h-24 w-[72px] shrink-0 overflow-hidden rounded-t-full ring-1 ring-navy/10">
                    <div
                      className={`absolute inset-0 flex items-center justify-center font-display text-3xl italic ${
                        ["bg-navy text-peach", "bg-vermilion text-paper", "bg-peach-light text-navy"][idx % 3]
                      }`}
                    >
                      {f.label.charAt(0)}
                    </div>
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="font-display text-sm italic text-vermilion">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <h3 className="font-display text-2xl leading-tight text-navy transition-colors group-hover:text-vermilion">
                      {f.label}
                    </h3>
                    <p className="mt-0.5 truncate text-sm text-navy/55">{f.blurb}</p>
                    <p className="mt-2 text-[11px] font-medium uppercase tracking-[0.2em] text-navy/45">
                      {countLabel(tile?.count ?? 0)}
                    </p>
                  </div>
                  <ArrowRight
                    size={18}
                    className="shrink-0 text-navy/30 transition-all group-hover:translate-x-1 group-hover:text-vermilion"
                  />
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* III. Price */}
      <section className="relative overflow-hidden bg-navy py-24 md:py-32">
        <div className="pointer-events-none absolute -left-24 bottom-0 h-80 w-80 rounded-full border-[40px] border-vermilion/15" />
        <div className="relative mx-auto max-w-7xl px-5 md:px-8">
          <GroupHeading
            id="price"
            numeral="iii."
            dark
            title={
              <>
                By <em className="text-peach">price</em>
              </>
            }
            intro="See what each budget looks like on paper. Prices are per card; bulk orders and printing are quoted on WhatsApp."
          />
          <PriceTiers tiles={summary.price} />
        </div>
      </section>
    </>
  );
}
