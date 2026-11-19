import type { ReactNode } from "react";
import {
  StyleSheet,
  Text,
  type AccessibilityRole,
  type StyleProp,
  type TextStyle,
} from "react-native";

import { colors, textStyles } from "@/theme";

type MonoLabelProps = {
  children: ReactNode;
  size?: "regular" | "small";
  color?: string;
  accessibilityRole?: AccessibilityRole;
  style?: StyleProp<TextStyle>;
};

/** The uppercase IBM Plex Mono label used across the design. */
const MonoLabel = ({
  children,
  size = "regular",
  color = colors.inkMuted,
  accessibilityRole,
  style,
}: MonoLabelProps) => (
  <Text
    accessibilityRole={accessibilityRole}
    maxFontSizeMultiplier={1.6}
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
