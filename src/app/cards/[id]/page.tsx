import { notFound } from "next/navigation";
import { getCardById } from "@/lib/data";
import { CardDetail } from "@/components/CardDetail";

export default async function CardPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const card = await getCardById(id);

  if (!card) notFound();

  return <CardDetail card={card} />;
}
