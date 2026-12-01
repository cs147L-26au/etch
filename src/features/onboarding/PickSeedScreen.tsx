import { useRouter } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import { getPrompt } from "@/domain/catalog";
import { useTodaySeedPacket } from "@/state/SeedPacketProvider";
import BackLink from "@/ui/BackLink";
import TextLink from "@/ui/TextLink";
import PaperScreen from "@/ui/PaperScreen";
import PillButton from "@/ui/PillButton";
import SeedPacketCard from "@/ui/SeedPacketCard";
import StatusMessage from "@/ui/StatusMessage";
import { colors, maxScale, spacing, textStyles } from "@/theme";

import StepHeader from "./components/StepHeader";
import useFinishTour from "./useFinishTour";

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

    return seeds.flatMap((seed) => {
      const prompt = getPrompt(seed.promptId);

      return prompt
        ? [
            <SeedPacketCard
              key={seed.id}
              prompt={prompt}
              plantedSpeciesId={null}
              onPress={() => router.push({ pathname: "/onboarding/draw", params: { seedId: seed.id } })}
              accessibilityHint="Picks this seed for your first flower"
            />,
          ]
        : [];
    });
  };

  return (
    <PaperScreen
      header={<BackLink label="Back" onPress={() => router.back()} />}
      footer={
        <>
          <PillButton
            label="Plant sketch without a seed"
            variant="outline"
            onPress={() => router.push("/onboarding/draw")}
            accessibilityHint="Draw anything, then snap it"
          />
          <TextLink label="End tour" onPress={() => void finish()} accessibilityHint="Ends the tour and opens Home" />
        </>
      }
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
});
