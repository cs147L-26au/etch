// Copy the composer writes for the user: suggested notes, place names, the share message.
import type { Flower } from "@/domain/types";

/** Places of the picked flowers, in order, without repeats ("Stow Lake, Twin Peaks"). */
export const placeNames = (flowers: Flower[]): string[] => [
  ...new Set(flowers.map((flower) => flower.placeName).filter((name): name is string => Boolean(name))),
];

/**
 * Ideas for "Suggest a note" (3.3). Shown under the note for the user to copy
 * or retype, never written into the note for them. Each tap shows the next one.
 */
export const noteIdeas = [
  "Saw these and thought of you.",
  "A few little things that caught my eye this week.",
  "Drew these on my walks. Hope they make you smile.",
  "Nothing fancy, just some things I noticed.",
  "A small bouquet, just because.",
  "These made my day a little brighter. Passing them on.",
  "I slowed down this week and drew what I saw.",
  "For you, from the places I wandered.",
  "Not perfect, but made with you in mind.",
  "Some tiny moments I wanted to share with you.",
];

/** A title from the places, for a bouquet the user has not named. */
export const suggestedTitle = (flowers: Flower[]): string => {
  const [first] = placeNames(flowers);

  return first ? `Sketches from ${first}` : "A few sketches";
};
