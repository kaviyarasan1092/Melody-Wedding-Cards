"use client";

import { MessageCircle } from "lucide-react";

export function WhatsappFloatingButton() {
  const number = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "";
  const text = encodeURIComponent(
    "Hi Melody Cards! I'd like to know more about your invitation card designs.",
  );

  return (
    <a
      href={`https://wa.me/${number}?text=${text}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="fixed bottom-6 right-6 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition-transform hover:scale-110"
    >
      <MessageCircle size={26} fill="white" strokeWidth={0} />
    </a>
  );
}
