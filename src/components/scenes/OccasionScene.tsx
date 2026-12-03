import { functionBySlug, religionBySlug } from "@/lib/taxonomy";
import { FoilArt, Panel, TONE } from "./line";
import { settingFor, subjectFor } from "./occasionLine";

const WEDDING_CAPTIONS: Record<string, string> = {
  hindu: "Mangalya dharanam — the sacred thali is tied",
  muslim: "Nikah — a promise sealed with blessings",
  christian: "Holy matrimony — rings, vows and wedding bells",
};

const FUNCTION_CAPTIONS: Record<string, string> = {
  engagement: "Two rings, one promise",
  marriage: "Two families, one celebration",
  birthday: "Balloons, gifts and good wishes",
  "ear-piercing": "Little jhumkas, big blessings",
  puberty: "A coming-of-age celebration",
  "house-warming": "Paal kaaichal — blessings for a new home",
  "baby-shower": "Bangles, blessings and a little one on the way",
  friends: "For the friends who feel like family",
  other: "Whatever you're celebrating, we'll set the tune",
};

const RELIGION_CAPTIONS: Record<string, string> = {
  hindu: "Kalash, diyas and auspicious beginnings",
  muslim: "Crescent moon and celebration",
  christian: "Grace, light and blessings",
};

const RELIGION_TONE: Record<string, keyof typeof TONE> = {
  hindu: "navy",
  muslim: "vermilion",
  christian: "peach",
};

export function sceneCaption(religion?: string, fn?: string) {
  if (fn === "marriage" && religion) return WEDDING_CAPTIONS[religion];
  if (fn) return FUNCTION_CAPTIONS[fn];
  if (religion) return RELIGION_CAPTIONS[religion];
  return "Every celebration has a melody";
}

/**
 * Foil line-art illustration for the current religion + function filter:
 * the religion sets the architecture and colour, the function sets the
 * subject. Keyed so the sketch-in replays whenever the filter changes.
 */
export function OccasionScene({ religion, fn }: { religion?: string; fn?: string }) {
  const label = [functionBySlug(fn)?.label, religionBySlug(religion)?.label].filter(Boolean).join(", ");
  const tone = TONE[RELIGION_TONE[religion ?? ""] ?? "paper"];
  const setting = settingFor(religion);
  const subject = subjectFor(religion, fn);
  const key = `${religion ?? "any"}-${fn ?? "any"}`;
  // The Hindu mandapam's beam and thoranam hang low, so its subjects are
  // scaled down around the floor line to sit clear beneath them.
  const fit = religion === "hindu" ? "translate(200 286) scale(0.8) translate(-200 -286)" : undefined;

  return (
    <figure className="relative">
      <div className="relative overflow-hidden ring-1 ring-navy/10" style={{ borderRadius: "50% 50% 0 0 / 26% 26% 0 0", backgroundColor: tone.bg }}>
        <Panel
          sceneKey={key}
          bg={tone.bg}
          ink={tone.ink}
          viewBox="0 0 400 320"
          label={`Illustration: ${label || "invitations"} — ${sceneCaption(religion, fn)}`}
          className="block h-auto w-full"
        >
          <FoilArt
            id={`oc-${key}`}
            width={400}
            height={320}
            art={
              <>
                {setting.art}
                <g transform={fit}>{subject.art}</g>
              </>
            }
            live={
              <>
                {setting.live}
                <g transform={fit}>{subject.live}</g>
              </>
            }
          />
        </Panel>
      </div>
      <figcaption className="mt-2 text-center font-display text-sm italic text-navy/70">
        {sceneCaption(religion, fn)}
      </figcaption>
    </figure>
  );
}
