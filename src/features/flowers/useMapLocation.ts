import * as Location from "expo-location";
import { useEffect, useRef, useState } from "react";

import type { Coordinates } from "@/domain/types";
import useLocationPermission from "@/state/useLocationPermission";

/**
 * Location for the Sketches map. The first time the map shows, the app asks
 * for permission. With permission, it finds the user's position, so an empty
 * map opens where the user is.
 */
const useMapLocation = (mapVisible: boolean) => {
  const permission = useLocationPermission();
  const [userCoordinate, setUserCoordinate] = useState<Coordinates | null>(null);
  const asked = useRef(false);
  const { status, request } = permission;

  useEffect(() => {
    if (mapVisible && status === "undetermined" && !asked.current) {
      asked.current = true;
      void request();
    }
  }, [mapVisible, status, request]);

  useEffect(() => {
    if (status !== "granted" || userCoordinate) {
      return;
    }

    let active = true;

    const locate = async () => {
      try {
        // The last known position is instant. A fresh fix can take a few seconds.
        const position =
          (await Location.getLastKnownPositionAsync()) ??
          (await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }));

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
  }, [status, userCoordinate]);

  return { permission, userCoordinate };
};

export default useMapLocation;
