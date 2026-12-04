import { CameraView, type PermissionResponse } from "expo-camera";
import { type RefObject, useMemo, useRef, useState } from "react";
import { type GestureResponderEvent, PanResponder, Pressable, StyleSheet, Text, View } from "react-native";

import MonoLabel from "@/ui/MonoLabel";
import PillButton from "@/ui/PillButton";
import { colors, minTouchTarget, radii, spacing, textStyles } from "@/theme";

type CameraStageProps = {
  cameraRef: RefObject<CameraView | null>;
  permission: PermissionResponse | null;
  /** Opens the camera explainer, which then shows the system prompt. */
  onTurnOn: () => void;
};

// The main (1x) lens. Without it, iPhones with an ultra-wide lens can open on a
// multi-lens camera that starts at 0.5x. Ignored on Android, which starts at 1x.
const wideLens = "AVCaptureDeviceTypeBuiltInWideAngleCamera";
// expo-camera's zoom is 0 (no zoom) to 1 (the lens's maximum). Past this, photos get grainy.
const maxZoom = 0.5;
// How much a pinch changes the zoom: spreading two fingers to twice their distance adds about 0.17.
const pinchSensitivity = 0.25;
// One step for screen readers ("zoom in", "zoom out").
const zoomStep = 0.05;

const clampZoom = (zoom: number) => Math.min(maxZoom, Math.max(0, zoom));

const touchDistance = (event: GestureResponderEvent) => {
  const [a, b] = event.nativeEvent.touches;

  return Math.hypot(a.pageX - b.pageX, a.pageY - b.pageY);
};

/** The live camera inside the active slot, or the permission request. Starts at 1x; pinch to zoom. */
const CameraStage = ({ cameraRef, permission, onTurnOn }: CameraStageProps) => {
  const [zoom, setZoom] = useState(0);
  // Where the current pinch started: finger distance and zoom.
  const pinch = useRef<{ distance: number; zoom: number } | null>(null);
  const zoomRef = useRef(zoom);

  zoomRef.current = zoom;

  const responder = useMemo(() => {
    const isPinch = (event: GestureResponderEvent) => event.nativeEvent.touches.length === 2;

    return PanResponder.create({
      // Only two-finger touches: one finger still reaches the buttons over the camera.
      onStartShouldSetPanResponder: isPinch,
      onMoveShouldSetPanResponder: isPinch,
      onPanResponderMove: (event) => {
        if (!isPinch(event)) {
          return;
        }

        const distance = touchDistance(event);

        if (pinch.current === null) {
          pinch.current = { distance, zoom: zoomRef.current };

          return;
        }

        const scale = distance / pinch.current.distance;

        setZoom(clampZoom(pinch.current.zoom + Math.log2(scale) * pinchSensitivity));
      },
      onPanResponderRelease: () => {
        pinch.current = null;
      },
      onPanResponderTerminate: () => {
        pinch.current = null;
      },
    });
  }, []);

  if (permission?.granted) {
    return (
      <View
        style={StyleSheet.absoluteFill}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel="Camera zoom"
        accessibilityValue={{ text: zoom === 0 ? "Not zoomed" : `${Math.round((zoom / maxZoom) * 100)} percent` }}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={(event) =>
          setZoom((current) => clampZoom(current + (event.nativeEvent.actionName === "increment" ? zoomStep : -zoomStep)))
        }
        {...responder.panHandlers}
      >
        <CameraView ref={cameraRef} facing="back" selectedLens={wideLens} zoom={zoom} style={StyleSheet.absoluteFill} />
        {zoom > 0 && (
          <Pressable
            onPress={() => setZoom(0)}
            accessibilityRole="button"
            accessibilityLabel="Reset zoom"
            hitSlop={8}
            style={styles.reset}
          >
            <MonoLabel size="small" color={colors.onCamera}>
              Reset zoom
            </MonoLabel>
          </Pressable>
        )}
      </View>
    );
  }

  if (permission === null) {
    return null;
  }

  return (
    <View style={styles.permission}>
      <Text style={styles.message}>
        {permission.canAskAgain
          ? "Camera is off. Turn it on to snap your drawing, or choose a photo from your library."
          : "Camera access is off. Turn it on in Settings, or choose a photo from your library."}
      </Text>
      {permission.canAskAgain && (
        <PillButton label="Turn on camera" variant="light" size="compact" onPress={onTurnOn} />
      )}
    </View>
  );
};

export default CameraStage;

const styles = StyleSheet.create({
  permission: {
    ...StyleSheet.absoluteFill,
    zIndex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    padding: spacing.lg,
    backgroundColor: colors.cameraSlotActive,
  },
  message: {
    ...textStyles.body,
    textAlign: "center",
    color: colors.onCamera,
  },
  reset: {
    position: "absolute",
    top: spacing.sm,
    alignSelf: "center",
    minHeight: minTouchTarget,
    justifyContent: "center",
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    backgroundColor: colors.cameraChip,
  },
});
