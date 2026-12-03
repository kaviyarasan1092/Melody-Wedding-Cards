import type { CartItem } from "@/lib/types";

export function buildWhatsappInquiryUrl(items: CartItem[], note?: string) {
  const number = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "";

  const lines = [
    "Hi Melody Cards! I'd like to enquire about these invitation cards:",
    "",
    ...items.map(
      (item, idx) =>
        `${idx + 1}. ${item.title} x${item.quantity} - ₹${item.price * item.quantity}`,
    ),
    "",
    `Total: ₹${items.reduce((sum, i) => sum + i.price * i.quantity, 0)}`,
  ];

  if (note) {
    lines.push("", `Note: ${note}`);
  }

  const text = encodeURIComponent(lines.join("\n"));
  return `https://wa.me/${number}?text=${text}`;
}

export function buildWhatsappCardInquiryUrl(title: string, price: number) {
  const number = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "";
  const text = encodeURIComponent(
    `Hi Melody Cards! I'm interested in "${title}" (₹${price}). Could you share more details?`,
  );
  return `https://wa.me/${number}?text=${text}`;
}
