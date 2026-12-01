import { StyleSheet, Text, View } from "react-native";

import { PlusIcon } from "@/ui/icons";
import PillButton from "@/ui/PillButton";
import WrappedBouquet from "@/ui/WrappedBouquet";
import { colors, maxScale, spacing, textStyles } from "@/theme";

// A sample bouquet for the empty state (3.1).
const sampleSpecies = ["cherry-blossom", "geranium", "pressed-larkspur", "lotus", "orchid", "watercolor-sprig"] as const;

type EmptyCreatedProps = {
  /** Opens the composer (3.2). */
  onCreate: () => void;
};

/** The Created tab before the user has made a bouquet (3.1), with "Create a bouquet" under the text. */
const EmptyCreated = ({ onCreate }: EmptyCreatedProps) => (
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
    <PillButton
      label="Create a bouquet"
      icon={<PlusIcon color={colors.cream} />}
      onPress={onCreate}
      style={styles.create}
    />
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
  // Full width under the text, as in 3.1 (the floating button is for a non-empty list).
  create: {
    alignSelf: "stretch",
    marginTop: spacing.xl,
  },
});
