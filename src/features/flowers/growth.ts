import { daysBetween, localDateOf } from "@/domain/dates";
import { bloomsOn } from "@/domain/flowerLifecycle";
import type { Flower, LocalDate } from "@/domain/types";
import { formatDaysAhead, formatWeekday } from "@/ui/format";

/** How far a growing flower is toward its bloom, 0 to 1 (2.8b progress bar). */
export const growthProgress = (flower: Flower, today: LocalDate): number => {
  const plantedOn = localDateOf(flower.plantedAt);
  const total = Math.max(1, daysBetween(plantedOn, bloomsOn(plantedOn)));

  return Math.min(1, Math.max(0.08, daysBetween(plantedOn, today) / total));
};

/** "Sunday" and "in 5 days" for a growing flower. */
export const bloomTiming = (flower: Flower, today: LocalDate) => {
  const bloomDay = bloomsOn(localDateOf(flower.plantedAt));

  return {
    weekday: formatWeekday(bloomDay),
    inDays: formatDaysAhead(daysBetween(today, bloomDay)),
  };
};
