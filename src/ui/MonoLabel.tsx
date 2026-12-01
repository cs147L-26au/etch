import type { ReactNode } from "react";
import {
  StyleSheet,
  Text,
  type AccessibilityRole,
  type StyleProp,
  type TextStyle,
} from "react-native";

import { colors, maxScale, textStyles } from "@/theme";

type MonoLabelProps = {
  children: ReactNode;
  size?: "regular" | "small";
  color?: string;
  accessibilityRole?: AccessibilityRole;
  /** Read instead of the text, for example a countdown said in words. */
  accessibilityLabel?: string;
  /** Truncates with an ellipsis after this many lines. */
  numberOfLines?: number;
  style?: StyleProp<TextStyle>;
};

/** The uppercase IBM Plex Mono label used across the design. */
const MonoLabel = ({
  children,
  size = "regular",
  color = colors.inkMuted,
  accessibilityRole,
  accessibilityLabel,
  numberOfLines,
  style,
}: MonoLabelProps) => (
  <Text
    accessibilityRole={accessibilityRole}
    accessibilityLabel={accessibilityLabel}
    numberOfLines={numberOfLines}
    maxFontSizeMultiplier={maxScale.label}
    style={[size === "small" ? styles.small : styles.regular, { color }, style]}
  >
    {children}
  </Text>
);

export default MonoLabel;

const styles = StyleSheet.create({
  regular: textStyles.label,
  small: textStyles.labelSmall,
});
