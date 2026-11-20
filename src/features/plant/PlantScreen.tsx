import { useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { useCallback, useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { getPrompt, promptCategories } from "@/domain/catalog";
import { speciesForPrompt } from "@/domain/flowerLifecycle";
import { formatSeedNumber } from "@/domain/seedPackets";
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
import usePlaceLookup, { type PlaceLookup } from "./usePlaceLookup";
import usePlantCapture, { type CaptureSlotId } from "./usePlantCapture";

/** The onboarding tour shows the camera as one of its steps (O.4, O.5). */
export type PlantTourStep = {
  /** For example "Step 3 of 5". */
  stepLabel: string;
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

/** "Snap both": the artwork, then what inspired it (2.2 to 2.6). */
const PlantScreen = ({ seedId, tour, onPlanted }: PlantScreenProps) => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { seeds } = useTodaySeedPacket();
  const { plant } = useFlowers();
  const place = usePlaceLookup();
  const [planting, setPlanting] = useState(false);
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
  const subtitle =
    seed && prompt
      ? `${formatSeedNumber(seed.number)}, ${promptCategories[prompt.categoryId].displayName}`
      : "No seed";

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

    setPlanting(true);
    setPlantError(null);

    try {
      const flower = await plant({
        seedId: seed?.id ?? null,
        speciesId: speciesForPrompt(prompt),
        artwork,
        inspo,
        placeName: place.placeName,
        coordinates: place.coordinates,
      });

      if (onPlanted) {
        onPlanted(flower.id);
      } else {
        router.dismissTo({ pathname: "/flowers", params: { plantedFlowerId: flower.id } });
      }
    } catch (caught) {
      setPlantError(errorMessage(caught, "Could not plant this sketch. Try again."));
      setPlanting(false);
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
            Snap both
          </Text>
          <MonoLabel size="small" color={colors.onCameraMuted} style={styles.subtitle}>
            {subtitle}
          </MonoLabel>
        </View>
        {tour ? (
          <Pressable
            onPress={tour.onSkip}
            accessibilityRole="button"
            accessibilityHint="Ends the tour and opens Home"
            hitSlop={8}
            style={styles.skip}
          >
            <MonoLabel color={colors.onCamera}>Skip</MonoLabel>
          </Pressable>
        ) : (
          <View style={styles.close} />
        )}
      </View>
      {tour && (
        <View style={styles.tourStep}>
          <MonoLabel size="small" color={colors.onCameraMuted}>
            {tour.stepLabel}
          </MonoLabel>
          <MonoLabel size="small" color={colors.onCamera}>
            Snap
          </MonoLabel>
        </View>
      )}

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
            planting={planting || place.status === "locating"}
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
  tourStep: {
    flexDirection: "row",
    justifyContent: "center",
    gap: spacing.xs,
    paddingBottom: spacing.xs,
  },
  titles: {
    alignItems: "center",
  },
  title: {
    ...textStyles.heading,
    fontSize: 21,
    color: colors.onCamera,
  },
  subtitle: {
    marginTop: 5,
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
