/**
 * Shown inside an arch tile when a collection has no cover and no card
 * images yet — a designed "invitation front" rather than an empty block.
 */
export function CollectionPlaceholder({
  name,
  index = 0,
}: {
  name: string;
  index?: number;
}) {
  // Alternate the tone so a row of empty collections doesn't look identical.
  const tones = [
    "from-navy to-navy-soft text-peach",
    "from-vermilion to-[#c43f12] text-paper",
    "from-peach-light to-peach text-navy",
  ];
  const tone = tones[index % tones.length];

  return (
    <div
      className={`absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-b ${tone}`}
    >
      {/* Inner arch frame, like a printed border */}
      <div className="absolute inset-3 rounded-t-full border border-current opacity-30" />

      <span className="font-display text-[5.5rem] italic leading-none opacity-90 md:text-[7rem]">
        {name.charAt(0)}
      </span>

      <div className="mt-6 w-1/2 opacity-40">
        <div
          className="w-full"
          style={{
            height: 29,
            backgroundImage:
              "repeating-linear-gradient(to bottom, currentColor 0, currentColor 1px, transparent 1px, transparent 7px)",
          }}
        />
      </div>

      <span className="mt-5 text-[10px] font-medium uppercase tracking-[0.3em] opacity-70">
        Designs arriving soon
      </span>
    </div>
  );
}
