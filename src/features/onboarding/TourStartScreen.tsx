import { useRouter } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import { useAuth } from "@/state/AuthProvider";
import HeaderAction from "@/ui/HeaderAction";
import { ChevronRightIcon } from "@/ui/icons";
import MonoLabel from "@/ui/MonoLabel";
import PaperScreen from "@/ui/PaperScreen";
import PillButton from "@/ui/PillButton";
import SpeciesArt from "@/ui/SpeciesArt";
import TextLink from "@/ui/TextLink";
import { colors, maxScale, spacing, textStyles } from "@/theme";

import useFinishTour from "./useFinishTour";

const steps = ["Pick a seed", "Draw it on paper", "Snap it and plant it"];

/** O.1: the start of the tour. */
const TourStartScreen = () => {
  const router = useRouter();
  const { profile } = useAuth();
  const { finish, finishing, error } = useFinishTour();

  return (
    <PaperScreen
      header={
        <>
          <View />
          <HeaderAction label="Skip tour" onPress={() => void finish()} accessibilityHint="Opens Home" />
        </>
      }
      footer={
        <>
          {error && (
            <Text accessibilityRole="alert" style={styles.error}>
              {error}
            </Text>
          )}
          <PillButton
            label="Show me how"
            onPress={() => router.push("/onboarding/seed")}
            disabled={finishing}
            icon={<ChevronRightIcon color={colors.cream} />}
            iconPosition="end"
          />
          <TextLink label="I'll explore on my own" onPress={() => void finish()} />
        </>
      }
    >
      <View style={styles.art} importantForAccessibility="no-hide-descendants">
        <SpeciesArt speciesId="cherry-blossom" size={70} tilt={-10} style={styles.small} />
        <SpeciesArt speciesId="geranium" size={120} tilt={12} style={styles.big} />
      </View>
      <MonoLabel>{profile ? `Welcome, ${profile.displayName}` : "Welcome"}</MonoLabel>
      <Text maxFontSizeMultiplier={maxScale.display} accessibilityRole="header" style={styles.title}>
        Let's plant your first flower
      </Text>
      <Text style={styles.lede}>About 5 minutes. Grab paper and a pen.</Text>
      <View style={styles.steps} accessibilityRole="list">
        <View style={styles.rail} />
        {steps.map((step, index) => (
          <View key={step} style={styles.step} accessible accessibilityLabel={`${index + 1}. ${step}`}>
            <View style={[styles.number, index === 0 && styles.numberCurrent]}>
              <MonoLabel color={index === 0 ? colors.cream : colors.ink}>{String(index + 1)}</MonoLabel>
            </View>
            <Text maxFontSizeMultiplier={maxScale.title} style={styles.stepText}>{step}</Text>
          </View>
        ))}
      </View>
    </PaperScreen>
  );
};

export default TourStartScreen;

const styles = StyleSheet.create({
  art: {
    height: 150,
  },
  small: {
    position: "absolute",
    right: 110,
    top: 4,
  },
  big: {
    position: "absolute",
    right: 6,
    top: 26,
  },
  title: {
    ...textStyles.display,
    fontSize: 42,
    lineHeight: 43,
    marginTop: spacing.sm,
    color: colors.ink,
  },
  lede: {
    ...textStyles.body,
    fontSize: 20,
    lineHeight: 26,
    marginTop: spacing.sm,
    color: colors.inkSoft,
  },
  steps: {
    marginTop: 40,
  },
  rail: {
    position: "absolute",
    left: 19,
    top: 30,
    bottom: 30,
    borderLeftWidth: 1.5,
    borderStyle: "dashed",
    borderColor: colors.hairline,
  },
  step: {
    minHeight: 64,
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  number: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: colors.ink,
    backgroundColor: colors.card,
    alignItems: "center",
    justifyContent: "center",
  },
  numberCurrent: {
    backgroundColor: colors.ink,
  },
  stepText: {
    ...textStyles.heading,
    color: colors.ink,
  },
  error: {
    ...textStyles.caption,
    textAlign: "center",
    color: colors.danger,
  },
});
