import type { ReactNode } from "react";
import { Image, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";

import { colors, paperShadow } from "@/theme";

import { textureArt } from "./art";
import CrimpEdge, { noteEdge } from "./CrimpEdge";

type PaperCardProps = {
  children: ReactNode;
  paper?: "white" | "kraft";
  /** Shows the dashed tear line under the crimped edge. */
  tearLine?: boolean;
  /** Small rotation in degrees, for the hand-placed look. */
  tilt?: number;
  /** The soft shadow under the paper. Default true. */
  shadow?: boolean;
  /** The top edge: the seed packet's crimp (default), the note's small torn edge, or none. */
  edge?: "crimp" | "note" | "none";
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
};

/** A paper card with a torn top edge (seed cards, the seed packet). */
const PaperCard = ({
  children,
  paper = "white",
  tearLine = true,
  tilt = 0,
  shadow = true,
  edge = "crimp",
  style,
  contentStyle,
}: PaperCardProps) => {
  const fill = paper === "kraft" ? colors.kraft : colors.card;

  return (
    <View style={[shadow && styles.shadow, { transform: [{ rotate: `${tilt}deg` }] }, style]}>
      {edge === "note" && <CrimpEdge color={fill} {...noteEdge} />}
      {edge === "crimp" && <CrimpEdge color={fill} />}
      <View style={[styles.body, { backgroundColor: fill }, contentStyle]}>
        {paper === "kraft" && (
          <Image
            source={textureArt.kraft}
            resizeMode="repeat"
            style={styles.texture}
            accessibilityIgnoresInvertColors
          />
        )}
        {tearLine && <View style={styles.tearLine} />}
        {children}
      </View>
    </View>
  );
};

export default PaperCard;

const styles = StyleSheet.create({
  shadow: paperShadow,
  body: {
    overflow: "hidden",
  },
  texture: {
    ...StyleSheet.absoluteFill,
    width: "100%",
    height: "100%",
    opacity: 0.55,
  },
  tearLine: {
    position: "absolute",
    left: 8,
    right: 8,
    top: 6,
    borderTopWidth: 1.5,
    borderStyle: "dashed",
    borderColor: colors.dashedOnCard,
  },
});
