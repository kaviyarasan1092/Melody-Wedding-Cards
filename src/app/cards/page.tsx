import Link from "next/link";
import { X } from "lucide-react";
import { getCards } from "@/lib/data";
import {
  FUNCTIONS,
  PRICE_RANGES,
  RELIGIONS,
  functionBySlug,
  priceRangeBySlug,
  religionBySlug,
  type CardFilters,
  type TaxonomyItem,
} from "@/lib/taxonomy";
import { CardTile } from "@/components/CardTile";
import { OccasionScene } from "@/components/scenes/OccasionScene";

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

function readFilters(params: Awaited<SearchParams>): CardFilters {
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  return {
    religion: religionBySlug(one(params.religion))?.slug,
    function: functionBySlug(one(params.function))?.slug,
    price: priceRangeBySlug(one(params.price))?.slug,
  };
}

function hrefWith(filters: CardFilters, key: keyof CardFilters, value?: string) {
  const next = { ...filters, [key]: value };
  const qs = new URLSearchParams(
    Object.entries(next).filter((e): e is [string, string] => Boolean(e[1])),
  ).toString();
  return qs ? `/cards?${qs}` : "/cards";
}

function describe(filters: CardFilters) {
  const religion = religionBySlug(filters.religion)?.label;
  const fn = functionBySlug(filters.function)?.label;
  const price = priceRangeBySlug(filters.price)?.label;
  const subject = [religion, fn].filter(Boolean).join(" ");
  const base = subject ? `${subject} invitations` : "All invitations";
  return price ? `${base}, ${price.toLowerCase()}` : base;
}

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }) {
  return { title: `${describe(readFilters(await searchParams))} | Melody Cards` };
}

function FilterRow({
  label,
  items,
  active,
  filters,
  filterKey,
}: {
  label: string;
  items: TaxonomyItem[];
  active?: string;
  filters: CardFilters;
  filterKey: keyof CardFilters;
}) {
  return (
    <div className="grid gap-2 border-b border-navy/10 py-3 md:grid-cols-[110px_1fr] md:items-center">
      <span className="text-[11px] font-medium uppercase tracking-[0.25em] text-navy/50">
        {label}
      </span>
      <div className="flex flex-wrap gap-2">
        <Link
          href={hrefWith(filters, filterKey, undefined)}
          scroll={false}
          className={`border px-3.5 py-1.5 text-sm transition-colors ${
            !active
              ? "border-navy bg-navy text-paper"
              : "border-navy/15 text-navy/70 hover:border-navy hover:text-navy"
          }`}
        >
          All
        </Link>
        {items.map((item) => {
          const on = active === item.slug;
          return (
            <Link
              key={item.slug}
              href={hrefWith(filters, filterKey, on ? undefined : item.slug)}
              scroll={false}
              className={`border px-3.5 py-1.5 text-sm transition-colors ${
                on
                  ? "border-vermilion bg-vermilion text-paper"
                  : "border-navy/15 text-navy/70 hover:border-navy hover:text-navy"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export default async function CardsPage({ searchParams }: { searchParams: SearchParams }) {
  const filters = readFilters(await searchParams);
  const cards = await getCards(filters);
  const activeCount = Object.values(filters).filter(Boolean).length;

  return (
    <section className="mx-auto max-w-7xl px-5 pb-8 pt-6 md:px-8 md:pt-8">
      <div className="grid items-center gap-6 md:grid-cols-[1fr_220px] md:gap-10 lg:grid-cols-[1fr_250px]">
        <div>
          <p className="flex items-center gap-3 text-xs font-medium uppercase tracking-[0.28em] text-vermilion">
            <Link href="/categories" className="font-display text-sm normal-case italic tracking-normal hover:underline">
              Collections
            </Link>
            <span className="h-px w-10 bg-vermilion/40" />
            {cards.length} {cards.length === 1 ? "design" : "designs"}
          </p>
          <h1 className="mt-4 max-w-4xl font-display text-5xl leading-[1.02] text-navy md:text-6xl">
            {describe({ ...filters, price: undefined })}
          </h1>
          {filters.price && (
            <p className="mt-4 font-display text-2xl italic text-vermilion">
              {priceRangeBySlug(filters.price)?.label} per card
            </p>
          )}
        </div>
        <div className="mx-auto w-full max-w-[220px] md:max-w-none">
          <OccasionScene religion={filters.religion} fn={filters.function} />
        </div>
      </div>

      <div className="mt-6 border-t border-navy/15">
        <FilterRow label="Religion" items={RELIGIONS} active={filters.religion} filters={filters} filterKey="religion" />
        <FilterRow label="Function" items={FUNCTIONS} active={filters.function} filters={filters} filterKey="function" />
        <FilterRow label="Price" items={PRICE_RANGES} active={filters.price} filters={filters} filterKey="price" />
        {activeCount > 0 && (
          <div className="py-4">
            <Link
              href="/cards"
              className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-[0.2em] text-vermilion hover:underline"
            >
              <X size={14} /> Clear all filters
            </Link>
          </div>
        )}
      </div>

      {cards.length === 0 ? (
        <div className="invite-frame relative mx-auto mt-8 max-w-xl bg-paper-dim px-8 py-10 text-center text-navy">
          <p className="font-display text-3xl italic">Designs arriving soon</p>
          <p className="mt-3 text-navy/60">
            We&apos;re still adding designs here. Try another filter, or message us on WhatsApp —
            we&apos;ll compose one for you.
          </p>
          {activeCount > 0 && (
            <Link
              href="/cards"
              className="mt-8 inline-block bg-navy px-6 py-3 text-xs font-medium uppercase tracking-[0.2em] text-paper hover:bg-vermilion"
            >
              See all designs
            </Link>
          )}
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-4 md:gap-x-8">
          {cards.map((card) => (
            <CardTile key={card.id} card={card} />
          ))}
        </div>
      )}
    </section>
  );
}
