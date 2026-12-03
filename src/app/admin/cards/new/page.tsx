import { createCard } from "@/app/admin/actions";
import { CardForm } from "@/components/admin/CardForm";

export default function NewCardPage() {
  return (
    <div>
      <h2 className="mb-6 font-display text-xl text-navy">Upload a new card</h2>
      <CardForm action={createCard} />
    </div>
  );
}
