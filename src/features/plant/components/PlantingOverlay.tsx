import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

import { PinIcon } from "@/ui/icons";
import { colors, maxScale, spacing, textStyles } from "@/theme";

type PlantingOverlayProps = {
  /** "locating": waiting for the place. "saving": uploading the photos and planting. */
  step: "locating" | "saving";
};

const copy = {
  locating: { title: "Getting your location", body: "So your sketch is planted where you found it." },
  saving: { title: "Planting your sketch", body: "Saving your two photos." },
};

/** Covers the camera screen while "Plant sketch" works: the place first, then the upload. */
const PlantingOverlay = ({ step }: PlantingOverlayProps) => (
  <View style={styles.root} accessibilityViewIsModal accessibilityLiveRegion="polite">
    <View style={styles.card}>
      {step === "locating" && <PinIcon size={22} color={colors.onCamera} />}
      <ActivityIndicator color={colors.onCamera} style={styles.spinner} />
      <Text maxFontSizeMultiplier={maxScale.title} accessibilityRole="header" style={styles.title}>
        {copy[step].title}
      </Text>
      <Text style={styles.body}>{copy[step].body}</Text>
    </View>
  </View>
);

export default PlantingOverlay;

const styles = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFill,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.cameraChip,
  },
  card: {
    alignItems: "center",
    gap: spacing.xs,
    paddingHorizontal: spacing.xl,
  },
  spinner: {
    marginVertical: spacing.xs,
  },
  title: {
    ...textStyles.title,
    textAlign: "center",
    color: colors.onCamera,
  },
  body: {
    ...textStyles.bodySmall,
    textAlign: "center",
    color: colors.onCameraMuted,
  },
});
