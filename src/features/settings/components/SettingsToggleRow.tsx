import { StyleSheet, Switch, Text, View } from "react-native";

import { colors, minTouchTarget, spacing, textStyles } from "@/theme";

type SettingsToggleRowProps = {
  label: string;
  /** One line under the label that says what the toggle does. */
  description: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  disabled?: boolean;
};

/** One on/off row in Settings. The switch carries the label for screen readers. */
const SettingsToggleRow = ({
  label,
  description,
  value,
  onValueChange,
  disabled = false,
}: SettingsToggleRowProps) => (
  <View style={styles.root}>
    <View style={styles.text} accessible={false} importantForAccessibility="no-hide-descendants">
      <Text style={styles.label}>{label}</Text>
      <Text style={styles.description}>{description}</Text>
    </View>
    <Switch
      value={value}
      onValueChange={onValueChange}
      disabled={disabled}
      accessibilityLabel={label}
      accessibilityHint={description}
      trackColor={{ false: colors.hairline, true: colors.ink }}
      thumbColor={colors.card}
      ios_backgroundColor={colors.hairline}
    />
  </View>
);

export default SettingsToggleRow;

const styles = StyleSheet.create({
  root: {
    minHeight: minTouchTarget + 10,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    paddingVertical: spacing.xs,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.hairline,
  },
  text: {
    flex: 1,
  },
  label: {
    ...textStyles.body,
    fontSize: 20,
    color: colors.ink,
  },
  description: {
    ...textStyles.caption,
    marginTop: 2,
    color: colors.inkMuted,
  },
});
