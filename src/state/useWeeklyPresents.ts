import { useCallback, useMemo } from "react";

import { isGrowing } from "@/domain/flowerLifecycle";
import { upcomingPresent, type WeeklyPresent, weeklyPresents } from "@/domain/weeklyPresents";
import type { LocalDate } from "@/domain/types";

import { useNow } from "./ClockProvider";
import { useFlowers } from "./FlowersProvider";

/**
 * The user's weekly presents, re-derived each minute so a present turns
 * "ready" right at Sunday 9:00 am. `open` blooms (unlocks) its flowers.
 */
const useWeeklyPresents = () => {
  const { flowers, loading, error, reload, bloom } = useFlowers();
  const now = useNow();

  const presents = useMemo(() => weeklyPresents(flowers, now), [flowers, now]);
  const upcoming = useMemo(() => upcomingPresent(presents, now), [presents, now]);
  const ready = presents.filter((present) => present.status === "ready");
  const opened = presents.filter((present) => present.status === "opened");

  const find = useCallback(
    (arrivesOn: LocalDate) =>
      presents.find((present) => present.arrivesOn === arrivesOn) ??
      (upcoming.arrivesOn === arrivesOn ? upcoming : null),
    [presents, upcoming],
  );

  /** Opens a present that has arrived. Does nothing before Sunday 9:00 am. */
  const open = useCallback(
    async (present: WeeklyPresent) => {
      if (now.getTime() < present.arrivesAt.getTime()) {
        return;
      }

      const locked = present.flowers.filter(isGrowing).map((flower) => flower.id);

      await bloom(locked, now.toISOString());
    },
    [bloom, now],
  );

  return { now, presents, upcoming, ready, opened, find, open, loading, error, reload };
};

export default useWeeklyPresents;
