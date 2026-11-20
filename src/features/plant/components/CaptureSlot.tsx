import type { ReactNode } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";

import type { CapturedPhoto } from "@/data";
import { CameraIcon, RetakeIcon } from "@/ui/icons";
import MonoLabel from "@/ui/MonoLabel";
import { colors, radii, textStyles } from "@/theme";

export type CaptureSlotState = "active" | "waiting" | "taken";

type CaptureSlotProps = {
  label: string;
  /** Shown while the slot waits for its photo. */
  hint: string;
  state: CaptureSlotState;
  photo: CapturedPhoto | null;
  /** The live camera, rendered inside the active slot. */
  camera?: ReactNode;
  /** Extra chip next to the label of a taken slot (the place, for the inspo pic). */
  footnote?: string | null;
  onRetake: () => void;
  photoAccessibilityLabel: string;
};

/** One of the two "Snap both" slots: active (camera), waiting, or taken (2.2 to 2.6). */
const CaptureSlot = ({
  label,
  hint,
  state,
  photo,
  camera,
  footnote,
  onRetake,
  photoAccessibilityLabel,
}: CaptureSlotProps) => {
  const stateLabel = { active: "ready to shoot", waiting: "waiting", taken: "photo taken" }[state];

  return (
    <View
      accessibilityLabel={`${label}: ${stateLabel}`}
      style={[styles.root, state === "active" && styles.active, state === "waiting" && styles.waiting]}
    >
      {state === "taken" && photo && (
        <Image
          source={{ uri: photo.uri }}
          resizeMode="cover"
          accessibilityRole="image"
          accessibilityLabel={photoAccessibilityLabel}
          style={StyleSheet.absoluteFill}
        />
      )}
      {state === "active" && camera}
      {state !== "taken" && (
        <View style={[styles.hint, state === "waiting" && styles.hintWaiting]} pointerEvents="none">
          <CameraIcon />
          <Text style={styles.hintText}>{hint}</Text>
        </View>
      )}
      <View style={styles.chipRow} pointerEvents="none">
        <View style={styles.chip}>
          <MonoLabel size="small" color={colors.onCamera}>
            {label}
          </MonoLabel>
        </View>
        {state === "taken" && footnote && (
          <View style={[styles.chip, styles.footnote]}>
            <MonoLabel size="small" color={colors.onCamera} numberOfLines={1}>
              {footnote}
            </MonoLabel>
          </View>
        )}
      </View>
      {state === "taken" && (
        <Pressable
          onPress={onRetake}
          accessibilityRole="button"
          accessibilityLabel={`Retake ${label.toLowerCase()}`}
          hitSlop={4}
          style={styles.retake}
        >
          <RetakeIcon />
        </Pressable>
      )}
    </View>
  );
};

export default CaptureSlot;

const styles = StyleSheet.create({
  root: {
    flex: 1,
    borderRadius: 22,
    overflow: "hidden",
    backgroundColor: colors.camera,
  },
  active: {
    backgroundColor: colors.cameraSlotActive,
    borderWidth: 2,
    borderColor: colors.onCamera,
  },
  waiting: {
    backgroundColor: colors.cameraSlotWaiting,
    borderWidth: 1.5,
    borderColor: colors.onCameraFaint,
  },
  hint: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  // Dimmed so the active slot leads, but still about 6:1 against the dark slot.
  hintWaiting: {
    opacity: 0.62,
  },
  hintText: {
    ...textStyles.body,
    fontSize: 18,
    color: colors.onCamera,
  },
  // Label and place sit side by side at the top-left, clear of the retake button.
  chipRow: {
    position: "absolute",
    left: 12,
    top: 12,
    right: 66,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  chip: {
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: radii.pill,
    backgroundColor: colors.cameraChip,
  },
  // A long place name shrinks and truncates; the slot label never does.
  footnote: {
    flexShrink: 1,
  },
  retake: {
    position: "absolute",
    right: 10,
    top: 10,
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.cameraChip,
  },
});
