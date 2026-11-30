import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";

import { bouquetRepository } from "@/data";
import { sortBouquets } from "@/domain/bouquets";
import type { Bouquet } from "@/domain/types";
import { errorMessage } from "@/state/errors";

/**
 * The user's Created and Received bouquets (3.8, 3.10). Reloads each time the
 * Bouquets tab comes into view, so a canceled delivery shows as a draft at once.
 */
const useBouquetLists = () => {
  const [created, setCreated] = useState<Bouquet[]>([]);
  const [received, setReceived] = useState<Bouquet[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setError(null);

    try {
      const [mine, toMe] = await Promise.all([
        bouquetRepository.listCreated(),
        bouquetRepository.listReceived(),
      ]);

      setCreated(sortBouquets(mine));
      setReceived(sortBouquets(toMe));
    } catch (caught) {
      setError(errorMessage(caught, "Could not load your bouquets."));
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void reload();
    }, [reload]),
  );

  return { created, received, loading, error, reload };
};

export default useBouquetLists;
