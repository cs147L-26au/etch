import { useRouter } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import { getPrompt } from "@/domain/catalog";
import { useTodaySeedPacket } from "@/state/SeedPacketProvider";
import BackLink from "@/ui/BackLink";
import HeaderAction from "@/ui/HeaderAction";
import PaperScreen from "@/ui/PaperScreen";
import SeedPromptCard from "@/ui/SeedPromptCard";
import StatusMessage from "@/ui/StatusMessage";
import { colors, maxScale, spacing, textStyles } from "@/theme";

import StepHeader from "./components/StepHeader";
import useFinishTour from "./useFinishTour";

const tilts = [-0.6, 0.5, -0.4];

/** O.2: today's real seeds. The one the user taps becomes their first flower. */
const PickSeedScreen = () => {
  const router = useRouter();
  const { seeds, loading, error, reload } = useTodaySeedPacket();
  const { finish } = useFinishTour();

  const renderSeeds = () => {
    if (loading && seeds.length === 0) {
      return <StatusMessage kind="loading" message="Getting today's seeds" />;
    }

    if (error) {
      return <StatusMessage kind="error" message={error} onRetry={reload} />;
    }

    return seeds.flatMap((seed, index) => {
      const prompt = getPrompt(seed.promptId);

      return prompt
        ? [
            <SeedPromptCard
              key={seed.id}
              seed={seed}
              prompt={prompt}
              tilt={tilts[index % tilts.length]}
              onPress={() => router.push({ pathname: "/onboarding/draw", params: { seedId: seed.id } })}
              accessibilityHint="Picks this seed for your first flower"
            />,
          ]
        : [];
    });
  };

  return (
    <PaperScreen
      header={
        <>
          <BackLink label="Back" onPress={() => router.back()} />
          <HeaderAction label="Skip tour" onPress={() => void finish()} accessibilityHint="Opens Home" />
        </>
      }
      footer={<Text style={styles.hint}>Tap a seed to try it</Text>}
    >
      <StepHeader step={1} name="Seed" />
      <Text maxFontSizeMultiplier={maxScale.display} accessibilityRole="header" style={styles.title}>
        Pick a seed
      </Text>
      <Text style={styles.lede}>
        A seed is a small prompt. You get three every day, and each grows a different flower.
      </Text>
      <View style={styles.seeds}>{renderSeeds()}</View>
    </PaperScreen>
  );
};

export default PickSeedScreen;

const styles = StyleSheet.create({
  title: {
    ...textStyles.screenTitle,
    fontSize: 32,
    marginTop: spacing.lg,
    color: colors.ink,
  },
  lede: {
    ...textStyles.body,
    marginTop: 10,
    color: colors.inkSoft,
  },
  seeds: {
    marginTop: spacing.lg,
    gap: spacing.md,
  },
  hint: {
    ...textStyles.bodySmall,
    textAlign: "center",
    color: colors.inkMuted,
  },
});
