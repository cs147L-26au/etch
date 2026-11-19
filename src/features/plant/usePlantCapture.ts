import { type CameraView, useCameraPermissions } from "expo-camera";
import * as ImagePicker from "expo-image-picker";
import { useCallback, useMemo, useRef, useState } from "react";

import type { CapturedPhoto } from "@/data";

export type CaptureSlotId = "artwork" | "inspo";

const slotOrder: CaptureSlotId[] = ["artwork", "inspo"];

type Slots = Record<CaptureSlotId, CapturedPhoto | null>;

const emptySlots: Slots = { artwork: null, inspo: null };

/**
 * The "Snap both" state (2.2 to 2.6): two photo slots, filled in order.
 * The active slot is the first empty one. Retaking a slot empties it, so it
 * becomes active again.
 */
const usePlantCapture = ({ onSlotFilled }: { onSlotFilled?: (slot: CaptureSlotId) => void } = {}) => {
  const cameraRef = useRef<CameraView>(null);
  const [cameraPermission, requestCameraPermission] = useCameraPermissions();
  const [slots, setSlots] = useState<Slots>(emptySlots);
  const [capturing, setCapturing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const activeSlot = useMemo(
    () => slotOrder.find((slot) => slots[slot] === null) ?? null,
    [slots],
  );

  const fill = useCallback(
    (slot: CaptureSlotId, photo: CapturedPhoto) => {
      setSlots((current) => ({ ...current, [slot]: photo }));
      onSlotFilled?.(slot);
    },
    [onSlotFilled],
  );

  const takePhoto = useCallback(async () => {
    if (!activeSlot || !cameraRef.current || capturing) {
      return;
    }

    setCapturing(true);
    setError(null);

    try {
      const picture = await cameraRef.current.takePictureAsync({ quality: 0.7 });

      fill(activeSlot, { uri: picture.uri, width: picture.width, height: picture.height });
    } catch {
      setError("The camera could not take a photo. Choose one from your library.");
    } finally {
      setCapturing(false);
    }
  }, [activeSlot, capturing, fill]);

  const pickFromLibrary = useCallback(async () => {
    if (!activeSlot) {
      return;
    }

    setError(null);

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        quality: 0.7,
      });
      const asset = result.canceled ? undefined : result.assets[0];

      if (asset) {
        fill(activeSlot, { uri: asset.uri, width: asset.width, height: asset.height });
      }
    } catch {
      setError("Could not open your photo library.");
    }
  }, [activeSlot, fill]);

  const retake = useCallback((slot: CaptureSlotId) => {
    setSlots((current) => ({ ...current, [slot]: null }));
  }, []);

  const retakeBoth = useCallback(() => setSlots(emptySlots), []);

  return {
    cameraRef,
    cameraPermission,
    requestCameraPermission,
    slots,
    activeSlot,
    isComplete: activeSlot === null,
    capturing,
    error,
    takePhoto,
    pickFromLibrary,
    retake,
    retakeBoth,
  };
};

export default usePlantCapture;
