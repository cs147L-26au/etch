import { Pressable, StyleSheet, Text, View } from "react-native";

import { PinIcon } from "@/ui/icons";
import { colors, minTouchTarget, spacing, textStyles } from "@/theme";

type PlacesOffBannerProps = {
  onTurnOn: () => void;
};

/**
 * A line under the Sketches title when "Save sketch locations" is off in Settings.
 * The map still works: only new sketches are saved without a place.
 */
const PlacesOffBanner = ({ onTurnOn }: PlacesOffBannerProps) => (
  <View style={styles.root}>
    <View accessible={false} importantForAccessibility="no-hide-descendants">
      <PinIcon size={14} />
    </View>
    <Text style={styles.text}>Sketch locations are off. New sketches save without a location.</Text>
    <Pressable
      onPress={onTurnOn}
      accessibilityRole="button"
      accessibilityLabel="Turn on sketch locations"
      hitSlop={spacing.xs}
      style={styles.action}
    >
      <Text style={styles.actionLabel}>Turn on</Text>
    </Pressable>
  </View>
);

export default PlacesOffBanner;

const styles = StyleSheet.create({
  root: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  text: {
    ...textStyles.bodySmall,
    flex: 1,
    color: colors.ink,
  },
  action: {
    minHeight: minTouchTarget,
    justifyContent: "center",
    paddingHorizontal: spacing.xs,
  },
  actionLabel: {
    ...textStyles.bodySmall,
    color: colors.ink,
    textDecorationLine: "underline",
  },
});
