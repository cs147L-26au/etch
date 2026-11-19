import { Image, StyleSheet, type StyleProp, type ImageStyle } from "react-native";

import { speciesName } from "@/domain/flowerLifecycle";
import type { SpeciesId } from "@/domain/types";

import { speciesArt } from "./art";

type SpeciesArtProps = {
  speciesId: SpeciesId;
  size: number;
  /** Rotation in degrees. */
  tilt?: number;
  /** Leave empty when a parent control already describes the flower. */
  accessibilityLabel?: string;
  style?: StyleProp<ImageStyle>;
};

/** The flower art for a species (transparent PNG). */
const SpeciesArt = ({ speciesId, size, tilt = 0, accessibilityLabel, style }: SpeciesArtProps) => (
  <Image
    source={speciesArt[speciesId]}
    resizeMode="contain"
    accessible={accessibilityLabel !== undefined}
    accessibilityRole="image"
    accessibilityLabel={accessibilityLabel ?? speciesName(speciesId)}
    accessibilityIgnoresInvertColors
    style={[styles.art, { width: size, height: size, transform: [{ rotate: `${tilt}deg` }] }, style]}
  />
);

export default SpeciesArt;

const styles = StyleSheet.create({
  art: {
    overflow: "visible",
  },
});
