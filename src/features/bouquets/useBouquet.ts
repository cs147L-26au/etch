import { useCallback, useEffect, useState } from "react";

import { bouquetRepository } from "@/data";
import { activeDelivery } from "@/domain/bouquets";
import type { Bouquet, BouquetId } from "@/domain/types";
import { errorMessage } from "@/state/errors";

/** One bouquet (3.9) and "Cancel delivery" (3.9b). */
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

  useEffect(() => {
    void reload();
  }, [reload]);

  /** Cancels the active delivery; the bouquet becomes a draft. Throws on failure. */
  const cancelDelivery = useCallback(async () => {
    const delivery = bouquet ? activeDelivery(bouquet) : null;

    if (!delivery) {
      return;
    }

    await bouquetRepository.cancelDelivery(delivery.id);
    await reload();
  }, [bouquet, reload]);

  return { bouquet, loading, error, reload, cancelDelivery };
};

export default useBouquet;
