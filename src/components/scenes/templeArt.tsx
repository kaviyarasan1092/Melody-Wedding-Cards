import type { ReactNode } from "react";

/* Places of worship drawn as fine, foil-stamped line art (300 × 375) — the
 * same visual language as a printed invitation. Each building sits on a
 * five-line music staff, sketches itself in, then catches a slow foil sheen.
 * Everything strokes `currentColor`, so the tile decides the ink colour.
 *
 * Static line art goes in `art` (it is cloned with <use> for the sheen mask).
 * Anything with a transform animation (bell, flames, lamps, stars) goes in
 * `live` and is rendered directly — transform origins break inside <use>. */

type Stroke = { d: string; delay?: number; w?: number; o?: number };

/** One sketched stroke. pathLength=100 lets a single CSS dash animation fit any path. */
function S({ d, delay = 0, w = 1.2, o = 1 }: Stroke) {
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

const rect = (x: number, y: number, w: number, h: number) => `M${x} ${y} H${x + w} V${y + h} H${x} Z`;
const circle = (cx: number, cy: number, r: number) =>
  `M${cx - r} ${cy} A${r} ${r} 0 1 0 ${cx + r} ${cy} A${r} ${r} 0 1 0 ${cx - r} ${cy}`;
/** Pointed (lancet / Islamic) arch opening. */
const pointedArch = (cx: number, base: number, halfW: number, springY: number, apexY: number) =>
  `M${cx - halfW} ${base} V${springY} Q${cx - halfW} ${(springY + apexY) / 2 + 4} ${cx} ${apexY} Q${cx + halfW} ${(springY + apexY) / 2 + 4} ${cx + halfW} ${springY} V${base}`;
/** Rounded arch opening. */
const roundArch = (cx: number, base: number, halfW: number, springY: number) =>
  `M${cx - halfW} ${base} V${springY} A${halfW} ${halfW} 0 0 1 ${cx + halfW} ${springY} V${base}`;
const crescent = (cx: number, cy: number, r: number) =>
  `M${cx} ${cy - r} A${r} ${r} 0 1 0 ${cx + r * 0.7} ${cy + r * 0.7} A${r * 0.78} ${r * 0.78} 0 1 1 ${cx} ${cy - r}`;
const sparkle = (x: number, y: number, s: number) =>
  `M${x} ${y - s} Q${x + s * 0.12} ${y - s * 0.12} ${x + s} ${y} Q${x + s * 0.12} ${y + s * 0.12} ${x} ${y + s} Q${x - s * 0.12} ${y + s * 0.12} ${x - s} ${y} Q${x - s * 0.12} ${y - s * 0.12} ${x} ${y - s}Z`;

/** Inner arch frame + five-line staff — shared static art. */
function FrameArt() {
  return (
    <g>
      <S d="M14 375 V152 A136 136 0 0 1 286 152 V375" w={1} o={0.45} />
      {[322, 328, 334, 340, 346].map((y, i) => (
        <S key={y} d={`M34 ${y} H266`} w={0.8} o={0.55} delay={1.6 + i * 0.05} />
      ))}
    </g>
  );
}

/** Notes on the staff and twinkling stars — shared live decoration. */
function FrameLive({ stars }: { stars: [number, number, number][] }) {
  return (
    <g>
      {[
        [222, 337],
        [238, 331],
        [254, 325],
      ].map(([x, y], i) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <g className="anim-float" style={{ animationDuration: "3.6s", animationDelay: `${i * 0.4}s` }}>
            <ellipse cx="0" cy="0" rx="3.6" ry="2.6" fill="currentColor" transform="rotate(-20)" />
            <path d="M3.2 -1 V-16" stroke="currentColor" strokeWidth="1" />
          </g>
        </g>
      ))}
      {stars.map(([x, y, s], i) => (
        <path
          key={`${x}-${y}`}
          d={sparkle(x, y, s)}
          fill="currentColor"
          className="anim-twinkle"
          style={{ animationDelay: `${i * 0.6}s`, animationDuration: "3.4s" }}
        />
      ))}
    </g>
  );
}

/** A small oil lamp whose flame flickers. Rendered outside <use>. */
function Lamp({ x, y, dl = 0 }: { x: number; y: number; dl?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-6 0 Q0 5 6 0 Z" fill="currentColor" opacity="0.9" />
      <g transform="translate(0 -1)">
        <path className="anim-flicker" style={{ animationDelay: `${dl}s` }} d="M0 -9 Q3.5 -3.5 2 -0.5 Q0 1 -2 -0.5 Q-3.5 -3.5 0 -9Z" fill="currentColor" />
      </g>
    </g>
  );
}

/** Line art in the tile colour, plus a foil sheen that sweeps only across the lines. */
function FoilArt({ id, art, live }: { id: string; art: ReactNode; live?: ReactNode }) {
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
          <use href={`#${id}-art`} color="#fff" />
        </mask>
      </defs>
      <use href={`#${id}-art`} />
      <g mask={`url(#${id}-mask)`}>
        <rect className="anim-sheen" x="0" y="0" width="70" height="375" fill={`url(#${id}-sheen)`} />
      </g>
      {live}
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* Hindu — Dravidian temple gopuram                                    */
/* ------------------------------------------------------------------ */

export function GopuramScene() {
  const TIERS = 7;
  const base = 250;
  const tierH = 21;
  const strokes: Stroke[] = [];

  // Entrance storey: walls, double cornice, pilasters, doorway with frame
  strokes.push({ d: rect(70, base, 160, 68), w: 1.4 });
  strokes.push({ d: `M64 ${base} H236 M66 ${base - 4} H234`, w: 1 });
  [82, 112, 188, 218].forEach((x, i) => strokes.push({ d: `M${x} ${base + 8} V316`, w: 0.9, delay: 0.2 + i * 0.05, o: 0.6 }));
  strokes.push({ d: rect(128, 266, 44, 52), w: 1.4, delay: 0.3 });
  strokes.push({ d: roundArch(150, 318, 15, 284), w: 1, delay: 0.4, o: 0.8 });
  strokes.push({ d: "M150 270 V318", w: 0.6, delay: 0.5, o: 0.5 });
  [97, 203].forEach((x) => strokes.push({ d: roundArch(x, 300, 7, 280), w: 0.8, delay: 0.5, o: 0.7 }));

  // Receding tiers, each with a cornice and evenly spaced niches
  for (let i = 0; i < TIERS; i++) {
    const wb = 150 - i * 16;
    const wt = wb - 10;
    const yb = base - 4 - i * tierH;
    const yt = yb - tierH + 4;
    const xb = 150 - wb / 2;
    const xt = 150 - wt / 2;
    const delay = 0.5 + i * 0.18;
    strokes.push({ d: `M${xb} ${yb} L${xt} ${yt} M${xb + wb} ${yb} L${xt + wt} ${yt}`, w: 1.2, delay });
    strokes.push({ d: `M${xt - 4} ${yt} H${xt + wt + 4} M${xt - 2} ${yt + 3} H${xt + wt + 2}`, w: 1, delay });
    const niches = Math.max(1, Math.floor((wt - 10) / 24));
    for (let k = 0; k < niches; k++) {
      const nx = 150 + (k - (niches - 1) / 2) * 24;
      strokes.push({ d: roundArch(nx, yb - 3, 3.5, yb - 10), w: 0.8, delay: delay + 0.1, o: 0.7 });
    }
  }
  const topY = base - 4 - (TIERS - 1) * tierH - tierH + 4; // top cornice of the last tier

  // Shala — barrel-vault crown with curled gable ends
  strokes.push({ d: `M108 ${topY} V${topY - 6} Q108 ${topY - 24} 150 ${topY - 26} Q192 ${topY - 24} 192 ${topY - 6} V${topY}`, w: 1.4, delay: 1.8 });
  strokes.push({ d: `M108 ${topY - 6} Q96 ${topY - 10} 98 ${topY - 20} Q102 ${topY - 26} 108 ${topY - 18}`, w: 1.1, delay: 1.9 });
  strokes.push({ d: `M192 ${topY - 6} Q204 ${topY - 10} 202 ${topY - 20} Q198 ${topY - 26} 192 ${topY - 18}`, w: 1.1, delay: 1.9 });
  strokes.push({ d: circle(150, topY - 12, 5), w: 0.9, delay: 2, o: 0.8 });

  // Five kalasams: pot, neck, rim and spire
  [122, 136, 150, 164, 178].forEach((x, k) => {
    const y = topY - 25 - (k === 2 ? 1 : 0);
    strokes.push({
      d: `M${x - 3} ${y} Q${x - 6} ${y - 5} ${x - 3} ${y - 8} H${x + 3} Q${x + 6} ${y - 5} ${x + 3} ${y} Z M${x - 2} ${y - 8} V${y - 10} H${x + 2} V${y - 8} M${x} ${y - 10} V${y - 16}`,
      w: 1,
      delay: 2 + k * 0.06,
    });
  });

  return (
    <FoilArt
      id="gp"
      art={
        <>
          <FrameArt />
          {strokes.map((s, i) => (
            <S key={i} {...s} />
          ))}
        </>
      }
      live={
        <>
          <Lamp x={118} y={317} />
          <Lamp x={182} y={317} dl={0.3} />
          <Lamp x={150} y={306} dl={0.6} />
          <FrameLive stars={[[52, 92, 4], [250, 82, 5], [244, 200, 3], [56, 206, 3]]} />
        </>
      }
    />
  );
}

/* ------------------------------------------------------------------ */
/* Muslim — domed mosque with minarets                                 */
/* ------------------------------------------------------------------ */

export function MosqueScene() {
  const strokes: Stroke[] = [
    // Prayer hall
    { d: rect(76, 238, 148, 80), w: 1.4 },
    { d: "M70 238 H230 M70 233 H230", w: 1 },
    // Iwan portal
    { d: rect(122, 244, 56, 74), w: 1, delay: 0.2 },
    { d: pointedArch(150, 318, 20, 278, 250), w: 1.4, delay: 0.3 },
    { d: pointedArch(150, 318, 13, 282, 260), w: 0.8, delay: 0.4, o: 0.7 },
    // Side arches
    ...[92, 108, 192, 208].map((x, i) => ({ d: pointedArch(x, 308, 6, 280, 266), w: 0.9, delay: 0.3 + i * 0.05, o: 0.8 })),
    // Drum with small arches
    { d: rect(106, 208, 88, 25), w: 1.2, delay: 0.6 },
    ...[116, 130, 144, 158, 172, 184].map((x, i) => ({ d: roundArch(x, 230, 3.5, 218), w: 0.8, delay: 0.7 + i * 0.04, o: 0.75 })),
    // Onion dome with ribs
    { d: "M102 208 Q94 166 126 140 Q146 124 150 100 Q154 124 174 140 Q206 166 198 208", w: 1.5, delay: 0.9 },
    { d: "M126 208 Q120 160 150 104 M174 208 Q180 160 150 104 M150 104 V208", w: 0.7, delay: 1.1, o: 0.55 },
    { d: "M150 100 V86", w: 1.2, delay: 1.3 },
    { d: crescent(150, 76, 8), w: 1.2, delay: 1.4 },
    // Side domes
    ...[98, 202].map((x) => ({ d: `M${x - 22} 233 Q${x - 22} 206 ${x} 198 Q${x + 22} 206 ${x + 22} 233`, w: 1.2, delay: 1 })),
    // Minarets
    ...[46, 254].flatMap((x, i) => [
      { d: `M${x - 7} 318 V128 M${x + 7} 318 V128`, w: 1.2, delay: 0.5 + i * 0.1 },
      { d: `M${x - 11} 170 H${x + 11} M${x - 11} 174 H${x + 11} M${x - 11} 232 H${x + 11} M${x - 11} 236 H${x + 11}`, w: 0.9, delay: 0.9 },
      { d: `M${x - 8} 128 Q${x - 8} 112 ${x} 104 Q${x + 8} 112 ${x + 8} 128 Z`, w: 1.2, delay: 1.2 },
      { d: `M${x} 104 V96`, w: 1, delay: 1.4 },
      { d: crescent(x, 90, 5), w: 1, delay: 1.5 },
      ...[150, 200, 270].map((y) => ({ d: pointedArch(x, y + 12, 2.5, y + 4, y), w: 0.7, delay: 1.1, o: 0.7 })),
    ]),
  ];
  return (
    <FoilArt
      id="mq"
      art={
        <>
          <FrameArt />
          <S d={circle(150, 160, 78)} w={0.8} o={0.35} />
          {strokes.map((s, i) => (
            <S key={i} {...s} />
          ))}
        </>
      }
      live={
        <>
          {/* Hanging lamp in the portal */}
          <g transform="translate(150 262)">
            <g className="anim-swing" style={{ animationDuration: "3.6s" }}>
              <path d="M0 0 V20" stroke="currentColor" strokeWidth="0.8" />
              <path d="M-5 20 H5 L3 30 H-3Z" fill="currentColor" opacity="0.85" />
              <circle cy="33" r="1.8" fill="currentColor" />
            </g>
          </g>
          <FrameLive stars={[[60, 70, 4], [236, 60, 5], [228, 150, 3], [80, 196, 3]]} />
        </>
      }
    />
  );
}

/* ------------------------------------------------------------------ */
/* Christian — gothic church with a central bell tower                 */
/* ------------------------------------------------------------------ */

export function ChurchScene() {
  const strokes: Stroke[] = [
    // Nave facade with gable shoulders meeting the central tower
    { d: rect(104, 200, 92, 118), w: 1.4 },
    { d: "M98 202 L132 168 M202 202 L168 168", w: 1.4, delay: 0.3 },
    // Rose window
    { d: circle(150, 222, 12), w: 1.2, delay: 0.6 },
    { d: circle(150, 222, 3.5), w: 0.9, delay: 0.7 },
    ...Array.from({ length: 8 }, (_, i) => {
      const a = (i * Math.PI) / 4;
      return { d: `M${150 + 3.5 * Math.cos(a)} ${222 + 3.5 * Math.sin(a)} L${150 + 12 * Math.cos(a)} ${222 + 12 * Math.sin(a)}`, w: 0.7, delay: 0.8, o: 0.8 };
    }),
    // Portal with inner order and door seam
    { d: pointedArch(150, 318, 18, 282, 252), w: 1.4, delay: 0.4 },
    { d: pointedArch(150, 318, 12, 286, 262), w: 0.9, delay: 0.5, o: 0.75 },
    { d: "M150 264 V318", w: 0.8, delay: 0.6, o: 0.7 },
    // Lancet windows either side of the portal
    ...[121, 179].map((x) => ({ d: pointedArch(x, 286, 5, 260, 246), w: 1, delay: 0.6 })),

    // Central tower with open belfry
    { d: "M132 200 V112 H168 V200", w: 1.4, delay: 0.8 },
    { d: "M128 112 H172 M130 116 H170", w: 1, delay: 0.9 },
    { d: pointedArch(150, 164, 11, 138, 122), w: 1.1, delay: 1 },
    { d: "M136 170 H164", w: 0.8, delay: 1, o: 0.7 },
    { d: "M136 182 H164 M136 190 H164", w: 0.6, delay: 1.05, o: 0.5 },
    // Spire with cross
    { d: "M130 112 L150 46 L170 112", w: 1.4, delay: 1.2 },
    { d: "M150 64 L150 112", w: 0.6, delay: 1.3, o: 0.45 },
    { d: "M150 46 V24 M143 31 H157", w: 1.6, delay: 1.5 },

    // Side towers with pointed roofs and finials
    ...[76, 224].flatMap((x, i) => [
      { d: rect(x - 20, 168, 40, 150), w: 1.3, delay: 0.3 + i * 0.1 },
      { d: `M${x - 23} 168 H${x + 23}`, w: 1.1, delay: 0.9 },
      { d: `M${x - 20} 168 L${x} 126 L${x + 20} 168`, w: 1.3, delay: 1 },
      { d: `M${x} 126 V116`, w: 1, delay: 1.2 },
      { d: pointedArch(x, 252, 7, 222, 206), w: 1, delay: 0.8 },
      { d: `M${x} 208 V252`, w: 0.7, delay: 0.9, o: 0.7 },
      { d: `M${x - 20} 196 H${x + 20} M${x - 20} 284 H${x + 20}`, w: 0.8, delay: 0.7, o: 0.6 },
    ]),
  ];
  return (
    <FoilArt
      id="ch"
      art={
        <>
          <FrameArt />
          {strokes.map((s, i) => (
            <S key={i} {...s} />
          ))}
        </>
      }
      live={
        <>
          {/* Bell swinging side to side from its yoke inside the belfry */}
          <g transform="translate(150 132)">
            <g className="anim-swing">
              <path d="M0 0 V3" stroke="currentColor" strokeWidth="1.2" />
              <path d="M-6 17 Q-6 3 0 3 Q6 3 6 17 L7.5 19 H-7.5Z" fill="currentColor" opacity="0.9" />
              <circle cx="0" cy="21" r="1.8" fill="currentColor" />
            </g>
          </g>
          <path d="M140 132 H160" stroke="currentColor" strokeWidth="1.2" />
          <FrameLive stars={[[56, 86, 4], [246, 80, 5], [250, 210, 3], [50, 214, 3]]} />
        </>
      }
    />
  );
}
