import { StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { colors, maxScale, spacing, textStyles } from "@/theme";

import GlowBackground from "./GlowBackground";
import StatusMessage from "./StatusMessage";

type PlaceholderScreenProps = {
  title: string;
  message: string;
  header?: React.ReactNode;
};

/** A screen that a later task will build (Bouquets, Settings). */
const PlaceholderScreen = ({ title, message, header }: PlaceholderScreenProps) => {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.root, { paddingTop: insets.top + spacing.sm }]}>
      <GlowBackground />
      {header}
      <Text maxFontSizeMultiplier={maxScale.display} accessibilityRole="header" style={styles.title}>
        {title}
      </Text>
      <View style={styles.body}>
        <StatusMessage kind="empty" title="Coming soon" message={message} />
      </View>
    </View>
  );
};

export default PlaceholderScreen;

const styles = StyleSheet.create({
  root: {
    flex: 1,
    paddingHorizontal: spacing.screenGutter,
  },
  title: {
    ...textStyles.screenTitle,
    marginTop: spacing.sm,
    color: colors.ink,
  },
  body: {
    flex: 1,
    justifyContent: "center",
  },
});
