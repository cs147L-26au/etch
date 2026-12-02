import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useCallback, useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { getPrompt } from "@/domain/catalog";
import { speciesForPrompt } from "@/domain/flowerLifecycle";
import type { FlowerId, SeedId } from "@/domain/types";
import { errorMessage } from "@/state/errors";
import { useFlowers } from "@/state/FlowersProvider";
import { usePlaceSaving } from "@/state/PlaceSavingProvider";
import { useTodaySeedPacket } from "@/state/SeedPacketProvider";
import { CloseIcon } from "@/ui/icons";
import MonoLabel from "@/ui/MonoLabel";
import { colors, maxScale, minTouchTarget, spacing, textStyles } from "@/theme";

import CameraStage from "./components/CameraStage";
import CaptureSlot, { type CaptureSlotState } from "./components/CaptureSlot";
import PermissionSheet, { type PermissionKind } from "./components/PermissionSheet";
import PlantActions from "./components/PlantActions";
import PlantingOverlay from "./components/PlantingOverlay";
import usePlaceLookup, { type PlaceLookup } from "./usePlaceLookup";
import usePlantCapture, { type CaptureSlotId } from "./usePlantCapture";

/** The onboarding tour shows the camera as one of its steps (O.4, O.5). */
export type PlantTourStep = {
  /** "End tour" in the top bar. */
  onSkip: () => void;
};

type PlantScreenProps = {
  /** The seed this flower grows from. Null plants a flower with no seed. */
  seedId: SeedId | null;
  tour?: PlantTourStep;
  /** Where to go after planting. By default: the Sketches map with the new flower. */
  onPlanted?: (flowerId: FlowerId) => void;
};

const placeFootnote = (place: PlaceLookup): string | null => {
  switch (place.status) {
    case "locating":
      return "Finding the place";
    case "found":
      return place.placeName ? `${place.placeName} saved` : "Place saved";
    case "denied":
    case "failed":
      return "Place not saved";
    case "off":
      return "Sketch locations are off";
    case "idle":
      if (place.permission === "off") {
        return "Sketch locations are off";
      }

      return place.permission === "declined" ? "Place not saved" : null;
    default:
      return null;
  }
};

/** "Plant sketch": snap the artwork, then what inspired it (2.2 to 2.6). */
// How long "Plant sketch" waits for the place before it plants without one.
const placeWaitMs = 10_000;

const PlantScreen = ({ seedId, tour, onPlanted }: PlantScreenProps) => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { seeds } = useTodaySeedPacket();
  const { plant } = useFlowers();
  const place = usePlaceLookup();
  // Planting: first "locating" (waiting for the place, if it is still being found), then "saving".
  const [planting, setPlanting] = useState<"locating" | "saving" | null>(null);
  const [plantError, setPlantError] = useState<string | null>(null);

  const { lookUp } = place;
  const onSlotFilled = useCallback(
    (slot: CaptureSlotId) => {
      if (slot === "inspo") {
        void lookUp();
      }
    },
    [lookUp],
  );
  const capture = usePlantCapture({ onSlotFilled });
  const { cameraPermission, requestCameraPermission } = capture;

  // Before the camera opens: explain the camera, then the location, each before
  // its system prompt (O.4, O.5). "Not now" skips the system prompt, and Etch
  // treats that permission as off.
  const [permissionSheet, setPermissionSheet] = useState<PermissionKind | null>(null);
  const sheetShown = useRef(false);
  // Location reads as "off" until the "Save sketch locations" choice loads, so wait for it.
  const { ready: placeSavingReady } = usePlaceSaving();
  const needsCamera =
    cameraPermission !== null &&
    cameraPermission.status === "undetermined" &&
    cameraPermission.canAskAgain;
  const needsLocation = place.permission === "undetermined";
  const afterCamera = (): PermissionKind | null => (needsLocation ? "location" : null);

  // Opens once, when both permissions are known. With "Save sketch locations" off,
  // only the camera is asked.
  useEffect(() => {
    if (
      sheetShown.current ||
      cameraPermission === null ||
      !placeSavingReady ||
      place.permission === "checking"
    ) {
      return;
    }

    sheetShown.current = true;
    setPermissionSheet(needsCamera ? "camera" : needsLocation ? "location" : null);
  }, [cameraPermission, placeSavingReady, place.permission, needsCamera, needsLocation]);

  const allowPermission = async () => {
    if (permissionSheet === "camera") {
      await requestCameraPermission();
      setPermissionSheet(afterCamera());

      return;
    }

    await place.allow();
    setPermissionSheet(null);
  };

  const skipPermission = () => {
    if (permissionSheet === "camera") {
      setPermissionSheet(afterCamera());

      return;
    }

    place.decline();
    setPermissionSheet(null);
  };

  const seed = seeds.find((item) => item.id === seedId) ?? null;
  const prompt = seed ? getPrompt(seed.promptId) : undefined;

  const slotState = (slot: CaptureSlotId): CaptureSlotState => {
    if (capture.slots[slot]) {
      return "taken";
    }

    return capture.activeSlot === slot ? "active" : "waiting";
  };

  const camera = (
    <CameraStage
      cameraRef={capture.cameraRef}
      permission={cameraPermission}
      onTurnOn={() => setPermissionSheet("camera")}
    />
  );

  const handlePlant = async () => {
    const { artwork, inspo } = capture.slots;

    if (!artwork || !inspo) {
      return;
    }

    setPlantError(null);

    try {
      // The place is looked up after the inspo pic; if it is still coming, wait for it
      // here (at most a few seconds), so "Plant sketch" can be tapped right away.
      setPlanting(place.status === "locating" ? "locating" : "saving");
      const where = await place.waitForPlace(placeWaitMs);

      setPlanting("saving");
      const flower = await plant({
        seedId: seed?.id ?? null,
        speciesId: speciesForPrompt(prompt),
        artwork,
        inspo,
        placeName: where.placeName,
        coordinates: where.coordinates,
      });

      if (onPlanted) {
        onPlanted(flower.id);
      } else {
        router.dismissTo({ pathname: "/flowers", params: { plantedFlowerId: flower.id } });
      }
    } catch (caught) {
      setPlantError(errorMessage(caught, "Could not plant this sketch. Try again."));
      setPlanting(null);
    }
  };

  const error = plantError ?? capture.error;

  return (
    <View style={[styles.root, { paddingTop: insets.top, paddingBottom: insets.bottom + spacing.md }]}>
      <StatusBar style="light" />
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel={tour ? "Back" : "Close camera"}
          style={styles.close}
        >
          <CloseIcon color={colors.onCamera} />
        </Pressable>
        <View style={styles.titles}>
          <Text maxFontSizeMultiplier={maxScale.title} accessibilityRole="header" style={styles.title}>
            Plant sketch
          </Text>
        </View>
        {tour ? (
          <Pressable
            onPress={tour.onSkip}
            accessibilityRole="button"
            accessibilityHint="Ends the tour and opens Home"
            hitSlop={8}
            style={styles.skip}
          >
            <MonoLabel color={colors.onCamera}>End tour</MonoLabel>
          </Pressable>
        ) : (
          <View style={styles.close} />
        )}
      </View>

      <View style={styles.slots}>
        <CaptureSlot
          label="Artwork"
          hint="Point at your drawing"
          state={slotState("artwork")}
          photo={capture.slots.artwork}
          camera={camera}
          onRetake={() => capture.retake("artwork")}
          photoAccessibilityLabel="Your artwork"
        />
        <CaptureSlot
          label="Inspo pic"
          hint={capture.slots.artwork ? "Snap what inspired it" : "Then, what inspired it"}
          state={slotState("inspo")}
          photo={capture.slots.inspo}
          camera={camera}
          footnote={placeFootnote(place)}
          onRetake={() => capture.retake("inspo")}
          photoAccessibilityLabel="Your inspo pic: the place"
        />
      </View>

      {error && (
        <Text accessibilityRole="alert" style={styles.error}>
          {error}
        </Text>
      )}

      <View style={styles.actions}>
        {capture.isComplete ? (
          <PlantActions
            mode="plant"
            planting={planting !== null}
            onRetakeBoth={capture.retakeBoth}
            onPlant={handlePlant}
          />
        ) : (
          <PlantActions
            mode="capture"
            shutterLabel={capture.activeSlot === "artwork" ? "Take artwork photo" : "Take inspo pic"}
            capturing={capture.capturing}
            onShutter={capture.takePhoto}
            onPickFromLibrary={capture.pickFromLibrary}
          />
        )}
      </View>

      {planting && <PlantingOverlay step={planting} />}

      <PermissionSheet
        kind={permissionSheet}
        onAllow={() => void allowPermission()}
        onNotNow={skipPermission}
      />
    </View>
  );
};

export default PlantScreen;

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.camera,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    paddingVertical: spacing.xs,
  },
  close: {
    width: minTouchTarget,
    height: minTouchTarget,
    alignItems: "center",
    justifyContent: "center",
  },
  skip: {
    minWidth: minTouchTarget,
    height: minTouchTarget,
    alignItems: "flex-end",
    justifyContent: "center",
  },
  titles: {
    alignItems: "center",
  },
  title: {
    ...textStyles.heading,
    fontSize: 23,
    color: colors.onCamera,
  },
  slots: {
    flex: 1,
    gap: 10,
    paddingHorizontal: 14,
    paddingTop: spacing.xs,
  },
  error: {
    ...textStyles.caption,
    marginTop: spacing.sm,
    marginHorizontal: spacing.lg,
    textAlign: "center",
    color: colors.onCamera,
  },
  actions: {
    paddingHorizontal: 20,
    paddingTop: spacing.md,
  },
});
