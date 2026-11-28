import { StyleSheet, View } from "react-native";

import { colors } from "@/theme";

type UserLocationDotProps = {
  /** The user's position on screen, in the map's own points. */
  point: { x: number; y: number };
};

const dotSize = 20;

/**
 * iOS: a copy of Apple Maps' blue dot, drawn over the flowers so they sit under it.
 * The map's own dot (with its accuracy halo) stays underneath at the same spot.
 */
const UserLocationDot = ({ point }: UserLocationDotProps) => (
  <View
    pointerEvents="none"
    accessibilityElementsHidden
    importantForAccessibility="no-hide-descendants"
    style={[styles.dot, { left: point.x - dotSize / 2, top: point.y - dotSize / 2 }]}
  />
);

export default UserLocationDot;

const styles = StyleSheet.create({
  dot: {
    position: "absolute",
    width: dotSize,
    height: dotSize,
    borderRadius: dotSize / 2,
    borderWidth: 3,
    borderColor: colors.card,
    backgroundColor: colors.userLocation,
    shadowColor: colors.shadow,
    shadowOpacity: 0.3,
    shadowRadius: 3,
    shadowOffset: { width: 0, height: 1 },
  },
});
