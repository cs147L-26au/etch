import { Pressable, StyleSheet } from "react-native";

import { colors, minTouchTarget } from "@/theme";

import { ChevronLeftIcon } from "./icons";
import MonoLabel from "./MonoLabel";

type BackLinkProps = {
  label: string;
  onPress: () => void;
};

/** "‹ SKETCHES" style back control. */
const BackLink = ({ label, onPress }: BackLinkProps) => (
  <Pressable
    onPress={onPress}
    accessibilityRole="button"
    accessibilityLabel={`Back to ${label}`}
    hitSlop={8}
    style={styles.root}
  >
    <ChevronLeftIcon />
    <MonoLabel color={colors.ink}>{label}</MonoLabel>
  </Pressable>
);

export default BackLink;

const styles = StyleSheet.create({
  root: {
    minHeight: minTouchTarget,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
});
