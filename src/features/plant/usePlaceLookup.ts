import * as Location from "expo-location";
import { useCallback, useRef, useState } from "react";

import { placeRepository } from "@/data";
import type { Coordinates } from "@/domain/types";
import { usePlaceSaving } from "@/state/PlaceSavingProvider";
import useLocationPermission, {
  type LocationPermissionStatus,
} from "@/state/useLocationPermission";

export type PlaceLookupStatus = "idle" | "locating" | "found" | "denied" | "failed" | "off";

/**
 * The permission as the camera screen sees it. "declined" means the user tapped
 * "Not now" in the explainer (O.5): the app does not ask again on this screen.
 * "off" means "Save sketch locations" is off in Settings: the app does not ask at all.
 */
export type CameraLocationPermission = LocationPermissionStatus | "declined" | "off";

export type PlaceLookup = {
  status: PlaceLookupStatus;
  permission: CameraLocationPermission;
  placeName: string | null;
  coordinates: Coordinates | null;
  /** Shows the system prompt (from the explainer's "Allow location"). */
  allow: () => Promise<void>;
  /** The explainer's "Not now". */
  decline: () => void;
  lookUp: () => Promise<void>;
  /**
   * The place, once the lookup started by `lookUp` is done (right away if none is
   * running). Gives up after `timeoutMs` and returns what is known by then.
   */
  waitForPlace: (timeoutMs: number) => Promise<FoundPlace>;
};

export type FoundPlace = { placeName: string | null; coordinates: Coordinates | null };

const nameOf = (address: Location.LocationGeocodedAddress | undefined): string | null =>
  address?.name ?? address?.street ?? address?.district ?? address?.city ?? null;

/**
 * Finds where the user is when they take the inspo photo: location
 * permission (only while using the app), current position, then a place
 * name. The name comes from map data when it knows the spot ("Lake Lagunita"),
 * else from the phone's reverse geocoding ("Stanford University"). A denied
 * permission, or "Save sketch locations" off in Settings, is not an error: the
 * flower is planted without a place.
 */
const usePlaceLookup = (): PlaceLookup => {
  const location = useLocationPermission();
  const placeSaving = usePlaceSaving();
  // Until the saved choice loads, act as if it is off, so the app never asks too early.
  const savingPlaces = placeSaving.ready && placeSaving.savePlaces;
  const [declined, setDeclined] = useState(false);
  const [status, setStatus] = useState<PlaceLookupStatus>("idle");
  const [placeName, setPlaceName] = useState<string | null>(null);
  const [coordinates, setCoordinates] = useState<Coordinates | null>(null);
  const inFlight = useRef(false);
  // The running lookup and what it has found so far, for waitForPlace.
  const pending = useRef<Promise<void> | null>(null);
  const found = useRef<FoundPlace>({ placeName: null, coordinates: null });
  const permission: CameraLocationPermission = !savingPlaces
    ? "off"
    : declined && location.status !== "granted"
      ? "declined"
      : location.status;

  const { request } = location;

  const allow = useCallback(async () => {
    // Only ask while the system can still show its prompt. Never jump to Settings from the camera.
    if (location.canAskAgain) {
      await request();
    }
  }, [location.canAskAgain, request]);

  const decline = useCallback(() => setDeclined(true), []);

  const lookUp = useCallback(async () => {
    // A second call while one runs waits for the same lookup.
    if (inFlight.current && pending.current) {
      return pending.current;
    }

    // "Save sketch locations" is off: plant without a place, and do not read the location.
    if (!savingPlaces) {
      setStatus("off");

      return;
    }

    inFlight.current = true;
    found.current = { placeName: null, coordinates: null };
    setStatus("locating");

    const run = (async () => {
      try {
        let current = location.status;

        // The explainer was not shown (for example the check was still running). Ask now.
        if (!declined && (current === "undetermined" || current === "checking") && location.canAskAgain) {
          current = await request();
        }

        if (current !== "granted") {
          setStatus("denied");

          return;
        }

        // High: about 10 m, so the name is the spot itself, not the campus around it.
        const position = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.High,
        });
        const spot = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        };

        setCoordinates(spot);
        found.current = { placeName: null, coordinates: spot };

        // Both lookups run at once. placeRepository never throws and gives up after a few seconds.
        const [mapName, geocodedName] = await Promise.all([
          placeRepository.nameAt(spot),
          Location.reverseGeocodeAsync(spot)
            .then(([address]) => nameOf(address))
            // Coordinates are enough to place the flower on the map.
            .catch(() => null),
        ]);

        setPlaceName(mapName ?? geocodedName);
        found.current = { placeName: mapName ?? geocodedName, coordinates: spot };

        setStatus("found");
      } catch {
        setStatus("failed");
      } finally {
        inFlight.current = false;
      }
    })();

    pending.current = run;

    return run;
  }, [declined, location.canAskAgain, location.status, request, savingPlaces]);

  const waitForPlace = useCallback(async (timeoutMs: number) => {
    if (inFlight.current && pending.current) {
      await Promise.race([
        pending.current,
        new Promise<void>((resolve) => setTimeout(resolve, timeoutMs)),
      ]);
    }

    return found.current;
  }, []);

  return { status, permission, placeName, coordinates, allow, decline, lookUp, waitForPlace };
};

export default usePlaceLookup;
