import { Diya, Dot, F, FoilArt, Fall, Flame, Panel, type Piece, S, Stars, TONE, circle, ellipse, leaf, quadPoints, rect, roundArch } from "./line";

/* Portrait line-art tiles (300 × 400, ground at y = 330) for the homepage
 * "Find the right tune" section. Deliberately different drawings from the
 * designs page so no illustration appears twice. */

const FRAME = "M14 400 V150 A136 136 0 0 1 286 150 V400";

function Frame() {
  return (
    <g>
      <S d={FRAME} w={1} o={0.45} />
      <S d="M24 330 H276" w={0.9} o={0.55} delay={1.4} />
    </g>
  );
}

/** Marriage — a wedding mandapam: four pillars, a domed canopy, garlands and two seats. */
function Mandapam(): Piece {
  const swagL = quadPoints(70, 132, 110, 160, 150, 132, 9);
  const swagR = quadPoints(150, 132, 190, 160, 230, 132, 9);
  return {
    art: (
      <g>
        <Frame />
        {/* Canopy */}
        <S d="M58 128 Q150 40 242 128" w={1.4} delay={0.6} />
        <S d="M70 128 Q150 60 230 128" w={0.8} o={0.6} delay={0.7} />
        <S d="M150 84 V68" w={1.2} delay={1} />
        <F d={ellipse(150, 62, 5, 6)} delay={1.1} />
        <F d={rect(52, 126, 196, 10)} delay={0.4} />
        {/* Pillars */}
        {[68, 104, 196, 232].map((x, i) => (
          <g key={x}>
            <F d={rect(x - 6, 136, 12, 182)} delay={0.1 + i * 0.05} />
            <S d={`M${x - 9} 318 H${x + 9} M${x - 9} 142 H${x + 9}`} w={1} delay={0.5} />
            <S d={`M${x - 6} 200 H${x + 6} M${x - 6} 260 H${x + 6}`} w={0.7} o={0.6} delay={0.6} />
          </g>
        ))}
        <F d={rect(40, 318, 220, 12)} delay={0.3} />
        {/* Garland swags */}
        {[...swagL, ...swagR].map(([x, y], i) => (
          <F key={i} d={circle(x, y, 3.2)} w={0.8} delay={1 + i * 0.03} />
        ))}
        {/* Two wedding seats */}
        {[128, 172].map((x) => (
          <g key={x}>
            <F d={`M${x - 16} 318 V262 Q${x - 16} 236 ${x} 232 Q${x + 16} 236 ${x + 16} 262 V318Z`} delay={1.2} />
            <S d={`M${x - 16} 288 H${x + 16}`} w={0.8} delay={1.4} />
            <S d={roundArch(x, 286, 8, 256)} w={0.7} o={0.6} delay={1.5} />
          </g>
        ))}
      </g>
    ),
    live: (
      <g>
        <Diya x={42} y={344} />
        <Diya x={258} y={344} dl={0.4} />
        {[90, 150, 210].map((x, i) => (
          <g key={x} transform={`translate(${x} 136)`}>
            <g className="anim-sway" style={{ animationDelay: `${i * 0.3}s` }}>
              <path d="M0 0 V14" stroke="currentColor" strokeWidth="0.8" />
              <path d={leaf(0, 14, 12)} fill="var(--panel)" stroke="currentColor" strokeWidth="0.9" />
            </g>
          </g>
        ))}
        <Stars points={[[56, 72, 4], [246, 80, 5], [262, 200, 3]]} />
      </g>
    ),
  };
}

/** Engagement — an open ring box with a solitaire. */
function RingBox(): Piece {
  return {
    art: (
      <g>
        <Frame />
        {/* Lid (open, tilted back) */}
        <F d="M86 210 L104 120 H196 L214 210Z" delay={0.2} />
        <S d="M98 200 L112 132 H188 L202 200" w={0.8} o={0.6} delay={0.5} />
        {/* Box */}
        <F d="M80 214 H220 V300 H80Z" delay={0.3} />
        <F d="M76 300 H224 V318 H76Z" delay={0.4} />
        <S d="M80 236 H220" w={0.8} o={0.6} delay={0.6} />
        {/* Cushion slot */}
        <F d={ellipse(150, 232, 46, 12)} delay={0.7} />
        <S d="M150 222 V244" w={1} delay={0.9} />
        {/* Ring */}
        <S d={circle(150, 198, 24)} w={2.4} delay={1.1} />
        <S d={circle(150, 198, 19)} w={0.8} o={0.6} delay={1.2} />
        <F d="M140 172 L150 156 L160 172 L150 180Z" delay={1.5} />
        <S d="M140 172 H160 M145 172 L150 156 L155 172" w={0.7} o={0.7} delay={1.7} />
        <S d="M100 330 Q150 316 200 330" w={0.8} o={0.5} delay={1.3} />
      </g>
    ),
    live: (
      <g>
        <Stars points={[[150, 140, 8], [118, 156, 4], [184, 150, 5], [60, 96, 4], [244, 110, 4]]} />
        <Fall width={300} count={7} />
      </g>
    ),
  };
}

/** Birthday — a three-tier cake with candles on a stand. */
function Cake(): Piece {
  return {
    art: (
      <g>
        <Frame />
        <F d="M70 318 H230 L214 330 H86Z" delay={0.2} />
        <F d={rect(80, 262, 140, 56)} delay={0.3} />
        <S d="M80 272 Q92 286 104 272 Q116 286 128 272 Q140 286 152 272 Q164 286 176 272 Q188 286 200 272 Q212 286 220 272" w={1} delay={0.7} />
        <F d={rect(98, 216, 104, 46)} delay={0.4} />
        <S d="M98 226 Q110 238 122 226 Q134 238 146 226 Q158 238 170 226 Q182 238 194 226 Q200 232 202 226" w={1} delay={0.9} />
        <F d={rect(118, 180, 64, 36)} delay={0.5} />
        <S d="M118 188 Q128 198 138 188 Q148 198 158 188 Q168 198 178 188 Q180 192 182 188" w={1} delay={1.1} />
        {[96, 124, 152, 180, 204].map((x) => (
          <Dot key={x} x={x} y={300} r={2} />
        ))}
        {[134, 150, 166].map((x) => (
          <F key={x} d={rect(x - 3, 152, 6, 28)} delay={1.3} />
        ))}
      </g>
    ),
    live: (
      <g>
        {[134, 150, 166].map((x, i) => (
          <Flame key={x} x={x} y={152} s={1.1} dl={i * 0.2} />
        ))}
        <Fall width={300} count={10} shape="confetti" />
        <Stars points={[[60, 110, 4], [246, 120, 5]]} />
      </g>
    ),
  };
}

/** House warming — a new home with thoranam, lit windows and lamps at the door. */
function NewHome(): Piece {
  return {
    art: (
      <g>
        <Frame />
        <F d={rect(206, 110, 16, 56)} delay={0.1} />
        <F d="M60 182 L150 104 L240 182Z" delay={0.2} />
        <S d="M76 182 L150 118 L224 182" w={0.8} o={0.6} delay={0.6} />
        <F d={rect(72, 180, 156, 150)} delay={0.3} />
        {/* Door */}
        <F d={roundArch(150, 330, 22, 262)} delay={0.6} />
        <S d="M150 244 V330" w={0.8} o={0.7} delay={0.9} />
        <Dot x={142} y={292} r={1.6} />
        <Dot x={158} y={292} r={1.6} />
        {/* Windows */}
        {[100, 200].map((x) => (
          <g key={x}>
            <F d={rect(x - 14, 208, 28, 34)} delay={0.8} />
            <S d={`M${x} 208 V242 M${x - 14} 225 H${x + 14}`} w={0.8} delay={1} />
          </g>
        ))}
        {/* Steps & kolam */}
        <S d="M114 330 H186 M120 336 H180" w={1} delay={1.1} />
        {[118, 150, 182].map((x) => (
          <S key={x} d={`M${x - 12} 352 Q${x} 340 ${x + 12} 352 Q${x} 364 ${x - 12} 352Z`} w={0.8} o={0.6} delay={1.6} />
        ))}
      </g>
    ),
    live: (
      <g>
        {[122, 136, 150, 164, 178].map((x, i) => (
          <g key={x} transform={`translate(${x} 242)`}>
            <g className="anim-sway" style={{ animationDelay: `${i * 0.2}s` }}>
              <path d={leaf(0, 0, 13)} fill="var(--panel)" stroke="currentColor" strokeWidth="0.9" />
            </g>
          </g>
        ))}
        {[100, 200].map((x, i) => (
          <circle key={x} cx={x} cy={225} r="12" fill="currentColor" opacity="0.18" className="anim-twinkle" style={{ animationDelay: `${i}s`, animationDuration: "3.6s" }} />
        ))}
        <Diya x={100} y={330} />
        <Diya x={200} y={330} dl={0.4} />
        <g transform="translate(214 104)">
          <g className="anim-float" style={{ animationDuration: "5s" }}>
            <path d="M0 0 Q-6 -10 0 -20 Q6 -30 0 -40" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.5" />
          </g>
        </g>
        <Stars points={[[52, 92, 4], [252, 72, 5]]} />
      </g>
    ),
  };
}

const HOME_SCENES: Record<string, { piece: () => Piece; tone: keyof typeof TONE; label: string }> = {
  marriage: { piece: Mandapam, tone: "navy", label: "a wedding mandapam with two seats and garlands" },
  engagement: { piece: RingBox, tone: "vermilion", label: "an open ring box with a solitaire ring" },
  birthday: { piece: Cake, tone: "peach", label: "a three-tier birthday cake with candles" },
  "house-warming": { piece: NewHome, tone: "navy", label: "a new home with lamps at the door" },
};

export function hasHomeOccasionArt(slug: string) {
  return slug in HOME_SCENES;
}

export function HomeOccasionArt({ slug, name }: { slug: string; name: string }) {
  const scene = HOME_SCENES[slug];
  if (!scene) return null;
  const { art, live } = scene.piece();
  const tone = TONE[scene.tone];
  return (
    <Panel
      bg={tone.bg}
      ink={tone.ink}
      viewBox="0 0 300 400"
      label={`${name} invitations — line drawing of ${scene.label}`}
      className="absolute inset-0 h-full w-full transition-transform duration-700 group-hover:scale-[1.03]"
    >
      <FoilArt id={`home-${slug}`} art={art} live={live} width={300} height={400} />
    </Panel>
  );
}
