import { useCallback, useState } from "react";

import { useAuth } from "@/state/AuthProvider";
import { errorMessage } from "@/state/errors";

/**
 * Ends the tour ("Skip tour", "Go to Home"). The root layout then opens Home,
 * because the profile now has `tourFinishedAt`.
 */
const useFinishTour = () => {
  const { finishTour } = useAuth();
  const [finishing, setFinishing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const finish = useCallback(async () => {
    setFinishing(true);
    setError(null);

    try {
      await finishTour();
    } catch (caught) {
      setError(errorMessage(caught, "Could not end the tour. Try again."));
      setFinishing(false);
    }
  }, [finishTour]);

  return { finish, finishing, error };
};

export default useFinishTour;
