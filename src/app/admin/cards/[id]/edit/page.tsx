import { notFound } from "next/navigation";
import { getCardById } from "@/lib/data";
import { updateCard } from "@/app/admin/actions";
import { CardForm } from "@/components/admin/CardForm";

export default async function EditCardPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const card = await getCardById(id);
  if (!card) notFound();

  return (
    <div>
      <h2 className="mb-6 font-display text-xl text-navy">Edit “{card.title}”</h2>
      <CardForm key={card.id} card={card} action={updateCard} />
    </div>
  );
}
