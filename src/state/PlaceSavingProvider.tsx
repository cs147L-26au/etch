import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";

import { devicePreferences } from "@/data";

type PlaceSavingContextValue = {
  /** False until the saved choice has loaded. Do not ask for location before that. */
  ready: boolean;
  /** The Settings toggle: new flowers save where they were planted. */
  savePlaces: boolean;
  setSavePlaces: (savePlaces: boolean) => Promise<void>;
};

const PlaceSavingContext = createContext<PlaceSavingContextValue | null>(null);

/**
 * The "Save sketch locations" setting: whether new flowers save their place. It is the
 * user's choice for Etch, on top of the system permission: with it off, Etch does not
 * ask for, read or save the location.
 */
const PlaceSavingProvider = ({ children }: { children: ReactNode }) => {
  const [ready, setReady] = useState(false);
  const [savePlaces, setSavePlacesState] = useState(true);

  useEffect(() => {
    let active = true;

    devicePreferences
      .getSavePlaces()
      .then((saved) => active && setSavePlacesState(saved))
      // Storage failed: keep the default, so planting still works.
      .catch(() => undefined)
      .finally(() => active && setReady(true));

    return () => {
      active = false;
    };
  }, []);

  const setSavePlaces = useCallback(async (next: boolean) => {
    // Update the UI first. If saving fails, the choice still holds until the app restarts.
    setSavePlacesState(next);

    try {
      await devicePreferences.setSavePlaces(next);
    } catch {
      // Nothing else to do: the toggle already shows the choice.
    }
  }, []);

  const value = useMemo(
    () => ({ ready, savePlaces, setSavePlaces }),
    [ready, savePlaces, setSavePlaces],
  );

  return <PlaceSavingContext.Provider value={value}>{children}</PlaceSavingContext.Provider>;
};

export const usePlaceSaving = (): PlaceSavingContextValue => {
  const value = useContext(PlaceSavingContext);

  if (!value) {
    throw new Error("usePlaceSaving must be used inside PlaceSavingProvider.");
  }

  return value;
};

export default PlaceSavingProvider;
