import type { ReactNode } from "react";

/**
 * Programme-style section heading: "No. 02 — Collections" over a large
 * serif title. Used across the storefront so every section reads like a
 * movement in a concert programme.
 */
export function SectionHeading({
  number,
  eyebrow,
  title,
  intro,
  tone = "light",
  align = "left",
  action,
}: {
  number: string;
  eyebrow: string;
  title: ReactNode;
  intro?: ReactNode;
  tone?: "light" | "dark";
  align?: "left" | "center";
  action?: ReactNode;
}) {
  const dark = tone === "dark";
  const centered = align === "center";

  return (
    <div
      className={`mb-12 flex flex-col gap-6 md:mb-16 ${
        centered ? "items-center text-center" : "md:flex-row md:items-end md:justify-between"
      }`}
    >
      <div className={centered ? "max-w-2xl" : "max-w-2xl"}>
        <p
          className={`flex items-center gap-3 text-xs font-medium uppercase tracking-[0.28em] ${
            centered ? "justify-center" : ""
          } ${dark ? "text-peach" : "text-vermilion"}`}
        >
          <span className="font-display text-sm normal-case italic tracking-normal">
            No. {number}
          </span>
          <span className={`h-px w-10 ${dark ? "bg-peach/50" : "bg-vermilion/40"}`} />
          {eyebrow}
        </p>
        <h2
          className={`mt-4 font-display text-4xl leading-[1.05] md:text-5xl lg:text-[3.5rem] ${
            dark ? "text-paper" : "text-navy"
          }`}
        >
          {title}
        </h2>
        {intro && (
          <p
            className={`mt-5 text-base leading-relaxed md:text-lg ${
              dark ? "text-paper/65" : "text-navy/60"
            }`}
          >
            {intro}
          </p>
        )}
      </div>
      {action}
    </div>
  );
}
