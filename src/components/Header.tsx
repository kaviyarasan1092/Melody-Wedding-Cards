"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, ShoppingBag, X } from "lucide-react";
import { useCartStore } from "@/lib/cart-store";
import { useAuthUser } from "@/lib/use-auth-user";
import { isAdminEmailClient } from "@/lib/admin";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/categories", label: "Collections" },
  { href: "/#about", label: "Our Story" },
  { href: "/#contact", label: "Contact" },
];

const ANNOUNCEMENTS = [
  "Designed in-house",
  "Personalised wording & colours",
  "Pan-India delivery",
  "Quotes on WhatsApp within the hour",
];

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const items = useCartStore((s) => s.items);
  const openCart = useCartStore((s) => s.openCart);
  const { user } = useAuthUser();
  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const isAdmin = isAdminEmailClient(user?.email);

  // Signed-in users must finish their details before using the site.
  const needsDetails = Boolean(user && (!user.name || !user.phone));
  useEffect(() => {
    if (needsDetails && pathname !== "/login") {
      router.replace(`/login?step=details&next=${encodeURIComponent(pathname)}`);
    }
  }, [needsDetails, pathname, router]);

  useEffect(() => {
    // The collapse below only uses transforms, so it never changes the page's
    // height or scroll position (changing heights made it flicker on short
    // pages). The small gap between the two points just avoids jitter.
    const COLLAPSE_AT = 40;
    const EXPAND_AT = 8;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled((prev) => (prev ? y > EXPAND_AT : y > COLLAPSE_AT));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    if (href.includes("#")) return false;
    // Filtered listings and card pages belong to Collections.
    if (href === "/categories") return pathname.startsWith("/categories") || pathname.startsWith("/cards");
    return pathname.startsWith(href);
  };

  return (
    <header
      className={`sticky top-0 z-40 transition-transform duration-300 ease-out ${
        scrolled ? "-translate-y-8" : "translate-y-0"
      }`}
    >
      {/* Announcement strip: slides out of view with the header (h-8 = 32px), never resized */}
      <div className="h-8 overflow-hidden bg-navy text-paper" aria-hidden={scrolled}>
        <div className="mx-auto flex h-8 max-w-7xl items-center justify-center gap-6 px-5 text-[11px] font-medium uppercase tracking-[0.22em] md:px-8">
          {ANNOUNCEMENTS.map((a, i) => (
            <span
              key={a}
              className={`items-center gap-6 whitespace-nowrap ${
                i === 0 ? "flex" : i === 1 ? "hidden md:flex" : "hidden lg:flex"
              }`}
            >
              {i > 0 && <span className="text-vermilion">♪</span>}
              {a}
            </span>
          ))}
        </div>
      </div>

      <div
        className={`border-b bg-paper/95 backdrop-blur-sm transition-shadow duration-300 ${
          scrolled
            ? "border-navy/10 shadow-[0_10px_30px_-20px_rgba(20,43,63,0.45)]"
            : "border-transparent"
        }`}
      >
        <div className="mx-auto grid max-w-7xl grid-cols-[auto_1fr_auto] items-center gap-6 px-5 md:px-8">
          <Link
            href="/"
            className="flex items-center py-2"
            aria-label="Melody Cards home"
          >
            <Image
              src="/melody-logo.svg"
              alt="Melody Cards"
              width={264}
              height={140}
              priority
              unoptimized
              className={`h-16 w-auto origin-left transition-transform duration-300 md:h-20 ${
                scrolled ? "scale-[0.85] md:scale-[0.8]" : "scale-100"
              }`}
            />
          </Link>

          <nav className="hidden items-center justify-center gap-10 md:flex">
            {NAV_LINKS.map((link) => {
              const active = isActive(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`group relative py-2 text-[13px] font-medium uppercase tracking-[0.18em] transition-colors ${
                    active ? "text-navy" : "text-navy/60 hover:text-navy"
                  }`}
                >
                  {link.label}
                  <span
                    className={`absolute -bottom-0.5 left-1/2 h-[2px] -translate-x-1/2 bg-vermilion transition-all duration-300 ${
                      active ? "w-full" : "w-0 group-hover:w-full"
                    }`}
                  />
                </Link>
              );
            })}
          </nav>

          <div className="col-start-3 flex items-center gap-2 md:gap-3">
            {isAdmin && (
              <Link
                href="/admin"
                className="hidden border border-navy/20 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-navy transition-colors hover:border-vermilion hover:text-vermilion md:inline-block"
              >
                Admin
              </Link>
            )}

            {user ? (
              <span className="hidden max-w-40 truncate text-xs text-navy/50 lg:inline">
                {user.name ?? user.email}
              </span>
            ) : (
              <Link
                href="/login"
                className="hidden px-2 text-[13px] font-medium uppercase tracking-[0.18em] text-navy/60 transition-colors hover:text-navy md:inline-block"
              >
                Sign in
              </Link>
            )}

            <button
              onClick={openCart}
              aria-label="Open cart"
              className="relative flex h-11 w-11 items-center justify-center rounded-full border border-navy/15 text-navy transition-colors hover:border-navy hover:bg-navy hover:text-paper"
            >
              <ShoppingBag size={19} strokeWidth={1.75} />
              {itemCount > 0 && (
                <motion.span
                  key={itemCount}
                  initial={{ scale: 0.6 }}
                  animate={{ scale: 1 }}
                  className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-vermilion px-1 text-[10px] font-bold text-paper"
                >
                  {itemCount}
                </motion.span>
              )}
            </button>

            <button
              className="flex h-11 w-11 items-center justify-center rounded-full border border-navy/15 text-navy md:hidden"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden border-t border-navy/10 bg-paper md:hidden"
            >
              <nav className="flex flex-col px-5 py-3">
                {NAV_LINKS.map((link, i) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-baseline gap-4 border-b border-navy/5 py-3.5 font-display text-2xl text-navy"
                  >
                    <span className="font-sans text-xs text-vermilion">
                      0{i + 1}
                    </span>
                    {link.label}
                  </Link>
                ))}
                {isAdmin && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="py-3.5 text-sm font-semibold uppercase tracking-[0.18em] text-vermilion"
                  >
                    Admin Dashboard
                  </Link>
                )}
                {!user && (
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="py-3.5 text-sm font-medium uppercase tracking-[0.18em] text-navy/70"
                  >
                    Sign in
                  </Link>
                )}
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
