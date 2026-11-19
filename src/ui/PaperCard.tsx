import type { ReactNode } from "react";
import { Image, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";

import { colors, paperShadow } from "@/theme";

import { textureArt } from "./art";
import CrimpEdge from "./CrimpEdge";

type PaperCardProps = {
  children: ReactNode;
  paper?: "white" | "kraft";
  /** Shows the dashed tear line under the crimped edge. */
  tearLine?: boolean;
  /** Small rotation in degrees, for the hand-placed look. */
  tilt?: number;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
};

/** A paper card with a crimped top edge (seed cards, the seed packet). */
const PaperCard = ({
  children,
  paper = "white",
  tearLine = true,
  tilt = 0,
  style,
  contentStyle,
}: PaperCardProps) => {
  const fill = paper === "kraft" ? colors.kraft : colors.card;

  return (
    <View style={[styles.shadow, { transform: [{ rotate: `${tilt}deg` }] }, style]}>
      <CrimpEdge color={fill} />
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
