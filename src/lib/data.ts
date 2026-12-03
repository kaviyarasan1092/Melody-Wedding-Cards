import { ObjectId, type WithId, type Document, type Filter } from "mongodb";
import { getDb } from "@/lib/mongodb";
import type { BrowseSummary, BrowseTile, Card } from "@/lib/types";
import {
  FUNCTIONS,
  PRICE_RANGES,
  RELIGIONS,
  priceRangeBySlug,
  type CardFilters,
} from "@/lib/taxonomy";

/**
 * Images are served by /api/cards/[id]/images/[index] rather than embedded in
 * pages (SVG artwork can be several MB). The version query string changes when
 * a card is edited, so browsers can cache each URL forever.
 */
export function cardImageUrl(id: string, index: number, version: Date | string | undefined) {
  const v = version ? new Date(version).getTime() : 0;
  return `/api/cards/${id}/images/${index}?v=${v}`;
}

// Everything except the image data itself, plus how many images there are.
const CARD_FIELDS = {
  title: 1,
  description: 1,
  price: 1,
  religion: 1,
  occasion: 1,
  is_featured: 1,
  created_at: 1,
  updated_at: 1,
  image_count: { $size: { $ifNull: ["$images", []] } },
};

function toCard(doc: WithId<Document>): Card {
  const id = doc._id.toString();
  const version = doc.updated_at ?? doc.created_at;
  return {
    id,
    title: doc.title,
    description: doc.description ?? null,
    price: doc.price,
    images: Array.from({ length: doc.image_count ?? 0 }, (_, i) => cardImageUrl(id, i, version)),
    religion: doc.religion ?? null,
    occasion: doc.occasion ?? null,
    is_featured: Boolean(doc.is_featured),
    created_at: doc.created_at?.toISOString?.() ?? doc.created_at,
  };
}

function buildQuery(filters: CardFilters): Filter<Document> {
  const query: Filter<Document> = {};
  if (filters.religion) query.religion = filters.religion;
  if (filters.function) query.occasion = filters.function;
  const range = priceRangeBySlug(filters.price);
  if (range) {
    query.price = range.max === null ? { $gte: range.min } : { $gte: range.min, $lt: range.max };
  }
  return query;
}

export async function getFeaturedCards(limit = 8): Promise<Card[]> {
  try {
    const db = await getDb();
    const docs = await db
      .collection("cards")
      .find({ is_featured: true }, { projection: CARD_FIELDS })
      .sort({ created_at: -1 })
      .limit(limit)
      .toArray();
    return docs.map(toCard);
  } catch (err) {
    console.error("getFeaturedCards:", err);
    return [];
  }
}

export async function getCards(filters: CardFilters = {}): Promise<Card[]> {
  try {
    const db = await getDb();
    const docs = await db
      .collection("cards")
      .find(buildQuery(filters), { projection: CARD_FIELDS })
      .sort({ created_at: -1 })
      .toArray();
    return docs.map(toCard);
  } catch (err) {
    console.error("getCards:", err);
    return [];
  }
}

export async function getAllCards(): Promise<Card[]> {
  return getCards();
}

export async function getCardById(id: string): Promise<Card | null> {
  try {
    if (!ObjectId.isValid(id)) return null;
    const db = await getDb();
    const doc = await db
      .collection("cards")
      .findOne({ _id: new ObjectId(id) }, { projection: CARD_FIELDS });
    return doc ? toCard(doc) : null;
  } catch (err) {
    console.error("getCardById:", err);
    return null;
  }
}

type GroupRow = { _id: string | null; count: number };

/**
 * Card counts for every religion, function and price-range tile on the
 * browse page. Tiles always show designed artwork, never uploaded cards.
 */
export async function getBrowseSummary(): Promise<BrowseSummary> {
  const empty = (slugs: { slug: string }[]): BrowseTile[] =>
    slugs.map((s) => ({ slug: s.slug, count: 0 }));

  try {
    const db = await getDb();
    const count = { count: { $sum: 1 } };
    const priceBranches = PRICE_RANGES.map((r) => ({
      case:
        r.max === null
          ? { $gte: ["$price", r.min] }
          : { $and: [{ $gte: ["$price", r.min] }, { $lt: ["$price", r.max] }] },
      then: r.slug,
    }));

    const [facets] = await db
      .collection("cards")
      .aggregate<{ religion: GroupRow[]; function: GroupRow[]; price: GroupRow[] }>([
        // Only the fields being counted; never load image data here.
        { $project: { religion: 1, occasion: 1, price: 1 } },
        {
          $facet: {
            religion: [{ $group: { _id: "$religion", ...count } }],
            function: [{ $group: { _id: "$occasion", ...count } }],
            price: [
              { $group: { _id: { $switch: { branches: priceBranches, default: null } }, ...count } },
            ],
          },
        },
      ])
      .toArray();

    const merge = (items: { slug: string }[], rows: GroupRow[] = []): BrowseTile[] => {
      const bySlug = new Map(rows.map((r) => [r._id, r]));
      return items.map((i) => ({
        slug: i.slug,
        count: bySlug.get(i.slug)?.count ?? 0,
      }));
    };

    return {
      religion: merge(RELIGIONS, facets?.religion),
      function: merge(FUNCTIONS, facets?.function),
      price: merge(PRICE_RANGES, facets?.price),
    };
  } catch (err) {
    console.error("getBrowseSummary:", err);
    return { religion: empty(RELIGIONS), function: empty(FUNCTIONS), price: empty(PRICE_RANGES) };
  }
}
