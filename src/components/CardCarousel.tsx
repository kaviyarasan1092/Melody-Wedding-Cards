"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { viewLabel } from "@/lib/card-views";

type Props = {
  images: string[];
  title: string;
  /** "detail": large viewer with thumbnails. "tile": compact, inside a product tile link. */
  variant?: "detail" | "tile";
};

/**
 * Swipeable image carousel built on CSS scroll-snap, so touch swiping is
 * native. Arrows, dots and thumbnails scroll the track programmatically.
 */
export function CardCarousel({ images, title, variant = "detail" }: Props) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const isTile = variant === "tile";
  // Hover zoom (detail view, mouse only): cursor position as % of the image.
  // `on` is kept separate so zooming out animates from the same point.
  const [zoom, setZoom] = useState({ on: false, x: 50, y: 50 });

  function onZoomMove(e: React.PointerEvent<HTMLDivElement>) {
    if (isTile || e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    setZoom({
      on: true,
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    });
  }
  const count = images.length;

  const goTo = useCallback((index: number) => {
    const track = trackRef.current;
    if (!track) return;
    const clamped = Math.max(0, Math.min(index, track.children.length - 1));
    track.scrollTo({ left: clamped * track.clientWidth, behavior: "smooth" });
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const onScroll = () => {
      const index = Math.round(track.scrollLeft / Math.max(track.clientWidth, 1));
      setActive((prev) => (prev === index ? prev : index));
    };
    track.addEventListener("scroll", onScroll, { passive: true });
    return () => track.removeEventListener("scroll", onScroll);
  }, []);

  if (count === 0) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-paper-dim font-display text-sm italic text-navy/40">
        {isTile ? "Design coming soon" : "No image yet"}
      </div>
    );
  }

  // Arrow/dot clicks inside a tile must not follow the tile's link.
  function onNavClick(e: React.MouseEvent, index: number) {
    e.preventDefault();
    e.stopPropagation();
    goTo(index);
  }

  const arrowClass = isTile
    ? "h-8 w-8 opacity-0 group-hover:opacity-100 focus-visible:opacity-100"
    : "h-11 w-11";

  return (
    <div className={isTile ? "relative h-full w-full" : "flex flex-col gap-4"}>
      <div
        className={`group/carousel relative overflow-hidden bg-paper-dim ${
          isTile
            ? "h-full w-full"
            : "aspect-[3/4] ring-1 ring-navy/10 shadow-[0_30px_60px_-40px_rgba(20,43,63,0.6)]"
        }`}
        role="region"
        aria-roledescription="carousel"
        aria-label={`${title} images`}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") goTo(active + 1);
          if (e.key === "ArrowLeft") goTo(active - 1);
        }}
      >
        <div
          ref={trackRef}
          tabIndex={isTile ? -1 : 0}
          onPointerEnter={onZoomMove}
          onPointerMove={onZoomMove}
          onPointerLeave={() => setZoom((z) => ({ ...z, on: false }))}
          className={`flex h-full w-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain outline-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
            isTile ? "" : "cursor-zoom-in"
          }`}
        >
          {images.map((src, i) => (
            <div
              key={i}
              className="relative h-full w-full shrink-0 snap-center snap-always overflow-hidden"
              role="group"
              aria-roledescription="slide"
              aria-label={`${viewLabel(i)} (${i + 1} of ${count})`}
            >
              <div
                className="absolute inset-0 transition-transform duration-300 ease-out"
                style={
                  isTile
                    ? undefined
                    : {
                        transform: zoom.on && i === active ? "scale(2.2)" : "scale(1)",
                        transformOrigin: `${zoom.x}% ${zoom.y}%`,
                      }
                }
              >
              <Image
                src={src}
                alt={`${title} — ${viewLabel(i).toLowerCase()}`}
                fill
                draggable={false}
                sizes={isTile ? "(max-width: 768px) 50vw, 25vw" : "(max-width: 768px) 100vw, 50vw"}
                priority={!isTile && i === 0}
                className={
                  isTile
                    ? "object-cover transition-transform duration-700 group-hover:scale-105"
                    : "object-contain p-4"
                }
              />
              </div>
            </div>
          ))}
        </div>

        {count > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => onNavClick(e, active - 1)}
              disabled={active === 0}
              aria-label="Previous image"
              className={`absolute left-2 top-1/2 flex -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-navy shadow-md ring-1 ring-navy/10 transition-opacity hover:text-vermilion disabled:pointer-events-none disabled:!opacity-0 ${arrowClass}`}
            >
              <ChevronLeft size={isTile ? 16 : 20} />
            </button>
            <button
              type="button"
              onClick={(e) => onNavClick(e, active + 1)}
              disabled={active === count - 1}
              aria-label="Next image"
              className={`absolute right-2 top-1/2 flex -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-navy shadow-md ring-1 ring-navy/10 transition-opacity hover:text-vermilion disabled:pointer-events-none disabled:!opacity-0 ${arrowClass}`}
            >
              <ChevronRight size={isTile ? 16 : 20} />
            </button>

            <div className="pointer-events-none absolute inset-x-0 bottom-2.5 flex items-center justify-center gap-1.5">
              {images.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={(e) => onNavClick(e, i)}
                  aria-label={`Show ${viewLabel(i).toLowerCase()}`}
                  aria-current={i === active}
                  className={`pointer-events-auto h-1.5 rounded-full transition-all ${
                    i === active ? "w-5 bg-vermilion" : "w-1.5 bg-navy/30 hover:bg-navy/60"
                  }`}
                />
              ))}
            </div>

            {!isTile && (
              <span className="absolute left-3 top-3 bg-white/90 px-2.5 py-1 text-[11px] font-medium uppercase tracking-[0.2em] text-navy ring-1 ring-navy/10">
                {viewLabel(active)} · {active + 1}/{count}
              </span>
            )}
          </>
        )}
      </div>

      {!isTile && count > 1 && (
        // A wrapping grid, so every image's thumbnail is visible without scrolling.
        <div className="grid grid-cols-4 gap-2">
          {images.map((src, i) => (
            <button
              key={i}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`Show ${viewLabel(i).toLowerCase()}`}
              className="flex min-w-0 flex-col items-center gap-1"
            >
              <span
                className={`relative block aspect-[3/4] w-full overflow-hidden bg-paper-dim ring-2 transition-colors ${
                  active === i ? "ring-vermilion" : "ring-navy/10 hover:ring-navy/30"
                }`}
              >
                <Image src={src} alt="" fill sizes="80px" className="object-contain p-1" />
              </span>
              <span
                className={`max-w-full truncate text-[10px] uppercase tracking-[0.15em] ${
                  active === i ? "text-vermilion" : "text-navy/50"
                }`}
              >
                {viewLabel(i)}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
