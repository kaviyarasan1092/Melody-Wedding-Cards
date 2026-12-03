"use client";

import { useOptimistic, useTransition } from "react";
import { Star } from "lucide-react";

export function FeaturedToggle({
  cardId,
  isFeatured,
  action,
}: {
  cardId: string;
  isFeatured: boolean;
  action: (id: string, isFeatured: boolean) => Promise<void>;
}) {
  const [optimisticFeatured, setOptimisticFeatured] = useOptimistic(isFeatured);
  const [, startTransition] = useTransition();

  return (
    <button
      type="button"
      onClick={() => {
        startTransition(async () => {
          setOptimisticFeatured(!optimisticFeatured);
          await action(cardId, !optimisticFeatured);
        });
      }}
      className={`flex items-center gap-1 rounded-full px-2 py-1 text-xs font-medium transition-colors ${
        optimisticFeatured
          ? "bg-peach/20 text-midnight"
          : "text-navy/50 hover:bg-paper-dim"
      }`}
    >
      <Star size={14} fill={optimisticFeatured ? "currentColor" : "none"} />
      {optimisticFeatured ? "Featured" : "Feature"}
    </button>
  );
}
