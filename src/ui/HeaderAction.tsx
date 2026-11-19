import { Pressable, StyleSheet } from "react-native";

import { colors, minTouchTarget } from "@/theme";

import MonoLabel from "./MonoLabel";

type HeaderActionProps = {
  label: string;
  onPress: () => void;
  accessibilityHint?: string;
};

/** A mono text button in a screen header, for example "Skip tour". */
const HeaderAction = ({ label, onPress, accessibilityHint }: HeaderActionProps) => (
  <Pressable
    onPress={onPress}
    accessibilityRole="button"
    accessibilityHint={accessibilityHint}
    hitSlop={8}
    style={styles.root}
  >
    <MonoLabel color={colors.ink}>{label}</MonoLabel>
  </Pressable>
);

export default HeaderAction;

const styles = StyleSheet.create({
  root: {
    minHeight: minTouchTarget,
    justifyContent: "center",
  },
});
