import type { CSSProperties, ReactNode } from "react";

/* Shared toolkit for the foil-stamped line-art illustrations.
 *
 * Ink is `currentColor`; `var(--panel)` is the flat background colour, used to
 * fill shapes so nearer outlines hide the ones behind them (like an engraving).
 * Static strokes sketch themselves in (pathLength=100 + .anim-sketch).
 * Anything with a transform animation must go in a FoilArt's `live` slot —
 * transform origins break inside the <use> clone that drives the foil sheen. */

export type Piece = { art: ReactNode; live?: ReactNode };

const PANEL = "var(--panel)";

type StrokeProps = { d: string; delay?: number; w?: number; o?: number };

/** Sketched outline stroke. */
export function S({ d, delay = 0, w = 1.2, o = 1 }: StrokeProps) {
  return (
    <path
      d={d}
      pathLength={100}
      className="anim-sketch"
      style={{ animationDelay: `${delay}s` }}
      fill="none"
      stroke="currentColor"
      strokeWidth={w}
      strokeOpacity={o}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}

/** Closed shape filled with the panel colour (hides what is behind) and outlined. */
export function F({ d, delay = 0, w = 1.2 }: StrokeProps) {
  return (
    <path
      d={d}
      pathLength={100}
      className="anim-sketch"
      style={{ animationDelay: `${delay}s` }}
      fill={PANEL}
      stroke="currentColor"
      strokeWidth={w}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}

/** An outlined tube (arm, stem, garland) — ink stroke with a panel-coloured core. */
export function Limb({ d, w = 8, delay = 0 }: { d: string; w?: number; delay?: number }) {
  return (
    <g>
      <path d={d} pathLength={100} className="anim-sketch" style={{ animationDelay: `${delay}s` }} fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" />
      <path d={d} fill="none" stroke={PANEL} strokeWidth={w - 2.4} strokeLinecap="round" />
    </g>
  );
}

/** Solid ink dot (bindi, jasmine bud, button). */
export function Dot({ x, y, r = 1.6, o = 1 }: { x: number; y: number; r?: number; o?: number }) {
  return <circle cx={x} cy={y} r={r} fill="currentColor" opacity={o} />;
}

/* ---------- path builders ---------- */

export const rect = (x: number, y: number, w: number, h: number) => `M${x} ${y} H${x + w} V${y + h} H${x} Z`;
export const circle = (cx: number, cy: number, r: number) =>
  `M${cx - r} ${cy} A${r} ${r} 0 1 0 ${cx + r} ${cy} A${r} ${r} 0 1 0 ${cx - r} ${cy}Z`;
export const ellipse = (cx: number, cy: number, rx: number, ry: number) =>
  `M${cx - rx} ${cy} A${rx} ${ry} 0 1 0 ${cx + rx} ${cy} A${rx} ${ry} 0 1 0 ${cx - rx} ${cy}Z`;
export const pointedArch = (cx: number, base: number, halfW: number, springY: number, apexY: number) =>
  `M${cx - halfW} ${base} V${springY} Q${cx - halfW} ${(springY + apexY) / 2 + 4} ${cx} ${apexY} Q${cx + halfW} ${(springY + apexY) / 2 + 4} ${cx + halfW} ${springY} V${base}`;
export const roundArch = (cx: number, base: number, halfW: number, springY: number) =>
  `M${cx - halfW} ${base} V${springY} A${halfW} ${halfW} 0 0 1 ${cx + halfW} ${springY} V${base}`;
export const crescent = (cx: number, cy: number, r: number) =>
  `M${cx} ${cy - r} A${r} ${r} 0 1 0 ${cx + r * 0.7} ${cy + r * 0.7} A${r * 0.78} ${r * 0.78} 0 1 1 ${cx} ${cy - r}`;
export const sparkle = (x: number, y: number, s: number) =>
  `M${x} ${y - s} Q${x + s * 0.12} ${y - s * 0.12} ${x + s} ${y} Q${x + s * 0.12} ${y + s * 0.12} ${x} ${y + s} Q${x - s * 0.12} ${y + s * 0.12} ${x - s} ${y} Q${x - s * 0.12} ${y - s * 0.12} ${x} ${y - s}Z`;
/** A leaf hanging straight down from (x, y). Rotate with a parent <g> if needed. */
export const leaf = (x: number, y: number, len: number) =>
  `M${x} ${y} Q${x + len * 0.42} ${y + len * 0.5} ${x} ${y + len} Q${x - len * 0.42} ${y + len * 0.5} ${x} ${y}Z`;

/** Points along a quadratic curve (for garlands of flower dots). */
export function quadPoints(x0: number, y0: number, cx: number, cy: number, x1: number, y1: number, n: number) {
  return Array.from({ length: n }, (_, i) => {
    const t = n === 1 ? 0.5 : i / (n - 1);
    const u = 1 - t;
    return [u * u * x0 + 2 * u * t * cx + t * t * x1, u * u * y0 + 2 * u * t * cy + t * t * y1] as const;
  });
}

/* ---------- live (animated) pieces ---------- */

/** Flickering flame, base at (x, y). */
export function Flame({ x, y, s = 1, dl = 0 }: { x: number; y: number; s?: number; dl?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path className="anim-flicker" style={{ animationDelay: `${dl}s` }} d="M0 -12 Q4.5 -4.5 2.5 -0.5 Q0 1.5 -2.5 -0.5 Q-4.5 -4.5 0 -12Z" fill="currentColor" />
    </g>
  );
}

/** A small clay lamp with its flame. */
export function Diya({ x, y, s = 1, dl = 0 }: { x: number; y: number; s?: number; dl?: number }) {
  return (
    <g>
      <path d={`M${x - 8 * s} ${y} Q${x} ${y + 7 * s} ${x + 8 * s} ${y} Z`} fill="var(--panel)" stroke="currentColor" strokeWidth="1.1" />
      <Flame x={x + 5 * s} y={y - 0.5} s={0.8 * s} dl={dl} />
    </g>
  );
}

export function Stars({ points }: { points: [number, number, number][] }) {
  return (
    <g>
      {points.map(([x, y, s], i) => (
        <path key={`${x}-${y}`} d={sparkle(x, y, s)} fill="currentColor" className="anim-twinkle" style={{ animationDelay: `${i * 0.6}s`, animationDuration: "3.4s" }} />
      ))}
    </g>
  );
}

/** Petals / rice / confetti in ink, falling on a loop across `width`. */
export function Fall({ width = 400, count = 10, shape = "petal" }: { width?: number; count?: number; shape?: "petal" | "confetti" }) {
  return (
    <g aria-hidden="true">
      {Array.from({ length: count }, (_, i) => {
        const x = 16 + ((i * 373) % (width - 32));
        return (
          <g key={i} transform={`translate(${x} 0)`}>
            <g className="anim-fall" style={{ animationDelay: `${(i * 0.63) % 6}s`, animationDuration: `${6 + (i % 4)}s` }}>
              {shape === "petal" ? (
                <ellipse rx="2.4" ry="4.2" fill="none" stroke="currentColor" strokeWidth="0.9" />
              ) : (
                <rect x="-2" y="-3.5" width="4" height="7" fill="currentColor" opacity="0.75" />
              )}
            </g>
          </g>
        );
      })}
    </g>
  );
}

/** Music notes resting on a staff, floating gently. */
export function StaffNotes({ notes }: { notes: [number, number][] }) {
  return (
    <g>
      {notes.map(([x, y], i) => (
        <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
          <g className="anim-float" style={{ animationDuration: "3.6s", animationDelay: `${i * 0.4}s` }}>
            <ellipse rx="3.6" ry="2.6" fill="currentColor" transform="rotate(-20)" />
            <path d="M3.2 -1 V-16" stroke="currentColor" strokeWidth="1" />
          </g>
        </g>
      ))}
    </g>
  );
}

/* ---------- foil wrapper ---------- */

/** Line art in ink, plus a foil sheen that sweeps only across the inked lines. */
export function FoilArt({ id, art, live, width = 300, height = 375 }: { id: string; art: ReactNode; live?: ReactNode; width?: number; height?: number }) {
  return (
    <g>
      <defs>
        <g id={`${id}-art`}>{art}</g>
        <linearGradient id={`${id}-sheen`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0.95" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <mask id={`${id}-mask`}>
          <use href={`#${id}-art`} color="#fff" style={{ "--panel": "#000" } as CSSProperties} />
        </mask>
      </defs>
      <use href={`#${id}-art`} />
      <g mask={`url(#${id}-mask)`}>
        <rect className="anim-sheen" x="0" y="0" width={width * 0.24} height={height} fill={`url(#${id}-sheen)`} />
      </g>
      {live}
    </g>
  );
}

/** Solid-colour panel that sets ink and panel colours for its illustration. */
export function Panel({
  bg,
  ink,
  viewBox,
  label,
  className = "",
  sceneKey,
  children,
}: {
  bg: string;
  ink: string;
  viewBox: string;
  label: string;
  className?: string;
  sceneKey?: string;
  children: ReactNode;
}) {
  return (
    <svg
      key={sceneKey}
      viewBox={viewBox}
      preserveAspectRatio="xMidYMid meet"
      className={`scene ${className}`}
      role="img"
      aria-label={label}
      style={{ color: ink, backgroundColor: bg, "--panel": bg } as CSSProperties}
    >
      {children}
    </svg>
  );
}

export const TONE = {
  navy: { bg: "#142B3F", ink: "#F4A27E" },
  vermilion: { bg: "#E84E1B", ink: "#FBF7F1" },
  peach: { bg: "#FBD8C6", ink: "#142B3F" },
  paper: { bg: "#F3EADF", ink: "#142B3F" },
};
