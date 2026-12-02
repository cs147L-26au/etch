import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";

import { bouquetRepository } from "@/data";
import { activeDelivery } from "@/domain/bouquets";
import type { Bouquet, BouquetId } from "@/domain/types";
import { errorMessage } from "@/state/errors";

/** One bouquet (3.9) and "Cancel delivery" (3.9b). Reloads each time the screen comes into view. */
const useBouquet = (id: BouquetId) => {
  const [bouquet, setBouquet] = useState<Bouquet | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setError(null);

    try {
      setBouquet(await bouquetRepository.get(id));
    } catch (caught) {
      setError(errorMessage(caught, "Could not load this bouquet."));
    } finally {
      setLoading(false);
    }
  }, [id]);

  // Reload on focus, so a reschedule or edit made in the composer shows at once.
  useFocusEffect(
    useCallback(() => {
      void reload();
    }, [reload]),
  );

  /** Cancels the active delivery; the bouquet becomes a draft. Throws on failure. */
  const cancelDelivery = useCallback(async () => {
    const delivery = bouquet ? activeDelivery(bouquet) : null;

    if (!delivery) {
      return;
    }

    await bouquetRepository.cancelDelivery(delivery.id);
    await reload();
  }, [bouquet, reload]);

  /** Moves the active delivery to a new time (Reschedule, 3.9). Throws on failure. */
  const reschedule = useCallback(
    async (at: Date) => {
      const delivery = bouquet ? activeDelivery(bouquet) : null;

      if (!delivery) {
        return;
      }

      await bouquetRepository.reschedule(delivery.id, at);
      await reload();
    },
    [bouquet, reload],
  );

  /** Renames who the active delivery went to. Throws on failure. */
  const relabel = useCallback(
    async (name: string) => {
      const delivery = bouquet ? activeDelivery(bouquet) : null;

      if (!delivery) {
        return;
      }

      await bouquetRepository.relabel(delivery.id, name);
      await reload();
    },
    [bouquet, reload],
  );

  return { bouquet, loading, error, reload, cancelDelivery, reschedule, relabel };
};

export default useBouquet;
