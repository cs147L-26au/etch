import { useMemo } from "react";

import { localDateOf } from "@/domain/dates";
import type { Flower, LocalDate } from "@/domain/types";
import { formatDayHeading } from "@/ui/format";

export type FlowerSection = {
  day: LocalDate;
  title: string;
  data: Flower[];
};

/** Flowers grouped by planting day, newest day first (2.9). Input must be newest first. */
const useFlowerSections = (flowers: Flower[], today: LocalDate): FlowerSection[] =>
  useMemo(() => {
    const sections: FlowerSection[] = [];

    for (const flower of flowers) {
      const day = localDateOf(flower.plantedAt);
      const last = sections[sections.length - 1];

      if (last && last.day === day) {
        last.data.push(flower);
      } else {
        sections.push({ day, title: formatDayHeading(day, today), data: [flower] });
      }
    }

    return sections;
  }, [flowers, today]);

export default useFlowerSections;
