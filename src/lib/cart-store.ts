import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartItem } from "@/lib/types";

type CartState = {
  items: CartItem[];
  isOpen: boolean;
  addItem: (item: Omit<CartItem, "quantity">) => void;
  removeItem: (cardId: string) => void;
  setQuantity: (cardId: string, quantity: number) => void;
  clear: () => void;
  openCart: () => void;
  closeCart: () => void;
};

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      isOpen: false,
      addItem: (item) => {
        const existing = get().items.find((i) => i.cardId === item.cardId);
        if (existing) {
          set({
            items: get().items.map((i) =>
              i.cardId === item.cardId
                ? { ...i, quantity: i.quantity + 1 }
                : i,
            ),
          });
        } else {
          set({ items: [...get().items, { ...item, quantity: 1 }] });
        }
        set({ isOpen: true });
      },
      removeItem: (cardId) =>
        set({ items: get().items.filter((i) => i.cardId !== cardId) }),
      setQuantity: (cardId, quantity) =>
        set({
          items:
            quantity <= 0
              ? get().items.filter((i) => i.cardId !== cardId)
              : get().items.map((i) =>
                  i.cardId === cardId ? { ...i, quantity } : i,
                ),
        }),
      clear: () => set({ items: [] }),
      openCart: () => set({ isOpen: true }),
      closeCart: () => set({ isOpen: false }),
    }),
    { name: "melody-cards-cart" },
  ),
);
