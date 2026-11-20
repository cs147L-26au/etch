import { StyleSheet, Text, View } from "react-native";

import { colors, maxScale, spacing, textStyles } from "@/theme";
import { PencilIcon } from "@/ui/icons";
import PillButton from "@/ui/PillButton";

type EmptyFlowersProps = {
  onPlant: () => void;
};

/** Card content for the Sketches tab when the user has no flowers yet. */
const EmptyFlowers = ({ onPlant }: EmptyFlowersProps) => (
  <>
    <View accessible={false} importantForAccessibility="no-hide-descendants" style={styles.icon}>
      <PencilIcon size={40} strokeWidth={1.3} />
    </View>
    <Text maxFontSizeMultiplier={maxScale.display} accessibilityRole="header" style={styles.title}>
      No sketches yet
    </Text>
    <Text style={styles.description}>Add your first one and watch your map grow.</Text>
    <PillButton
      label="Add a sketch"
      onPress={onPlant}
      accessibilityHint="Opens the camera to capture your drawing and what inspired it"
      style={styles.action}
    />
  </>
);

export default EmptyFlowers;

const styles = StyleSheet.create({
  icon: {
    marginBottom: spacing.md,
  },
  title: {
    ...textStyles.screenTitle,
    color: colors.ink,
    textAlign: "center",
  },
  description: {
    ...textStyles.body,
    color: colors.inkSoft,
    textAlign: "center",
    marginTop: spacing.xs,
  },
  action: {
    marginTop: spacing.lg,
    alignSelf: "stretch",
  },
});
