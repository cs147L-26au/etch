import type { ReactNode } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  type StyleProp,
  type ViewStyle,
} from "react-native";

import { colors, fonts, minTouchTarget, radii } from "@/theme";

type Variant = "solid" | "outline" | "light" | "outlineLight" | "danger";

type PillButtonProps = {
  label: string;
  onPress: () => void;
  variant?: Variant;
  icon?: ReactNode;
  iconPosition?: "start" | "end";
  size?: "regular" | "compact";
  disabled?: boolean;
  busy?: boolean;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
};

const variantStyles: Record<Variant, { container: ViewStyle; text: string }> = {
  solid: { container: { backgroundColor: colors.ink }, text: colors.cream },
  outline: { container: { borderWidth: 1.5, borderColor: colors.ink }, text: colors.ink },
  light: { container: { backgroundColor: colors.cream }, text: colors.ink },
  outlineLight: { container: { borderWidth: 1.5, borderColor: colors.onCamera }, text: colors.onCamera },
  danger: { container: { borderWidth: 1.5, borderColor: colors.danger }, text: colors.danger },
};

/** The rounded button from the design (mono uppercase label). */
const PillButton = ({
  label,
  onPress,
  variant = "solid",
  icon,
  iconPosition = "start",
  size = "regular",
  disabled = false,
  busy = false,
  accessibilityLabel,
  accessibilityHint,
  style,
}: PillButtonProps) => {
  const look = variantStyles[variant];
  const inactive = disabled || busy;

  return (
    <Pressable
      onPress={onPress}
      disabled={inactive}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: inactive, busy }}
      style={({ pressed }) => [
        styles.base,
        size === "compact" ? styles.compact : styles.regular,
        look.container,
        (pressed || inactive) && styles.dimmed,
        style,
      ]}
    >
      {busy ? (
        <ActivityIndicator color={look.text} />
      ) : (
        <>
          {iconPosition === "start" && icon}
          <Text maxFontSizeMultiplier={1.4} style={[styles.label, { color: look.text }]}>
            {label}
          </Text>
          {iconPosition === "end" && icon}
        </>
      )}
    </Pressable>
  );
};

export default PillButton;

const styles = StyleSheet.create({
  base: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    paddingHorizontal: 20,
    borderRadius: radii.pill,
  },
  regular: {
    minHeight: 50,
  },
  compact: {
    minHeight: minTouchTarget,
    paddingHorizontal: 18,
  },
  dimmed: {
    opacity: 0.6,
  },
  label: {
    fontFamily: fonts.mono,
    fontSize: 12,
    letterSpacing: 1,
    textTransform: "uppercase",
  },
});
