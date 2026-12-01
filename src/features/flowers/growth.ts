import { presentArrivalFor, presentWeekStart } from "@/domain/flowerLifecycle";
import type { Flower } from "@/domain/types";
import { formatPresentTime } from "@/ui/format";

/**
 * When a locked flower unlocks. The lock runs over the present's week (Sunday 9:00 am
 * to Sunday 9:00 am), so every bud of one week shows the same progress and countdown.
 */
export const bloomTiming = (flower: Flower, now: Date) => {
  const unlocksAt = presentArrivalFor(flower);

  return {
    lockedSince: presentWeekStart(unlocksAt),
    unlocksAt,
    /** "Sunday at 9:00 am" */
    label: formatPresentTime(unlocksAt),
    arrived: now.getTime() >= unlocksAt.getTime(),
  };
};
