import { StyleSheet, View } from "react-native";
import Svg, { Circle, Defs, RadialGradient, Stop } from "react-native-svg";

import { colors } from "@/theme";

type GlowProps = {
  id: string;
  color: string;
  opacity: number;
  size: number;
  left: number;
  top: number;
};

const Glow = ({ id, color, opacity, size, left, top }: GlowProps) => (
  <Svg width={size} height={size} style={{ position: "absolute", left, top }}>
    <Defs>
      <RadialGradient id={id} cx="50%" cy="50%" r="50%">
        <Stop offset="0" stopColor={color} stopOpacity={opacity} />
        <Stop offset="0.55" stopColor={color} stopOpacity={opacity * 0.45} />
        <Stop offset="1" stopColor={color} stopOpacity={0} />
      </RadialGradient>
    </Defs>
    <Circle cx={size / 2} cy={size / 2} r={size / 2} fill={`url(#${id})`} />
  </Svg>
);

/**
 * The soft color glows behind paper screens (the design blurs two photos;
 * radial gradients give the same soft edge without image files). Decorative.
 */
const GlowBackground = () => (
  <View style={styles.root} pointerEvents="none" importantForAccessibility="no-hide-descendants">
    <Glow id="glowBlue" color={colors.glowBlue} opacity={0.32} size={520} left={-60} top={170} />
    <Glow id="glowSage" color={colors.glowSage} opacity={0.4} size={520} left={-250} top={480} />
  </View>
);

export default GlowBackground;

const styles = StyleSheet.create({
  root: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.paper,
    overflow: "hidden",
  },
});
