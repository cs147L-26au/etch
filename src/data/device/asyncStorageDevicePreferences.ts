import AsyncStorage from "@react-native-async-storage/async-storage";

import type { DevicePreferencesRepository } from "../repositories";

const savePlacesKey = "etch.savePlaces";

export const createAsyncStorageDevicePreferences = (): DevicePreferencesRepository => ({
  async getSavePlaces() {
    // Nothing stored yet means the user never turned it off.
    return (await AsyncStorage.getItem(savePlacesKey)) !== "false";
  },
  async setSavePlaces(savePlaces) {
    await AsyncStorage.setItem(savePlacesKey, String(savePlaces));
  },
});
