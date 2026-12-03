import { useFocusEffect } from "expo-router";
import { useCallback, useMemo, useState } from "react";

import { bouquetRepository } from "@/data";
import { isWaitingGiftToSelf, sortBouquets } from "@/domain/bouquets";
import type { Bouquet } from "@/domain/types";

import { useNow } from "./ClockProvider";

/**
 * Bouquets the user sent to themselves that have arrived and wait to be opened,
 * oldest first. Rechecks each minute (a scheduled one arrives on time) and each
 * time the screen comes into view. Errors leave the list empty: Home stays usable.
 */
const useGiftsToSelf = () => {
  const now = useNow();
  const [created, setCreated] = useState<Bouquet[]>([]);

  useFocusEffect(
    useCallback(() => {
      bouquetRepository
        .listCreated()
        .then(setCreated)
        .catch(() => setCreated([]));
    }, []),
  );

  return useMemo(
    () => sortBouquets(created.filter((bouquet) => isWaitingGiftToSelf(bouquet, now))).reverse(),
    [created, now],
  );
};

export default useGiftsToSelf;
