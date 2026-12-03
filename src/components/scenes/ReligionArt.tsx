import { ChurchScene, GopuramScene, MosqueScene } from "./templeArt";

/* Religion tiles on the Collections page: each faith's place of worship as
 * foil-stamped line art on its tile colour, matching the invitation style. */

const TONES: Record<string, { bg: string; ink: string; name: string }> = {
  hindu: { bg: "from-navy to-navy-soft", ink: "text-peach", name: "temple gopuram" },
  muslim: { bg: "from-vermilion to-[#c43f12]", ink: "text-paper", name: "mosque" },
  christian: { bg: "from-peach-light to-peach", ink: "text-navy", name: "church" },
};

export function ReligionArt({ religion, label }: { religion: string; label: string }) {
  const tone = TONES[religion] ?? TONES.hindu;
  return (
    <div className={`absolute inset-0 bg-gradient-to-b ${tone.bg} ${tone.ink}`}>
      <svg
        viewBox="0 0 300 375"
        preserveAspectRatio="xMidYMid meet"
        className="scene absolute inset-0 h-full w-full transition-transform duration-700 group-hover:scale-[1.03]"
        role="img"
        aria-label={`${label} invitations — line drawing of a ${tone.name}`}
      >
        {religion === "hindu" && <GopuramScene />}
        {religion === "muslim" && <MosqueScene />}
        {religion === "christian" && <ChurchScene />}
      </svg>
    </div>
  );
}
