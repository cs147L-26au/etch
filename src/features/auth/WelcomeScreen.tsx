import { useRouter } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import { DashedSquiggle } from "@/ui/icons";
import PaperScreen from "@/ui/PaperScreen";
import PillButton from "@/ui/PillButton";
import TextLink from "@/ui/TextLink";
import { colors, maxScale, spacing, textStyles } from "@/theme";

import ConceptRow from "./components/ConceptRow";

/** A.1: the first screen for someone who is signed out. */
const WelcomeScreen = () => {
  const router = useRouter();

  return (
    <PaperScreen
      contentStyle={styles.content}
      footer={
        <>
          <PillButton
            label="Continue with Apple"
            onPress={() => undefined}
            disabled
            accessibilityHint="Coming soon"
          />
          <PillButton
            label="Continue with Google"
            variant="outline"
            onPress={() => undefined}
            disabled
            accessibilityHint="Coming soon"
          />
          <PillButton
            label="Continue with email"
            variant="outline"
            onPress={() => router.push("/email")}
          />
          <TextLink label="Try it as a guest" onPress={() => router.push("/guest")} />
          <Text style={styles.note}>Apple and Google sign-in are coming soon.</Text>
        </>
      }
    >
      <View style={styles.brand}>
        <Text maxFontSizeMultiplier={maxScale.display} accessibilityRole="header" style={styles.wordmark}>
          etch
        </Text>
        <View style={styles.squiggle}>
          <DashedSquiggle width={120} />
        </View>
      </View>
      <View style={styles.concepts}>
        <ConceptRow />
      </View>
    </PaperScreen>
  );
};

export default WelcomeScreen;

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: spacing.md,
  },
  brand: {
    marginTop: 48,
    alignItems: "center",
  },
  wordmark: {
    ...textStyles.wordmark,
    fontSize: 64,
    lineHeight: 66,
    letterSpacing: -1,
    color: colors.ink,
  },
  squiggle: {
    marginTop: 4,
  },
  concepts: {
    marginTop: 64,
  },
  note: {
    ...textStyles.caption,
    textAlign: "center",
    color: colors.inkMuted,
  },
});
