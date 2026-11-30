import { StyleSheet, View } from "react-native";
import Svg, { Defs, LinearGradient, Path, Stop } from "react-native-svg";

import type { BouquetFlower } from "@/domain/types";
import SpeciesArt from "@/ui/SpeciesArt";
import { colors } from "@/theme";

type BouquetArtProps = {
  flowers: BouquetFlower[];
  /** Width and height of the square the bouquet fills. */
  size: number;
};

// Where each flower head sits, as fractions of `size`: up to 7, front row last so it draws on top.
const slots = [
  { x: 0.5, y: 0.2, tilt: 0 },
  { x: 0.29, y: 0.27, tilt: -12 },
  { x: 0.71, y: 0.27, tilt: 10 },
  { x: 0.38, y: 0.08, tilt: -6 },
  { x: 0.62, y: 0.08, tilt: 8 },
  { x: 0.16, y: 0.13, tilt: -18 },
  { x: 0.84, y: 0.13, tilt: 16 },
];

/**
 * A bouquet: its flowers' species art gathered over a translucent paper cone
 * (3.8 row thumbnail, 3.9 detail). Decorative: the screen describes the bouquet.
 */
const BouquetArt = ({ flowers, size }: BouquetArtProps) => {
  const shown = flowers.slice(0, slots.length);
  // Fewer flowers draw bigger, so a 3-flower bouquet still fills the cone.
  const head = size * (shown.length <= 3 ? 0.62 : shown.length <= 5 ? 0.52 : 0.46);
  const order = shown.map((flower, index) => ({ flower, slot: slots[index] })).reverse();

  return (
    <View
      style={{ width: size, height: size }}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      {order.map(({ flower, slot }) => (
        <View
          key={flower.flowerId}
          style={[
            styles.head,
            { left: slot.x * size - head / 2, top: slot.y * size - head * 0.2, width: head, height: head },
          ]}
        >
          <SpeciesArt speciesId={flower.speciesId} size={head} tilt={slot.tilt} accessibilityLabel="" />
        </View>
      ))}
      <Svg width={size} height={size} viewBox="0 0 100 100" style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id="paper" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor={colors.card} stopOpacity="0.92" />
            <Stop offset="0.3" stopColor={colors.coneShade} stopOpacity="0.8" />
            <Stop offset="0.5" stopColor={colors.card} stopOpacity="0.95" />
            <Stop offset="0.7" stopColor={colors.coneShade} stopOpacity="0.78" />
            <Stop offset="1" stopColor={colors.card} stopOpacity="0.9" />
          </LinearGradient>
        </Defs>
        <Path
          d="M18 52 L25 55 L34 51 L50 56 L66 51 L75 55 L82 52 L54 99 L46 99 Z"
          fill="url(#paper)"
          stroke={colors.coneEdge}
          strokeWidth={0.6}
        />
        <Path d="M38 54 L49 97 M62 54 L51 97" stroke={colors.coneFold} strokeWidth={0.6} />
      </Svg>
    </View>
  );
};

export default BouquetArt;

const styles = StyleSheet.create({
  head: {
    position: "absolute",
  },
});
