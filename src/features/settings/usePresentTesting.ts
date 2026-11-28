import { useState } from "react";

import { nextPresentAfter } from "@/domain/flowerLifecycle";
import { useClock, useNow } from "@/state/ClockProvider";
import { errorMessage } from "@/state/errors";
import { useFlowers } from "@/state/FlowersProvider";

/**
 * Dev builds only: move the app clock to just before or after the next weekly
 * present (Sunday 9:00 am), and lock bloomed sketches again, to test the lock
 * and the countdown without waiting for Sunday.
 */
const usePresentTesting = () => {
  const { offsetMs, setOffsetMs } = useClock();
  const { flowers, unbloom } = useFlowers();
  const now = useNow();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const bloomedIds = flowers.filter((flower) => flower.bloomedAt !== null).map((flower) => flower.id);

  /** Sets the app clock to `msBefore` before the next present (negative: after it). */
  const jumpTo = (msBefore: number) => {
    // Read the clock fresh: `now` only ticks each minute.
    const current = Date.now() + offsetMs;
    const target = nextPresentAfter(new Date(current)).getTime() - msBefore;

    setOffsetMs(target - Date.now());
  };

  const relockAll = async () => {
    setBusy(true);
    setError(null);

    try {
      await unbloom(bloomedIds);
    } catch (caught) {
      setError(errorMessage(caught, "Could not lock the sketches again."));
    } finally {
      setBusy(false);
    }
  };

  return {
    now,
    shifted: offsetMs !== 0,
    bloomedCount: bloomedIds.length,
    jumpToJustBefore: () => jumpTo(15 * 1000),
    jumpToPresent: () => jumpTo(-1000),
    backToRealTime: () => setOffsetMs(0),
    relockAll,
    busy,
    error,
  };
};

export default usePresentTesting;
