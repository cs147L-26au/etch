import * as Location from "expo-location";
import { useEffect, useRef, useState } from "react";

import type { Coordinates } from "@/domain/types";
import { usePlaceSaving } from "@/state/PlaceSavingProvider";
import useLocationPermission from "@/state/useLocationPermission";

/**
 * Location for the Sketches map. The first time the map shows, the app asks
 * for permission. With permission, it finds the user's position, so an empty
 * map opens where the user is. With "Save sketch locations" off in Settings, it does neither.
 */
const useMapLocation = (mapVisible: boolean) => {
  const permission = useLocationPermission();
  const placeSaving = usePlaceSaving();
  const savingPlaces = placeSaving.ready && placeSaving.savePlaces;
  const [userCoordinate, setUserCoordinate] = useState<Coordinates | null>(
    null,
  );
  const asked = useRef(false);
  const { status, request } = permission;

  useEffect(() => {
    if (
      savingPlaces &&
      mapVisible &&
      status === "undetermined" &&
      !asked.current
    ) {
      asked.current = true;
      void request();
    }
  }, [savingPlaces, mapVisible, status, request]);

  useEffect(() => {
    if (!savingPlaces || status !== "granted" || userCoordinate) {
      return;
    }

    let active = true;

    const locate = async () => {
      try {
        // The last known position is instant. A fresh fix can take a few seconds.
        const position =
          (await Location.getLastKnownPositionAsync()) ??
          (await Location.getCurrentPositionAsync({
            accuracy: Location.Accuracy.Balanced,
          }));

        if (active) {
          setUserCoordinate({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
        }
      } catch {
        // No position (for example a simulator with no location set): the map keeps its fallback.
      }
    };

    void locate();

    return () => {
      active = false;
    };
  }, [savingPlaces, status, userCoordinate]);

  return {
    permission,
    /** "Save sketch locations" is off in Settings. The map then shows a banner, not the permission card. */
    placesOff: placeSaving.ready && !placeSaving.savePlaces,
    setSavePlaces: placeSaving.setSavePlaces,
    userCoordinate: savingPlaces ? userCoordinate : null,
  };
};

export default useMapLocation;
