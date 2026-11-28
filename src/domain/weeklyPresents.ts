import { toLocalDate } from "./dates";
import { isGrowing, nextPresentAfter, presentArrivalFor } from "./flowerLifecycle";
import type { Flower, LocalDate } from "./types";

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
