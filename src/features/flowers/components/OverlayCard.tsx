import type { ReactNode } from "react";
import { ScrollView, StyleSheet, View } from "react-native";

import { colors, paperShadow, radii, spacing } from "@/theme";

type OverlayCardProps = {
  children: ReactNode;
  /** Space taken by the header and the tab bar, so the card stays centered between them. */
  contentInset: { top: number; bottom: number };
};

/**
 * A card centered over the Sketches content (the map, or the empty list).
 * What is behind it stays visible but does not take touches. It scrolls when large text makes it taller than the screen.
 */
const OverlayCard = ({ children, contentInset }: OverlayCardProps) => (
  <View style={StyleSheet.absoluteFill}>
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[
        styles.content,
        { paddingTop: contentInset.top, paddingBottom: contentInset.bottom },
      ]}
    >
      <View style={styles.card}>{children}</View>
    </ScrollView>
  </View>
);

export default OverlayCard;

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: spacing.md,
  },
  card: {
    width: "100%",
    maxWidth: 360,
    alignSelf: "center",
    alignItems: "center",
    padding: spacing.lg,
    borderRadius: radii.sheet,
    backgroundColor: colors.frostedCard,
    ...paperShadow,
  },
});
