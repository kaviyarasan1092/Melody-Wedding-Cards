import type { ReactNode } from "react";
import {
  Diya,
  Dot,
  F,
  Fall,
  Flame,
  Limb,
  type Piece,
  S,
  StaffNotes,
  Stars,
  circle,
  crescent,
  ellipse,
  leaf,
  pointedArch,
  quadPoints,
  rect,
  roundArch,
  sparkle,
} from "./line";

/* Line-art scenes for the designs page (400 × 320, ground at y = 286).
 * A scene = a religion *setting* (architecture around the edges) + a
 * function *subject* (centre stage). Weddings have a subject per faith. */

const heart = (cx: number, cy: number, s: number) =>
  `M${cx} ${cy + s * 0.9} C${cx - s * 1.4} ${cy + s * 0.1} ${cx - s * 0.9} ${cy - s * 0.9} ${cx} ${cy - s * 0.3} C${cx + s * 0.9} ${cy - s * 0.9} ${cx + s * 1.4} ${cy + s * 0.1} ${cx} ${cy + s * 0.9}Z`;
const star8 = (x: number, y: number, r: number) =>
  `M${x} ${y - r} L${x + r * 0.3} ${y - r * 0.3} L${x + r} ${y} L${x + r * 0.3} ${y + r * 0.3} L${x} ${y + r} L${x - r * 0.3} ${y + r * 0.3} L${x - r} ${y} L${x - r * 0.3} ${y - r * 0.3}Z`;

function Sway({ x, y, dl = 0, dur = 2.8, children }: { x: number; y: number; dl?: number; dur?: number; children: ReactNode }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="anim-sway" style={{ animationDelay: `${dl}s`, animationDuration: `${dur}s` }}>
        {children}
      </g>
    </g>
  );
}

function Swing({ x, y, dur = 3.4, children }: { x: number; y: number; dur?: number; children: ReactNode }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="anim-swing" style={{ animationDuration: `${dur}s` }}>
        {children}
      </g>
    </g>
  );
}

function Floaty({ x, y, dl = 0, dur = 4, children }: { x: number; y: number; dl?: number; dur?: number; children: ReactNode }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <g className="anim-float" style={{ animationDelay: `${dl}s`, animationDuration: `${dur}s` }}>
        {children}
      </g>
    </g>
  );
}

/* ================================================================== */
/* Settings                                                            */
/* ================================================================== */

/** Hindu — mandapam pillars, a beam with a mango-leaf & marigold thoranam, kolam. */
function HinduSetting(): Piece {
  const hangs = quadPoints(66, 76, 200, 90, 334, 76, 13);
  return {
    art: (
      <g>
        {[40, 340].map((x) => (
          <g key={x}>
            <F d={rect(x, 76, 20, 210)} />
            <S d={`M${x - 6} 76 H${x + 26} M${x - 4} 81 H${x + 24}`} />
            <S d={`M${x - 6} 286 H${x + 26} M${x - 4} 280 H${x + 24}`} />
            <S d={`M${x + 4} 96 V266 M${x + 16} 96 V266`} o={0.45} w={0.8} />
            <S d={x < 200 ? `M${x + 20} 90 Q${x + 36} 90 ${x + 36} 76` : `M${x} 90 Q${x - 16} 90 ${x - 16} 76`} w={1} />
          </g>
        ))}
        <F d={rect(28, 60, 344, 14)} />
        <S d="M28 56 H372" w={1} />
        <S d="M66 76 Q200 90 334 76" w={1} />
        <S d="M24 286 H376" w={0.9} o={0.55} />
        {[130, 165, 200, 235, 270].map((x) => (
          <g key={x}>
            <S d={`M${x - 13} 304 Q${x} 292 ${x + 13} 304 Q${x} 316 ${x - 13} 304Z`} w={0.9} o={0.6} delay={1.8} />
            <Dot x={x} y={304} r={1.4} o={0.7} />
          </g>
        ))}
      </g>
    ),
    live: (
      <g>
        {hangs.map(([x, y], i) =>
          i % 2 === 0 ? (
            <Sway key={i} x={x} y={y} dl={i * 0.2}>
              <path d="M0 0 V24" stroke="currentColor" strokeWidth="0.8" />
              {[5, 13, 21].map((cy) => (
                <circle key={cy} cx="0" cy={cy} r="3.6" fill="var(--panel)" stroke="currentColor" strokeWidth="1" />
              ))}
            </Sway>
          ) : (
            <Sway key={i} x={x} y={y} dl={i * 0.2}>
              <path d={leaf(0, 0, 18)} fill="var(--panel)" stroke="currentColor" strokeWidth="1" />
              <path d="M0 2 V16" stroke="currentColor" strokeWidth="0.6" />
            </Sway>
          ),
        )}
      </g>
    ),
  };
}

/** Muslim — a great pointed arch, star motifs, crescent and hanging lanterns. */
function MuslimSetting(): Piece {
  const lantern = (
    <g>
      <path d="M0 0 V52" stroke="currentColor" strokeWidth="0.8" />
      <path d="M-7 52 H7 L11 62 L9 86 H-9 L-11 62Z" fill="var(--panel)" stroke="currentColor" strokeWidth="1.1" />
      <path d="M-4 64 Q0 58 4 64 V82 H-4Z" fill="currentColor" opacity="0.35" />
      <path d="M-9 86 L0 96 L9 86" fill="none" stroke="currentColor" strokeWidth="1" />
      <circle cy="73" r="1.8" fill="currentColor" />
    </g>
  );
  return {
    art: (
      <g>
        <S d={pointedArch(200, 300, 172, 150, 14)} w={1.3} />
        <S d={pointedArch(200, 300, 160, 156, 32)} w={0.8} o={0.5} />
        <S d={star8(36, 34, 12)} w={0.9} o={0.7} />
        <S d={star8(364, 34, 12)} w={0.9} o={0.7} />
        <S d={crescent(200, 54, 8)} w={1.1} delay={1.6} />
        <S d="M18 286 H382" w={0.9} o={0.55} />
        {Array.from({ length: 9 }, (_, i) => (
          <S key={i} d={star8(56 + i * 36, 302, 6)} w={0.7} o={0.5} delay={1.8} />
        ))}
      </g>
    ),
    live: (
      <g>
        <Swing x={70} y={0} dur={3.6}>
          {lantern}
        </Swing>
        <Swing x={330} y={0} dur={4}>
          {lantern}
        </Swing>
        <Stars points={[[200, 34, 3]]} />
      </g>
    ),
  };
}

/** Christian — nave arch, lancet windows with tracery, tall altar candles. */
function ChristianSetting(): Piece {
  return {
    art: (
      <g>
        <S d={pointedArch(200, 286, 124, 120, 20)} w={0.9} o={0.5} />
        {[46, 354].map((x) => (
          <g key={x}>
            <S d={pointedArch(x, 236, 20, 118, 66)} w={1.2} />
            <S d={`M${x} 90 V236 M${x - 20} 170 H${x + 20}`} w={0.8} o={0.6} />
            <S d={circle(x, 98, 7)} w={0.8} o={0.7} />
            <S d={`M${x - 26} 236 H${x + 26}`} w={1} />
          </g>
        ))}
        {[92, 308].map((x) => (
          <g key={x}>
            <F d={rect(x - 5, 234, 10, 40)} />
            <S d={`M${x - 13} 286 L${x} 274 L${x + 13} 286 M${x - 9} 274 H${x + 9}`} w={1} />
          </g>
        ))}
        <S d="M18 286 H382" w={0.9} o={0.55} />
      </g>
    ),
    live: (
      <g>
        <Flame x={92} y={234} s={1.1} />
        <Flame x={308} y={234} s={1.1} dl={0.35} />
        <Stars points={[[150, 40, 3], [252, 46, 4]]} />
      </g>
    ),
  };
}

/** No religion — a music staff along the floor with notes. */
function NeutralSetting(): Piece {
  return {
    art: (
      <g>
        {[294, 300, 306, 312, 318].map((y, i) => (
          <S key={y} d={`M24 ${y} H376`} w={0.8} o={0.5} delay={1.6 + i * 0.05} />
        ))}
      </g>
    ),
    live: (
      <g>
        <StaffNotes notes={[[52, 309], [70, 303], [330, 297], [348, 309]]} />
        <Stars points={[[44, 60, 4], [356, 70, 5], [330, 170, 3], [70, 180, 3]]} />
      </g>
    ),
  };
}

/* ================================================================== */
/* Wedding subjects                                                    */
/* ================================================================== */

function HinduWedding(): Piece {
  const garland = quadPoints(222, 132, 238, 180, 254, 132, 9);
  return {
    art: (
      <g>
        {/* Homam */}
        <F d="M64 286 H118 L110 272 H72Z" />
        <S d="M70 272 H112" />
        {/* Groom */}
        <F d="M216 128 Q238 120 260 128 L284 286 L192 286Z" delay={0.2} />
        <S d="M194 276 H282" w={0.9} delay={0.6} />
        <S d="M222 132 Q248 186 274 244" w={1} delay={0.6} />
        <F d={rect(232, 110, 10, 20)} delay={0.3} />
        <F d={circle(237, 96, 18)} delay={0.3} />
        <S d="M219 92 Q220 72 237 72 Q254 72 255 92" w={1.3} delay={0.5} />
        <Dot x={237} y={86} r={1.6} />
        {garland.map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="2.4" fill="var(--panel)" stroke="currentColor" strokeWidth="0.9" />
        ))}
        {/* Bride */}
        <F d="M164 184 Q179 176 194 184 L228 286 L130 286Z" delay={0.4} />
        <S d="M192 184 Q206 236 214 286" w={1} delay={0.8} />
        <S d="M132 276 H226" w={0.9} delay={0.8} />
        <S d="M158 236 L150 286 M176 238 L174 286" w={0.8} o={0.6} delay={0.9} />
        <F d={rect(174, 166, 10, 18)} delay={0.5} />
        <F d={circle(179, 152, 17)} delay={0.5} />
        <S d="M162 152 Q162 132 179 132 Q196 132 196 152" w={1.3} delay={0.7} />
        <F d={circle(163, 141, 7)} delay={0.7} />
        {[135, 141, 147].map((y) => (
          <Dot key={y} x={156} y={y} r={1.6} />
        ))}
        <S d="M179 132 V139" w={0.9} />
        <Dot x={179} y={141} r={1.8} />
        <Dot x={179} y={148} r={1.3} />
        <S d="M173 158 Q179 162 185 158" w={0.9} o={0.8} delay={1} />
        {/* The thali thread being tied */}
        <S d="M168 174 Q178 194 190 174" w={1.6} delay={2.2} />
        {/* Groom's arms reaching to her neck */}
        <Limb d="M222 140 Q214 166 192 174" w={7} delay={1} />
        <Limb d="M254 146 Q238 184 199 181" w={7} delay={1.1} />
        <F d={circle(191, 174, 4)} delay={1.4} />
        <F d={circle(198, 181, 4)} delay={1.4} />
      </g>
    ),
    live: (
      <g>
        <Flame x={91} y={272} s={2.2} />
        <Flame x={84} y={272} s={1.3} dl={0.3} />
        <g transform="translate(179 187)">
          <circle className="anim-twinkle" style={{ animationDuration: "4s" }} r="2.6" fill="currentColor" />
        </g>
        <Fall count={12} />
      </g>
    ),
  };
}

function MuslimWedding(): Piece {
  return {
    art: (
      <g>
        {/* Groom in sherwani and kufi */}
        <F d="M210 142 Q234 134 258 142 L272 286 L196 286Z" delay={0.2} />
        <S d="M234 142 V286" w={0.8} o={0.6} delay={0.6} />
        {[160, 178, 196, 214].map((y) => (
          <Dot key={y} x={238} y={y} r={1.4} />
        ))}
        <F d={rect(229, 122, 10, 20)} delay={0.3} />
        <F d={circle(234, 108, 17)} delay={0.3} />
        <S d="M218 110 Q221 128 234 128 Q247 128 250 110" w={1.1} delay={0.6} />
        <F d="M216 98 Q218 82 234 82 Q250 82 252 98Z" delay={0.5} />
        <S d="M218 94 H250" w={0.8} o={0.7} />
        {/* Bride in gharara with dupatta */}
        <F d="M142 154 Q166 146 190 154 L212 286 L120 286Z" delay={0.3} />
        <S d="M122 276 H210" w={0.9} delay={0.7} />
        <S d="M132 236 H200" w={0.8} o={0.5} delay={0.8} />
        <F d="M142 126 Q142 92 166 90 Q190 92 190 126 L204 180 Q166 164 128 180Z" delay={0.4} />
        <S d="M142 126 Q142 92 166 90 Q190 92 190 126" w={1.8} delay={0.6} />
        <F d={circle(166, 124, 13)} delay={0.5} />
        <S d="M156 116 Q166 108 176 116" w={1} />
        <S d="M166 104 V112" w={0.8} />
        <Dot x={166} y={113} r={1.6} />
        <S d="M161 130 Q166 133 171 130" w={0.9} o={0.8} />
        {/* Hands joined */}
        <Limb d="M186 176 Q200 198 214 180" w={7} delay={1} />
        <F d={circle(200, 192, 4.5)} delay={1.2} />
        {/* Nikah-nama */}
        <F d={rect(152, 250, 96, 32)} delay={1.2} />
        <F d={rect(146, 247, 7, 38)} delay={1.3} />
        <F d={rect(247, 247, 7, 38)} delay={1.3} />
        <S d="M162 260 H238" w={0.7} o={0.5} delay={1.4} />
        <S d="M164 274 Q172 266 178 274 T192 274 Q200 268 206 276 T224 272" w={1.2} delay={2.4} />
        <S d="M226 276 L242 256" w={1.6} delay={2.2} />
      </g>
    ),
    live: <Fall count={10} />,
  };
}

function ChristianWedding(): Piece {
  return {
    art: (
      <g>
        {/* Bride with veil and bouquet */}
        <S d="M150 124 Q138 200 116 286" w={1} delay={0.6} />
        <S d="M157 128 Q151 206 134 286" w={0.8} o={0.6} delay={0.7} />
        <F d="M150 158 Q164 150 178 158 L216 286 L112 286Z" delay={0.2} />
        <S d="M150 158 L152 188 H176 L178 158" w={0.8} o={0.7} delay={0.6} />
        <S d="M140 222 L128 286 M164 200 V286 M188 222 L200 286" w={0.8} o={0.5} delay={0.8} />
        <F d={rect(159, 140, 10, 18)} delay={0.3} />
        <F d={circle(164, 124, 16)} delay={0.3} />
        <S d="M148 124 Q148 104 164 104 Q180 104 180 124" w={1.3} delay={0.5} />
        <S d="M150 110 Q164 98 178 110" w={1.4} delay={0.7} />
        <S d="M158 130 Q164 133 170 130" w={0.9} o={0.8} />
        <S d="M160 214 L164 238 L168 214" w={1} delay={1} />
        {[
          [154, 206],
          [164, 200],
          [174, 206],
          [164, 211],
        ].map(([x, y]) => (
          <F key={`${x}-${y}`} d={circle(x, y, 6)} delay={1.1} />
        ))}
        {/* Groom in suit */}
        <F d="M210 152 Q236 144 262 152 L272 286 L200 286Z" delay={0.2} />
        <S d="M226 152 L236 190 L246 152" w={1} delay={0.6} />
        <F d="M231 156 L236 160 L231 164Z M241 156 L236 160 L241 164Z" delay={0.7} />
        <S d="M236 190 V286" w={0.8} o={0.5} delay={0.8} />
        <F d={rect(231, 134, 10, 18)} delay={0.3} />
        <F d={circle(236, 118, 17)} delay={0.3} />
        <S d="M219 116 Q219 96 236 96 Q253 96 253 116" w={1.3} delay={0.5} />
        <S d="M230 124 Q236 127 242 124" w={0.9} o={0.8} />
        {/* Hands and rings */}
        <Limb d="M178 172 Q190 178 196 174" w={6} delay={1} />
        <Limb d="M216 170 Q208 178 204 174" w={6} delay={1} />
        <S d={circle(195, 164, 5)} w={1.2} delay={1.8} />
        <S d={circle(205, 164, 5)} w={1.2} delay={1.9} />
      </g>
    ),
    live: (
      <g>
        <Stars points={[[200, 146, 6]]} />
        <Fall count={10} />
      </g>
    ),
  };
}

/** No faith chosen — two flower garlands (varmala) crossing, with a heart. */
function GarlandsSubject(): Piece {
  const g1 = quadPoints(120, 60, 176, 270, 250, 60, 23);
  const g2 = quadPoints(150, 60, 224, 270, 280, 60, 23);
  return {
    art: (
      <g>
        {[g1, g2].map((pts, k) =>
          pts.map(([x, y], i) => <F key={`${k}-${i}`} d={circle(x, y, 4.2)} delay={0.1 * i + k * 0.4} w={1} />),
        )}
        <S d="M181 170 V196 M220 170 V196" w={1} delay={2} />
        <F d={leaf(181, 196, 12)} w={0.9} delay={2.2} />
        <F d={leaf(220, 196, 12)} w={0.9} delay={2.2} />
        <S d={heart(200, 132, 18)} w={1.4} delay={1.6} />
      </g>
    ),
    live: (
      <g>
        <Stars points={[[200, 104, 5], [158, 150, 3], [244, 150, 3]]} />
        <Fall count={8} />
      </g>
    ),
  };
}

/* ================================================================== */
/* Function subjects                                                   */
/* ================================================================== */

function EngagementSubject(): Piece {
  return {
    art: (
      <g>
        <F d={ellipse(200, 256, 112, 22)} />
        <S d={ellipse(200, 256, 98, 16)} w={0.8} o={0.6} delay={0.4} />
        {[-1, 1].map((side) => (
          <g key={side} transform={`translate(${200 + side * 74} 250) rotate(${side * 62})`}>
            <F d={leaf(0, -18, 34)} delay={0.6} />
            <S d="M0 -16 V14" w={0.6} o={0.7} delay={0.8} />
          </g>
        ))}
        <F d={heart(200, 214, 40)} delay={0.6} />
        <S d={heart(200, 214, 32)} w={0.7} o={0.5} delay={0.9} />
        <S d={circle(186, 176, 16)} w={2} delay={1.2} />
        <S d={circle(214, 176, 16)} w={2} delay={1.4} />
        <F d="M180 156 L186 146 L192 156 L186 162Z" delay={1.8} />
        {[124, 140, 260, 276].map((x) => (
          <F key={x} d={circle(x, 262, 5)} delay={1} />
        ))}
      </g>
    ),
    live: <Stars points={[[186, 136, 6], [236, 150, 4], [160, 160, 3]]} />,
  };
}

function BirthdaySubject(): Piece {
  const balloons: [number, number, number][] = [
    [146, 128, 0],
    [190, 108, 0.8],
    [234, 132, 1.6],
    [268, 168, 0.4],
  ];
  return {
    art: (
      <g>
        <F d={rect(130, 236, 56, 50)} />
        <F d={rect(126, 226, 64, 12)} delay={0.2} />
        <S d="M158 226 V286" w={1} delay={0.4} />
        <S d="M158 226 Q146 208 140 220 Q148 228 158 226 Q170 208 176 220 Q168 228 158 226" w={1} delay={0.6} />
        <F d={rect(198, 252, 46, 34)} delay={0.3} />
        <F d={rect(194, 244, 54, 10)} delay={0.4} />
        <S d="M221 244 V286" w={1} delay={0.6} />
        <S d="M221 244 Q212 232 208 240 Q214 246 221 244 Q230 232 234 240 Q228 246 221 244" w={1} delay={0.8} />
      </g>
    ),
    live: (
      <g>
        {balloons.map(([x, y, dl]) => (
          <Floaty key={x} x={x} y={y} dl={dl} dur={5}>
            <path d={`M0 24 Q${(158 - x) * 0.3} ${(226 - y) * 0.5} ${158 - x} ${226 - y}`} fill="none" stroke="currentColor" strokeWidth="0.8" />
            <path d={ellipse(0, 0, 17, 22)} fill="var(--panel)" stroke="currentColor" strokeWidth="1.2" />
            <path d="M-3 22 H3 L0 26Z" fill="currentColor" />
            <path d="M-8 -10 Q-10 -2 -7 4" fill="none" stroke="currentColor" strokeWidth="0.8" opacity="0.6" />
          </Floaty>
        ))}
        <Fall count={12} shape="confetti" />
      </g>
    ),
  };
}

function EarPiercingSubject(religion?: string): Piece {
  const jhumka = (
    <g>
      <circle r="3" fill="var(--panel)" stroke="currentColor" strokeWidth="1" />
      <path d="M0 3 V9" stroke="currentColor" strokeWidth="1" />
      <path d="M-9 20 Q0 4 9 20Z" fill="var(--panel)" stroke="currentColor" strokeWidth="1.1" />
      {[-6, -2, 2, 6].map((bx) => (
        <circle key={bx} cx={bx} cy="23" r="1.4" fill="currentColor" />
      ))}
    </g>
  );
  return {
    art: (
      <g>
        <F d={circle(146, 176, 13)} />
        <F d={circle(254, 176, 13)} />
        <F d={circle(200, 170, 60)} delay={0.2} />
        <S d="M168 118 Q180 98 200 108 Q206 92 222 102 Q232 108 230 120" w={1.3} delay={0.6} />
        <S d="M172 166 Q180 158 188 166 M212 166 Q220 158 228 166" w={1.4} delay={0.9} />
        <S d="M186 196 Q200 210 214 196" w={1.4} delay={1.1} />
        <S d="M162 184 Q168 188 174 184 M226 184 Q232 188 238 184" w={0.8} o={0.5} delay={1.2} />
        {religion === "hindu" && <Dot x={200} y={140} r={2.8} />}
        {(!religion || religion === "hindu") && <Dot x={232} y={150} r={3} />}
        <S d="M114 286 Q200 262 286 286 Q200 304 114 286Z" w={1.1} delay={1.4} />
        {[166, 188, 212, 234].map((x) => (
          <F key={x} d={circle(x, 281, 6)} delay={1.6} />
        ))}
      </g>
    ),
    live: (
      <g>
        <Sway x={146} y={188} dur={2.2}>
          {jhumka}
        </Sway>
        <Sway x={254} y={188} dl={0.4} dur={2.2}>
          {jhumka}
        </Sway>
        <Stars points={[[118, 160, 6], [282, 162, 6]]} />
      </g>
    ),
  };
}

function PubertySubject(religion?: string): Piece {
  return {
    art: (
      <g>
        <F d={rect(120, 278, 160, 10)} />
        <F d="M168 196 L232 196 L264 278 L136 278Z" delay={0.2} />
        <S d="M138 270 H262" w={0.9} delay={0.6} />
        <Limb d="M178 156 Q160 190 182 218" w={8} delay={0.4} />
        <Limb d="M222 156 Q240 190 218 218" w={8} delay={0.4} />
        <F d="M176 150 Q200 142 224 150 L232 200 L168 200Z" delay={0.3} />
        <F d="M222 150 Q200 182 172 200 L184 204 Q208 186 230 158Z" delay={0.5} />
        <F d={rect(195, 134, 10, 16)} delay={0.4} />
        <F d={circle(200, 118, 18)} delay={0.4} />
        <S d="M182 118 Q182 96 200 96 Q218 96 218 118" w={1.3} delay={0.6} />
        <Limb d="M216 112 Q232 140 226 196" w={6} delay={0.8} />
        {[126, 140, 154, 168, 182].map((y, i) => (
          <Dot key={y} x={i % 2 ? 231 : 226} y={y} r={1.8} />
        ))}
        {religion === "hindu" && <Dot x={200} y={112} r={1.6} />}
        <S d="M194 124 Q200 128 206 124" w={0.9} o={0.8} />
        <F d={ellipse(200, 226, 34, 8)} delay={1} />
      </g>
    ),
    live: (
      <g>
        <Diya x={200} y={222} s={1.1} />
        <Fall count={12} />
      </g>
    ),
  };
}

/** Paal kaaichal — milk boiling over on a hearth at the new home's threshold. */
function HouseWarmingSubject(): Piece {
  return {
    art: (
      <g>
        <S d="M112 286 V96 H288 V286" w={1} o={0.5} />
        <S d="M120 286 V104 H280 V286" w={0.7} o={0.35} />
        {Array.from({ length: 9 }, (_, i) => (
          <g key={i} transform={`translate(${128 + i * 18} 106)`}>
            <F d={leaf(0, 0, 16)} delay={0.6 + i * 0.05} w={0.9} />
          </g>
        ))}
        <F d={rect(146, 246, 108, 40)} delay={0.3} />
        <S d={roundArch(200, 286, 18, 268)} w={1} delay={0.5} />
        <S d="M150 256 H250" w={0.7} o={0.5} delay={0.6} />
        <F d="M164 246 Q154 204 180 190 H220 Q246 204 236 246Z" delay={0.6} />
        <F d={rect(178, 178, 44, 12)} delay={0.7} />
        <S d="M168 212 Q200 222 232 212" w={1} delay={0.9} />
        {[184, 200, 216].map((x) => (
          <g key={x} transform={`translate(${x} 180)`}>
            <F d={leaf(0, 0, 14)} w={0.8} delay={1} />
          </g>
        ))}
      </g>
    ),
    live: (
      <g>
        <g transform="translate(200 179)">
          <path className="anim-swell" d="M-24 0 Q-22 -16 -8 -12 Q0 -26 10 -13 Q22 -16 24 0Z" fill="var(--panel)" stroke="currentColor" strokeWidth="1.2" />
        </g>
        <Flame x={193} y={284} s={1.1} />
        <Flame x={207} y={284} s={0.9} dl={0.3} />
        <Diya x={132} y={284} />
        <Diya x={268} y={284} dl={0.4} />
      </g>
    ),
  };
}

function BabyShowerSubject(religion?: string): Piece {
  return {
    art: (
      <g>
        <F d="M118 286 Q120 210 146 186 L214 186 Q246 214 250 286Z" />
        <F d={ellipse(200, 236, 40, 36)} delay={0.3} />
        <S d="M150 186 Q170 240 140 286" w={1} delay={0.6} />
        <F d={rect(175, 160, 10, 16)} delay={0.2} />
        <F d={circle(180, 142, 20)} delay={0.2} />
        <S d="M160 142 Q160 118 180 118 Q200 118 200 142" w={1.3} delay={0.5} />
        <F d={circle(162, 128, 8)} delay={0.5} />
        {[120, 127, 134].map((y) => (
          <Dot key={y} x={154} y={y} r={1.6} />
        ))}
        {religion === "hindu" && <Dot x={180} y={136} r={1.5} />}
        <S d="M174 150 Q180 154 186 150" w={0.9} o={0.8} />
        <Limb d="M210 190 Q240 212 222 240" w={9} delay={0.8} />
      </g>
    ),
    live: (
      <g>
        <Sway x={232} y={208} dur={1.6}>
          {[0, 5, 10, 15].map((dy) => (
            <ellipse key={dy} cx="0" cy={dy} rx="8" ry="2.6" fill="none" stroke="currentColor" strokeWidth="1.3" />
          ))}
        </Sway>
        <Swing x={296} y={44} dur={3.6}>
          <path d="M0 0 L-18 70 M0 0 L18 70" stroke="currentColor" strokeWidth="0.9" fill="none" />
          <path d="M-24 70 Q0 104 24 70Z" fill="var(--panel)" stroke="currentColor" strokeWidth="1.2" />
          <circle cy="77" r="6" fill="var(--panel)" stroke="currentColor" strokeWidth="1" />
        </Swing>
        {[
          [92, 120, 0],
          [270, 160, 1.2],
          [110, 210, 2],
        ].map(([x, y, dl]) => (
          <Floaty key={x} x={x} y={y} dl={dl}>
            <path d={heart(0, 0, 7)} fill="none" stroke="currentColor" strokeWidth="1" />
          </Floaty>
        ))}
      </g>
    ),
  };
}

function FriendsSubject(): Piece {
  const friend = (x: number, flip: 1 | -1, longHair: boolean, d: number) => (
    <g>
      <F d={`M${x - 34} 286 Q${x - 30} 214 ${x} 206 Q${x + 30} 214 ${x + 34} 286Z`} delay={d} />
      <F d={rect(x - 5, 190, 10, 16)} delay={d} />
      <F d={circle(x, 172, 20)} delay={d} />
      <S d={`M${x - 20} 172 Q${x - 20} 150 ${x} 150 Q${x + 20} 150 ${x + 20} 172`} w={1.3} delay={d + 0.3} />
      {longHair && <S d={`M${x - 20} 170 Q${x - 26} 200 ${x - 16} 214`} w={1.3} delay={d + 0.4} />}
      <S d={`M${x - 6} 180 Q${x} 185 ${x + 6} 180`} w={0.9} o={0.8} delay={d + 0.5} />
      <Limb d={`M${x + 20 * flip} 222 Q${x + 34 * flip} 176 ${x + 44 * flip} 134`} w={8} delay={d + 0.6} />
    </g>
  );
  return {
    art: (
      <g>
        {friend(150, 1, true, 0)}
        {friend(250, -1, false, 0.2)}
        <F d="M178 116 H190 L188 136 H180Z" delay={1.2} />
        <F d="M210 116 H222 L220 136 H212Z" delay={1.2} />
      </g>
    ),
    live: (
      <g>
        <Stars points={[[200, 104, 9], [178, 96, 4], [224, 94, 5]]} />
        <Fall count={10} shape="confetti" />
      </g>
    ),
  };
}

/** Other functions — an invitation rising from its envelope. */
function InvitationSubject(): Piece {
  return {
    art: (
      <g>
        <F d={rect(120, 196, 160, 90)} />
        <S d="M120 196 L200 248 L280 196" w={1.1} delay={0.4} />
        <S d="M120 286 L184 238 M280 286 L216 238" w={0.9} o={0.7} delay={0.5} />
      </g>
    ),
    live: (
      <g>
        <Floaty x={0} y={0} dur={5}>
          <path d={rect(144, 70, 112, 140)} fill="var(--panel)" stroke="currentColor" strokeWidth="1.2" />
          <path d={rect(152, 78, 96, 124)} fill="none" stroke="currentColor" strokeWidth="0.7" opacity="0.6" />
          <path d="M176 112 H224 M184 124 H216" stroke="currentColor" strokeWidth="0.8" opacity="0.7" />
          <text x="200" y="166" textAnchor="middle" fontSize="28" fontStyle="italic" fontFamily="Georgia, serif" fill="currentColor">
            ♫
          </text>
        </Floaty>
        <path d="M120 200 H280 V286 H120Z" fill="var(--panel)" stroke="currentColor" strokeWidth="1.2" />
        <path d="M120 200 L200 248 L280 200" fill="none" stroke="currentColor" strokeWidth="1.1" />
        <path d="M120 286 L184 238 M280 286 L216 238" fill="none" stroke="currentColor" strokeWidth="0.9" opacity="0.7" />
        <circle cx="200" cy="246" r="11" fill="currentColor" />
        <Stars points={[[128, 92, 5], [276, 120, 4]]} />
      </g>
    ),
  };
}

/** Nothing selected — a fan of three invitations with a wax seal. */
function FannedCardsSubject(): Piece {
  return {
    art: (
      <g>
        {[-14, 0, 14].map((a, i) => (
          <g key={a} transform={`rotate(${a} 200 286)`}>
            <F d={rect(146, 96, 108, 150)} delay={i * 0.3} />
            <S d={rect(154, 104, 92, 134)} w={0.7} o={0.6} delay={i * 0.3 + 0.4} />
          </g>
        ))}
        <S d="M172 140 H228 M180 152 H220 M186 204 H214" w={0.8} o={0.7} delay={1.4} />
        <F d={circle(200, 178, 14)} delay={1.6} />
      </g>
    ),
    live: (
      <g>
        <text x="200" y="184" textAnchor="middle" fontSize="16" fontStyle="italic" fontFamily="Georgia, serif" fill="currentColor">
          M
        </text>
        <Stars points={[[130, 90, 5], [272, 100, 4], [282, 210, 3]]} />
      </g>
    ),
  };
}

/* ================================================================== */
/* Religion-only emblems                                               */
/* ================================================================== */

function HinduEmblem(): Piece {
  return {
    art: (
      <g>
        {[-48, -24, 0, 24, 48].map((a) => (
          <g key={a} transform={`rotate(${a} 200 176)`}>
            <F d={leaf(200, 176, -50)} delay={0.6} w={1} />
          </g>
        ))}
        <F d={ellipse(200, 150, 20, 24)} delay={0.8} />
        <S d="M190 132 Q200 126 210 132" w={0.8} o={0.7} delay={1} />
        <F d={rect(172, 172, 56, 14)} delay={0.4} />
        <F d="M168 186 Q150 246 200 264 Q250 246 232 186Z" delay={0.2} />
        <S d="M172 206 Q200 216 228 206" w={1.2} delay={0.9} />
        <S d={circle(200, 234, 8)} w={1} delay={1.1} />
        <S d="M194 234 H206 M200 228 V240" w={0.9} delay={1.2} />
      </g>
    ),
    live: (
      <g>
        <Diya x={130} y={282} s={1.3} />
        <Diya x={270} y={282} s={1.3} dl={0.3} />
        <Diya x={200} y={282} s={1.1} dl={0.6} />
      </g>
    ),
  };
}

function MuslimEmblem(): Piece {
  return {
    art: (
      <g>
        <S d={crescent(200, 124, 34)} w={1.6} />
        <S d={sparkle(232, 108, 9)} w={1.1} delay={1} />
        <F d={ellipse(200, 262, 64, 14)} delay={0.6} />
        <S d="M144 262 Q200 296 256 262" w={1} delay={0.8} />
        {[172, 188, 204, 220, 236].map((x, i) => (
          <F key={x} d={ellipse(x - 4, 254 - (i % 2) * 4, 6, 4)} delay={1 + i * 0.05} w={1} />
        ))}
      </g>
    ),
    live: <Stars points={[[150, 80, 4], [262, 160, 3], [142, 190, 3]]} />,
  };
}

function ChristianEmblem(): Piece {
  return {
    art: (
      <g>
        <S d="M200 64 V190 M170 98 H230" w={3} />
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i * Math.PI) / 6;
          return <S key={i} d={`M${200 + 40 * Math.cos(a)} ${112 + 40 * Math.sin(a)} L${200 + 54 * Math.cos(a)} ${112 + 54 * Math.sin(a)}`} w={0.8} o={0.6} delay={1 + i * 0.04} />;
        })}
        <F d={rect(132, 236, 136, 10)} delay={0.6} />
        <F d="M138 246 H262 V286 H138Z" delay={0.7} />
        <F d="M150 246 H250 L244 280 H156Z" delay={0.8} />
        <S d="M200 254 V272 M193 260 H207" w={1.2} delay={1.1} />
        <F d="M176 236 L200 228 L224 236Z" delay={1} />
        <S d="M200 228 V236" w={0.8} delay={1.2} />
      </g>
    ),
    live: (
      <g transform="translate(0 70)">
        <g className="anim-fly" style={{ animationDuration: "12s" }}>
          <path d="M0 6 Q10 2 20 4 Q26 0 32 2 L36 0 L33 5 Q28 10 18 10 Q8 11 0 6Z M12 5 Q14 -10 4 -18 Q18 -14 22 4Z" fill="var(--panel)" stroke="currentColor" strokeWidth="1" />
        </g>
      </g>
    ),
  };
}

/* ================================================================== */

export function settingFor(religion?: string): Piece {
  if (religion === "hindu") return HinduSetting();
  if (religion === "muslim") return MuslimSetting();
  if (religion === "christian") return ChristianSetting();
  return NeutralSetting();
}

export function subjectFor(religion?: string, fn?: string): Piece {
  if (fn === "marriage") {
    if (religion === "hindu") return HinduWedding();
    if (religion === "muslim") return MuslimWedding();
    if (religion === "christian") return ChristianWedding();
    return GarlandsSubject();
  }
  switch (fn) {
    case "engagement":
      return EngagementSubject();
    case "birthday":
      return BirthdaySubject();
    case "ear-piercing":
      return EarPiercingSubject(religion);
    case "puberty":
      return PubertySubject(religion);
    case "house-warming":
      return HouseWarmingSubject();
    case "baby-shower":
      return BabyShowerSubject(religion);
    case "friends":
      return FriendsSubject();
    case "other":
      return InvitationSubject();
  }
  if (religion === "hindu") return HinduEmblem();
  if (religion === "muslim") return MuslimEmblem();
  if (religion === "christian") return ChristianEmblem();
  return FannedCardsSubject();
}
