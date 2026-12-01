import { useRouter } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import { DashedSquiggle } from "@/ui/icons";
import PaperScreen from "@/ui/PaperScreen";
import PillButton from "@/ui/PillButton";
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
          <PillButton label="Create an account" onPress={() => router.push("/email")} />
          <PillButton
            label="Log in"
            variant="outline"
            onPress={() => router.push({ pathname: "/email", params: { mode: "logIn" } })}
            accessibilityHint="For an existing account"
          />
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
        <Text style={styles.slogan}>Sketch without stress</Text>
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
  slogan: {
    ...textStyles.body,
    marginTop: spacing.sm,
    color: colors.inkSoft,
  },
  // Fills the space between the wordmark and the buttons, with the ideas centered in it.
  concepts: {
    flex: 1,
    justifyContent: "center",
    paddingVertical: spacing.lg,
  },
});
