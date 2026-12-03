import Link from "next/link";
import { FileArchive, Pencil, Plus } from "lucide-react";
import { getAllCards } from "@/lib/data";
import { functionBySlug, religionBySlug } from "@/lib/taxonomy";
import { deleteCard, toggleFeatured } from "@/app/admin/actions";
import { DeleteButton } from "@/components/admin/DeleteButton";
import { FeaturedToggle } from "@/components/admin/FeaturedToggle";

const SAVED_MESSAGES: Record<string, string> = {
  created: "Card uploaded.",
  updated: "Changes saved.",
};

export default async function AdminCardsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  const { saved } = await searchParams;
  const cards = await getAllCards();
  const message = saved ? SAVED_MESSAGES[saved] : undefined;

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <h2 className="font-display text-xl text-navy">
          All cards <span className="text-navy/40">({cards.length})</span>
        </h2>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/admin/cards/bulk"
            className="flex items-center gap-2 rounded-full border border-navy/20 px-5 py-2.5 text-sm font-semibold uppercase tracking-wider text-navy hover:border-vermilion hover:text-vermilion"
          >
            <FileArchive size={16} />
            Bulk upload (ZIP)
          </Link>
          <Link
            href="/admin/cards/new"
            className="flex items-center gap-2 rounded-full bg-navy px-5 py-2.5 text-sm font-semibold uppercase tracking-wider text-paper hover:bg-vermilion"
          >
            <Plus size={16} />
            Upload card
          </Link>
        </div>
      </div>

      {message && (
        <p role="status" className="mb-6 rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {message}
        </p>
      )}

      {cards.length === 0 ? (
        <p className="text-sm text-navy/60">No cards uploaded yet.</p>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {cards.map((card) => (
            <div
              key={card.id}
              className="flex flex-col overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-navy/10"
            >
              <Link href={`/admin/cards/${card.id}/edit`} className="relative block aspect-[3/4] bg-paper-dim">
                {card.images[0] && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={card.images[0]} alt={card.title} className="h-full w-full object-contain" />
                )}
                {card.images.length > 1 && (
                  <span className="absolute bottom-2 right-2 rounded bg-navy/80 px-1.5 py-0.5 text-[10px] text-paper">
                    {card.images.length} images
                  </span>
                )}
              </Link>
              <div className="flex flex-1 flex-col p-3">
                <p className="truncate font-medium text-navy">{card.title}</p>
                <p className="text-xs text-navy/50">
                  {[functionBySlug(card.occasion)?.label, religionBySlug(card.religion)?.label]
                    .filter(Boolean)
                    .join(" · ")}{" "}
                  · ₹{card.price}
                </p>
                <div className="mt-auto flex items-center justify-between gap-1 pt-3">
                  <FeaturedToggle cardId={card.id} isFeatured={card.is_featured} action={toggleFeatured} />
                  <div className="flex items-center">
                    <Link
                      href={`/admin/cards/${card.id}/edit`}
                      className="flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium text-navy hover:bg-paper-dim"
                    >
                      <Pencil size={14} />
                      Edit
                    </Link>
                    <DeleteButton
                      action={deleteCard}
                      id={card.id}
                      confirmMessage={`Delete "${card.title}" permanently?`}
                    />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
