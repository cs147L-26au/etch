// Copy the composer writes for the user: suggested notes, place names, the share message.
import type { Flower } from "@/domain/types";

/** Places of the picked flowers, in order, without repeats ("Stow Lake, Twin Peaks"). */
export const placeNames = (flowers: Flower[]): string[] => [
  ...new Set(flowers.map((flower) => flower.placeName).filter((name): name is string => Boolean(name))),
];

const listOf = (items: string[]): string =>
  items.length <= 1 ? (items[0] ?? "") : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;

/** "3 sketches from Stow Lake and Twin Peaks." (Suggest a note, 3.3) */
export const suggestedNote = (flowers: Flower[]): string => {
  const count = `${flowers.length} ${flowers.length === 1 ? "sketch" : "sketches"}`;
  const places = placeNames(flowers);

  return places.length > 0
    ? `Look what I found. ${count} from ${listOf(places.slice(0, 3))}.`
    : `Look what I found. ${count} I drew for you.`;
};

/** A title from the places, for a bouquet the user has not named. */
export const suggestedTitle = (flowers: Flower[]): string => {
  const [first] = placeNames(flowers);

  return first ? `Sketches from ${first}` : "A few sketches";
};

/** The link a recipient opens. The page for people without the app comes later (3.17). */
export const shareLink = (shareToken: string): string => `https://etch.app/b/${shareToken}`;

/** "I made you a bouquet: Saturday at the lake. https://etch.app/b/…" */
export const shareMessage = (title: string, shareToken: string): string =>
  `I made you a bouquet: ${title}. ${shareLink(shareToken)}`;
