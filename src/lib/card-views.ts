/** Names for each position in a card's image carousel. */
const VIEW_LABELS = ["Front", "Back", "Dimensions"];

export function viewLabel(position: number): string {
  return VIEW_LABELS[position] ?? `View ${position + 1}`;
}
