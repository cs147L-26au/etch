import { walkedMiles, type WeeklyPresent } from "@/domain/weeklyPresents";

// UI copy for a weekly present (3.10, 3.12, 3.12b).

const pieces = (count: number) => `${count} ${count === 1 ? "piece" : "pieces"}`;

/** The short note on the bouquet's tag: "Good job this week! You drew 4 pieces." */
export const noteTeaser = (present: WeeklyPresent): string =>
  `Good job this week! You drew ${pieces(present.flowers.length)}.`;

/**
 * The note Etch writes to the user (3.12b). It adds how far they walked
 * between their sketches, when the week has at least two planting spots.
 */
export const noteBody = (present: WeeklyPresent): string => {
  const miles = walkedMiles(present.flowers);
  const walked = miles >= 0.1 ? ` and walked ${miles.toFixed(1)} miles to find them` : "";

  return `Good job this week! You drew ${pieces(present.flowers.length)}${walked}.`;
};
