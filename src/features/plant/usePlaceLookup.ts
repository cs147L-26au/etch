import * as Location from "expo-location";
import { useCallback, useRef, useState } from "react";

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
};

const nameOf = (address: Location.LocationGeocodedAddress | undefined): string | null =>
  address?.name ?? address?.street ?? address?.district ?? address?.city ?? null;

/**
 * Finds where the user is when they take the inspo photo: location
 * permission (only while using the app), current position, then a place
 * name from reverse geocoding. A denied permission, or "Save sketch locations" off in
 * Settings, is not an error: the flower is planted without a place.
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
    if (inFlight.current) {
      return;
    }

    // "Save sketch locations" is off: plant without a place, and do not read the location.
    if (!savingPlaces) {
      setStatus("off");

      return;
    }

    inFlight.current = true;
    setStatus("locating");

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

      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const found = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
      };

      setCoordinates(found);

      try {
        const [address] = await Location.reverseGeocodeAsync(found);

        setPlaceName(nameOf(address));
      } catch {
        // Coordinates are enough to place the flower on the map.
        setPlaceName(null);
      }

      setStatus("found");
    } catch {
      setStatus("failed");
    } finally {
      inFlight.current = false;
    }
  }, [declined, location.canAskAgain, location.status, request, savingPlaces]);

  return { status, permission, placeName, coordinates, allow, decline, lookUp };
};

export default usePlaceLookup;
