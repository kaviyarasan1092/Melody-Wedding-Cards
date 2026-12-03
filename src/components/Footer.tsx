import Link from "next/link";
import { CONTACT, CONTACT_MAPS_URL } from "@/lib/contact";

const EXPLORE = [
  { href: "/categories", label: "All collections" },
  { href: "/cards?function=marriage", label: "Marriage invitations" },
  { href: "/cards?function=engagement", label: "Engagement cards" },
  { href: "/cards?function=birthday", label: "Birthday cards" },
  { href: "/categories#religion", label: "Hindu · Muslim · Christian" },
  { href: "/categories#price", label: "Shop by price" },
];

export function Footer() {
  return (
    <footer id="contact" className="relative mt-24 overflow-hidden bg-midnight text-paper">
      <div className="mx-auto max-w-7xl px-5 pt-20 md:px-8">
        <div className="grid gap-14 border-b border-paper/10 pb-16 lg:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <p className="font-display text-4xl leading-tight md:text-5xl">
              Let&apos;s compose
              <br />
              your <em className="text-vermilion">invitation</em>.
            </p>
            <p className="mt-6 max-w-sm leading-relaxed text-paper/55">
              Every invitation has a rhythm of its own. We design and print
              wedding, engagement and celebration cards that set the tone
              before the first guest arrives.
            </p>
          </div>

          <div>
            <h4 className="mb-6 text-xs font-medium uppercase tracking-[0.28em] text-peach">
              Explore
            </h4>
            <ul className="flex flex-col gap-3 text-paper/70">
              {EXPLORE.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="transition-colors hover:text-vermilion">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="mb-6 text-xs font-medium uppercase tracking-[0.28em] text-peach">
              Get in touch
            </h4>
            <ul className="flex flex-col gap-3 text-paper/70">
              <li>
                <a href={`tel:${CONTACT.phoneTel}`} className="transition-colors hover:text-vermilion">
                  {CONTACT.phoneDisplay}
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${CONTACT.email}`}
                  className="break-all transition-colors hover:text-vermilion"
                >
                  {CONTACT.email}
                </a>
              </li>
              <li>
                <a
                  href={CONTACT_MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="not-italic leading-relaxed transition-colors hover:text-vermilion"
                >
                  <address className="not-italic">
                    {CONTACT.addressLines.map((line) => (
                      <span key={line} className="block">
                        {line}
                      </span>
                    ))}
                  </address>
                </a>
              </li>
              <li className="pt-2 text-paper/50">WhatsApp us anytime for a quote · Pan-India shipping</li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col items-start justify-between gap-4 py-8 text-xs uppercase tracking-[0.2em] text-paper/40 md:flex-row md:items-center">
          <span>© {new Date().getFullYear()} Melody Cards</span>
          <span className="font-display text-sm normal-case italic tracking-normal text-paper/50">
            Crafting with a symphony of love ♪
          </span>
        </div>
      </div>

      {/* Oversized wordmark */}
      <p
        className="pointer-events-none select-none whitespace-nowrap px-5 text-center font-display text-[22vw] italic leading-[0.8] text-paper/[0.04] md:px-8"
        aria-hidden="true"
      >
        Melody
      </p>
    </footer>
  );
}
