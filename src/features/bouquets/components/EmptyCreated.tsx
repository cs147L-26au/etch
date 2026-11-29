import { StyleSheet, Text, View } from "react-native";

import { colors, maxScale, spacing, textStyles } from "@/theme";

import WrappedBouquet from "./WrappedBouquet";

// A sample bouquet for the empty state (3.1).
const sampleSpecies = ["cherry-blossom", "geranium", "pressed-larkspur", "lotus", "orchid", "watercolor-sprig"] as const;

/**
 * The Created tab before the user has made a bouquet (3.1). Making one
 * (pick flowers, write a note, send) is still to be built.
 */
const EmptyCreated = () => (
  <View style={styles.root}>
    <View style={styles.art} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
      <WrappedBouquet species={[...sampleSpecies]} width={240} />
    </View>
    <Text maxFontSizeMultiplier={maxScale.title} accessibilityRole="header" style={styles.title}>
      No bouquets yet
    </Text>
    <Text style={styles.message}>
      A bouquet is a few of your flowers tied together with a note. Send it to a friend, or to
      yourself a few months from now.
    </Text>
    <Text style={styles.soon}>Making your own bouquets is coming soon.</Text>
  </View>
);

export default EmptyCreated;

const styles = StyleSheet.create({
  root: {
    alignItems: "center",
    paddingTop: spacing.md,
    paddingHorizontal: spacing.xs,
  },
  art: {
    marginBottom: spacing.md,
  },
  title: {
    ...textStyles.title,
    textAlign: "center",
    color: colors.ink,
  },
  message: {
    ...textStyles.bodySmall,
    marginTop: spacing.xs,
    textAlign: "center",
    color: colors.inkSoft,
  },
  soon: {
    ...textStyles.caption,
    marginTop: spacing.md,
    textAlign: "center",
    color: colors.inkMuted,
  },
});
