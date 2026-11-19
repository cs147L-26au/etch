import * as Location from "expo-location";
import { useCallback, useEffect, useState } from "react";
import { AppState, Linking } from "react-native";

/**
 * - checking: the app does not know yet.
 * - undetermined: the user has not answered the system prompt.
 * - granted: Etch can use the location while the app is open.
 * - denied: the user said no. If `canAskAgain` is false, only the Settings app can change it.
 */
export type LocationPermissionStatus = "checking" | "undetermined" | "granted" | "denied";

export type LocationPermission = {
  status: LocationPermissionStatus;
  /** iOS shows its prompt only once. After a "no", this is false and `request` opens Settings. */
  canAskAgain: boolean;
  /** Shows the system prompt if the system allows it, otherwise opens the Settings app. */
  request: () => Promise<LocationPermissionStatus>;
};

const statusOf = (response: Location.LocationPermissionResponse): LocationPermissionStatus => {
  if (response.granted) {
    return "granted";
  }

  return response.status === Location.PermissionStatus.UNDETERMINED ? "undetermined" : "denied";
};

/** Foreground ("while using the app") location permission, kept up to date. */
const useLocationPermission = (): LocationPermission => {
  const [status, setStatus] = useState<LocationPermissionStatus>("checking");
  const [canAskAgain, setCanAskAgain] = useState(true);

  const apply = useCallback((response: Location.LocationPermissionResponse) => {
    const next = statusOf(response);

    setStatus(next);
    setCanAskAgain(response.canAskAgain);

    return next;
  }, []);

  const check = useCallback(async () => {
    try {
      apply(await Location.getForegroundPermissionsAsync());
    } catch {
      setStatus("undetermined");
    }
  }, [apply]);

  useEffect(() => {
    void check();

    // The user can change the permission in Settings and come back.
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        void check();
      }
    });

    return () => subscription.remove();
  }, [check]);

  const request = useCallback(async (): Promise<LocationPermissionStatus> => {
    if (!canAskAgain && status === "denied") {
      await Linking.openSettings();

      return "denied";
    }

    try {
      return apply(await Location.requestForegroundPermissionsAsync());
    } catch {
      setStatus("denied");

      return "denied";
    }
  }, [apply, canAskAgain, status]);

  return { status, canAskAgain, request };
};

export default useLocationPermission;
