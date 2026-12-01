import { useRouter } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import { getPrompt } from "@/domain/catalog";
import type { SeedId } from "@/domain/types";
import { useTodaySeedPacket } from "@/state/SeedPacketProvider";
import BackLink from "@/ui/BackLink";
import { ChevronRightIcon } from "@/ui/icons";
import PaperScreen from "@/ui/PaperScreen";
import PillButton from "@/ui/PillButton";
import OpenSeedPacket from "@/ui/OpenSeedPacket";
import TextLink from "@/ui/TextLink";
import { colors, maxScale, spacing, textStyles } from "@/theme";

import StepHeader from "./components/StepHeader";
import useFinishTour from "./useFinishTour";

type DrawItScreenProps = {
  /** Null: planting without a seed. */
  seedId: SeedId | null;
};

/** O.3: draw the seed's prompt on paper. No timer. */
const DrawItScreen = ({ seedId }: DrawItScreenProps) => {
  const router = useRouter();
  const { seeds } = useTodaySeedPacket();
  const { finish } = useFinishTour();
  const seed = seedId ? seeds.find((item) => item.id === seedId) : undefined;
  const prompt = seed ? getPrompt(seed.promptId) : undefined;

  return (
    <PaperScreen
      header={<BackLink label="Back" onPress={() => router.back()} />}
      footer={
        <>
          <PillButton
            label="I've drawn it"
            onPress={() =>
              router.push(seedId ? { pathname: "/onboarding/snap", params: { seedId } } : "/onboarding/snap")
            }
            icon={<ChevronRightIcon color={colors.cream} />}
            iconPosition="end"
          />
          <TextLink label="End tour" onPress={() => void finish()} accessibilityHint="Ends the tour and opens Home" />
        </>
      }
    >
      <StepHeader step={2} name="Draw" />
      <Text maxFontSizeMultiplier={maxScale.display} accessibilityRole="header" style={styles.title}>
        Draw it on paper
      </Text>
      {(prompt || !seedId) && (
        <View style={styles.seed}>
          <OpenSeedPacket prompt={prompt ?? null} />
        </View>
      )}
    </PaperScreen>
  );
};

export default DrawItScreen;

const styles = StyleSheet.create({
  title: {
    ...textStyles.screenTitle,
    fontSize: 32,
    marginTop: spacing.lg,
    color: colors.ink,
  },
  seed: {
    marginTop: spacing.lg,
  },
});
