import { Pressable, StyleSheet, Text } from "react-native";

import { colors, minTouchTarget, textStyles } from "@/theme";

type TextLinkProps = {
  label: string;
  onPress: () => void;
  align?: "center" | "start";
  accessibilityHint?: string;
};

/** An underlined serif link, for example "Have an account? Log in". */
const TextLink = ({ label, onPress, align = "center", accessibilityHint }: TextLinkProps) => (
  <Pressable
    onPress={onPress}
    accessibilityRole="button"
    accessibilityHint={accessibilityHint}
    style={[styles.root, align === "start" && styles.start]}
  >
    <Text style={styles.label}>{label}</Text>
  </Pressable>
);

export default TextLink;

const styles = StyleSheet.create({
  root: {
    minHeight: minTouchTarget,
    alignItems: "center",
    justifyContent: "center",
  },
  start: {
    alignItems: "flex-start",
  },
  label: {
    // Links are interface, so they use the interface font (type option C).
    ...textStyles.control,
    color: colors.ink,
    textDecorationLine: "underline",
    textDecorationColor: colors.hairline,
  },
});
