import { Pressable, StyleSheet, Text } from "react-native";

import { ChevronRightIcon } from "@/ui/icons";
import { colors, minTouchTarget, textStyles } from "@/theme";

type SettingsRowProps = {
  label: string;
  onPress: () => void;
  tone?: "default" | "danger";
  accessibilityHint?: string;
  disabled?: boolean;
};

/** One tappable row in Settings (A.4). */
const SettingsRow = ({
  label,
  onPress,
  tone = "default",
  accessibilityHint,
  disabled = false,
}: SettingsRowProps) => (
  <Pressable
    onPress={onPress}
    disabled={disabled}
    accessibilityRole="button"
    accessibilityHint={accessibilityHint}
    accessibilityState={{ disabled }}
    style={({ pressed }) => [styles.root, pressed && styles.pressed, disabled && styles.disabled]}
  >
    <Text style={[styles.label, tone === "danger" && styles.danger]}>{label}</Text>
    {tone === "default" && <ChevronRightIcon color={colors.inkMuted} />}
  </Pressable>
);

export default SettingsRow;

const styles = StyleSheet.create({
  root: {
    minHeight: minTouchTarget + 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.hairline,
  },
  pressed: {
    opacity: 0.6,
  },
  disabled: {
    opacity: 0.4,
  },
  label: {
    ...textStyles.body,
    fontSize: 20,
    color: colors.ink,
  },
  danger: {
    color: colors.danger,
  },
});
