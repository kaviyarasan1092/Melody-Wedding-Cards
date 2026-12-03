/**
 * The fixed ways shoppers browse invitations: by religion, by function
 * (occasion) and by price. Cards store a religion slug and a function slug;
 * price brackets are derived from the card's price.
 */

export type TaxonomyItem = {
  slug: string;
  label: string;
  blurb: string;
};

export const RELIGIONS: TaxonomyItem[] = [
  { slug: "hindu", label: "Hindu", blurb: "Traditional motifs, deities and auspicious colours" },
  { slug: "muslim", label: "Muslim", blurb: "Nikah, walima and celebration cards with Islamic artistry" },
  { slug: "christian", label: "Christian", blurb: "Church weddings, baptisms and blessings" },
];

export const FUNCTIONS: TaxonomyItem[] = [
  { slug: "engagement", label: "Engagement", blurb: "Announce the promise" },
  { slug: "marriage", label: "Marriage", blurb: "Wedding invitations for the big day" },
  { slug: "birthday", label: "Birthday", blurb: "First birthdays to milestone years" },
  { slug: "ear-piercing", label: "Ear Piercing", blurb: "Karnavedha and ear-piercing ceremonies" },
  { slug: "puberty", label: "Puberty", blurb: "Coming-of-age and Manjal Neerattu Vizha" },
  { slug: "house-warming", label: "House Warming", blurb: "Griha Pravesam and new-home blessings" },
  { slug: "baby-shower", label: "Baby Shower", blurb: "Seemantham and Valaikappu" },
  { slug: "friends", label: "Friends' Card", blurb: "Cards for friends and colleagues" },
  { slug: "other", label: "Other Functions", blurb: "Every other celebration" },
];

export type PriceRange = TaxonomyItem & { min: number; max: number | null };

export const PRICE_RANGES: PriceRange[] = [
  { slug: "under-25", label: "Under ₹25", blurb: "Per card", min: 0, max: 25 },
  { slug: "25-50", label: "₹25 – ₹50", blurb: "Per card", min: 25, max: 50 },
  { slug: "50-100", label: "₹50 – ₹100", blurb: "Per card", min: 50, max: 100 },
  { slug: "100-plus", label: "₹100 & above", blurb: "Per card", min: 100, max: null },
];

export const religionBySlug = (slug?: string | null) =>
  RELIGIONS.find((r) => r.slug === slug);
export const functionBySlug = (slug?: string | null) =>
  FUNCTIONS.find((f) => f.slug === slug);
export const priceRangeBySlug = (slug?: string | null) =>
  PRICE_RANGES.find((p) => p.slug === slug);

export function priceRangeFor(price: number): PriceRange {
  return (
    PRICE_RANGES.find((p) => price >= p.min && (p.max === null || price < p.max)) ??
    PRICE_RANGES[PRICE_RANGES.length - 1]
  );
}

export type CardFilters = {
  religion?: string;
  function?: string;
  price?: string;
};
