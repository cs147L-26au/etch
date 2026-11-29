import { toLocalDate } from "./dates";
import { isGrowing, nextPresentAfter, presentArrivalFor } from "./flowerLifecycle";
import type { Flower, LocalDate, SpeciesId } from "./types";

/**
 * - growing: before Sunday 9:00 am. Its flowers are locked.
 * - ready: the present has arrived but the user has not opened it yet.
 * - opened: every flower in it has bloomed.
 */
export type WeeklyPresentStatus = "growing" | "ready" | "opened";

/**
 * The weekly present: every flower planted in one week, unlocked together on
 * Sunday at 9:00 am. Derived from the flowers' timestamps for now; the
 * `bouquets` table (kind 'weekly') replaces this grouping in task 3.
 */
export type WeeklyPresent = {
  /** The Sunday it arrives, "YYYY-MM-DD". Also its route param. */
  arrivesOn: LocalDate;
  arrivesAt: Date;
  /** Oldest first, the order they were planted. */
  flowers: Flower[];
  status: WeeklyPresentStatus;
};

export const presentStatus = (
  flowers: Flower[],
  arrivesAt: Date,
  now: Date,
): WeeklyPresentStatus => {
  if (flowers.length > 0 && !flowers.some(isGrowing)) {
    return "opened";
  }

  return now.getTime() < arrivesAt.getTime() ? "growing" : "ready";
};

const earthRadiusMiles = 3958.8;
const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

/**
 * About how far the user walked between the flowers of a week, in miles: the
 * straight-line distance from each planting spot to the next, in planting order.
 * Flowers planted without a place are skipped.
 */
export const walkedMiles = (flowers: Flower[]): number => {
  const spots = [...flowers]
    .sort((a, b) => a.plantedAt.localeCompare(b.plantedAt))
    .flatMap((flower) => (flower.coordinates ? [flower.coordinates] : []));
  let miles = 0;

  for (let index = 1; index < spots.length; index += 1) {
    const from = spots[index - 1];
    const to = spots[index];
    const dLat = toRadians(to.latitude - from.latitude);
    const dLon = toRadians(to.longitude - from.longitude);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRadians(from.latitude)) * Math.cos(toRadians(to.latitude)) * Math.sin(dLon / 2) ** 2;

    miles += 2 * earthRadiusMiles * Math.asin(Math.sqrt(a));
  }

  return miles;
};

/** Fewer flowers than this are given loose, on their stems; this many or more come wrapped. */
export const wrappedBouquetMinimum = 3;

/**
 * The flowers to draw in a bouquet. One or two flowers: exactly those, given loose
 * on their stems. Three or more: always `max` (a full wrapped bouquet, as in the
 * design), the week's most planted species first, repeated in turn.
 */
export const bouquetSpecies = (flowers: Flower[], max: number): SpeciesId[] => {
  const counts = new Map<SpeciesId, number>();

  for (const flower of flowers) {
    counts.set(flower.speciesId, (counts.get(flower.speciesId) ?? 0) + 1);
  }

  const kinds = [...counts.entries()].sort(([, a], [, b]) => b - a).map(([speciesId]) => speciesId);

  if (flowers.length < wrappedBouquetMinimum) {
    return flowers.map((flower) => flower.speciesId);
  }

  return Array.from({ length: max }, (_, index) => kinds[index % kinds.length]);
};

/** All weekly presents that hold at least one flower, newest first. */
export const weeklyPresents = (flowers: Flower[], now: Date): WeeklyPresent[] => {
  const byArrival = new Map<number, Flower[]>();

  for (const flower of flowers) {
    const key = presentArrivalFor(flower).getTime();

    byArrival.set(key, [...(byArrival.get(key) ?? []), flower]);
  }

  return [...byArrival.entries()]
    .sort(([a], [b]) => b - a)
    .map(([time, items]) => {
      const arrivesAt = new Date(time);
      const sorted = [...items].sort((a, b) => a.plantedAt.localeCompare(b.plantedAt));

      return {
        arrivesOn: toLocalDate(arrivesAt),
        arrivesAt,
        flowers: sorted,
        status: presentStatus(sorted, arrivesAt, now),
      };
    });
};

const weekMs = 7 * 24 * 60 * 60 * 1000;

/**
 * The opened bouquet from this past Sunday, if any: it stays "this week's bouquet"
 * until the next Sunday 9:00 am. Null after a week with no sketches.
 */
export const thisWeeksBouquet = (presents: WeeklyPresent[], now: Date): WeeklyPresent | null =>
  presents.find(
    (present) =>
      present.status === "opened" &&
      present.arrivesAt.getTime() <= now.getTime() &&
      now.getTime() - present.arrivesAt.getTime() < weekMs,
  ) ?? null;

/**
 * The present the user is planting for right now (arrives next Sunday 9:00 am).
 * It exists even with no flowers yet, so Home and Bouquets can count down to it.
 */
export const upcomingPresent = (presents: WeeklyPresent[], now: Date): WeeklyPresent => {
  const arrivesAt = nextPresentAfter(now);
  const flowers = presents.find((present) => present.arrivesAt.getTime() === arrivesAt.getTime())?.flowers ?? [];

  return {
    arrivesOn: toLocalDate(arrivesAt),
    arrivesAt,
    flowers,
    status: presentStatus(flowers, arrivesAt, now),
  };
};
