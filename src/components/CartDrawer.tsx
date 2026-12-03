"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus, X } from "lucide-react";
import { useCartStore } from "@/lib/cart-store";
import { buildWhatsappInquiryUrl } from "@/lib/whatsapp";

export function CartDrawer() {
  const { items, isOpen, closeCart, setQuantity, removeItem } = useCartStore();
  const total = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
            className="fixed inset-0 z-50 bg-midnight/50 backdrop-blur-sm"
          />
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 28, stiffness: 260 }}
            className="fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col bg-paper shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-navy/10 px-6 py-5">
              <h2 className="font-display text-2xl text-navy">Your shortlist</h2>
              <button
                onClick={closeCart}
                aria-label="Close cart"
                className="rounded-full p-1.5 text-navy hover:bg-paper-dim"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-4">
              {items.length === 0 ? (
                <p className="mt-10 text-center text-sm text-navy/60">
                  Your cart is empty. Browse our collections to find the
                  perfect invitation.
                </p>
              ) : (
                <ul className="flex flex-col gap-5">
                  {items.map((item) => (
                    <li key={item.cardId} className="flex gap-4">
                      <div className="relative h-20 w-16 overflow-hidden rounded-md bg-paper-dim">
                        {item.image && (
                          <Image
                            src={item.image}
                            alt={item.title}
                            fill
                            className="object-cover"
                          />
                        )}
                      </div>
                      <div className="flex flex-1 flex-col justify-between">
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-medium text-navy">{item.title}</p>
                          <button
                            onClick={() => removeItem(item.cardId)}
                            className="text-xs text-navy/50 hover:text-vermilion"
                          >
                            Remove
                          </button>
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2 rounded-full border border-navy/15 px-2 py-0.5">
                            <button
                              onClick={() =>
                                setQuantity(item.cardId, item.quantity - 1)
                              }
                              className="text-navy/70 hover:text-vermilion"
                              aria-label="Decrease quantity"
                            >
                              <Minus size={14} />
                            </button>
                            <span className="w-4 text-center text-sm">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() =>
                                setQuantity(item.cardId, item.quantity + 1)
                              }
                              className="text-navy/70 hover:text-vermilion"
                              aria-label="Increase quantity"
                            >
                              <Plus size={14} />
                            </button>
                          </div>
                          <span className="text-sm font-semibold text-navy">
                            ₹{item.price * item.quantity}
                          </span>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {items.length > 0 && (
              <div className="border-t border-navy/10 px-6 py-5">
                <div className="mb-4 flex items-center justify-between text-navy">
                  <span className="font-medium">Estimated Total</span>
                  <span className="font-display text-xl">₹{total}</span>
                </div>
                <a
                  href={buildWhatsappInquiryUrl(items)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-2 bg-[#25D366] px-6 py-4 text-sm font-medium uppercase tracking-[0.2em] text-white shadow-md transition-transform hover:scale-[1.02]"
                >
                  Send Enquiry on WhatsApp
                </a>
                <p className="mt-3 text-center text-xs text-navy/50">
                  We don&apos;t charge online — our team will confirm pricing,
                  customisation and delivery over WhatsApp.
                </p>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
