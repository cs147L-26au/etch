import { useRouter } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import { getPrompt } from "@/domain/catalog";
import type { SeedId } from "@/domain/types";
import { useTodaySeedPacket } from "@/state/SeedPacketProvider";
import BackLink from "@/ui/BackLink";
import HeaderAction from "@/ui/HeaderAction";
import { ChevronRightIcon, PencilIcon } from "@/ui/icons";
import PaperScreen from "@/ui/PaperScreen";
import PillButton from "@/ui/PillButton";
import SeedPromptCard from "@/ui/SeedPromptCard";
import TextLink from "@/ui/TextLink";
import { colors, maxScale, spacing, textStyles } from "@/theme";

import StepHeader from "./components/StepHeader";
import useFinishTour from "./useFinishTour";

type DrawItScreenProps = {
  seedId: SeedId;
};

/** O.3: draw the seed's prompt on paper. No timer. */
const DrawItScreen = ({ seedId }: DrawItScreenProps) => {
  const router = useRouter();
  const { seeds } = useTodaySeedPacket();
  const { finish } = useFinishTour();
  const seed = seeds.find((item) => item.id === seedId);
  const prompt = seed ? getPrompt(seed.promptId) : undefined;

  return (
    <PaperScreen
      header={
        <>
          <BackLink label="Back" onPress={() => router.back()} />
          <HeaderAction label="Skip tour" onPress={() => void finish()} accessibilityHint="Opens Home" />
        </>
      }
      footer={
        <>
          <PillButton
            label="I've drawn it"
            onPress={() => router.push({ pathname: "/onboarding/snap", params: { seedId } })}
            icon={<ChevronRightIcon color={colors.cream} />}
            iconPosition="end"
          />
          <TextLink
            label="Not outside now? Try later"
            onPress={() => void finish()}
            accessibilityHint="Ends the tour and opens Home"
          />
        </>
      }
    >
      <StepHeader step={2} name="Draw" />
      <Text maxFontSizeMultiplier={maxScale.display} accessibilityRole="header" style={styles.title}>
        Draw it on paper
      </Text>
      <Text style={styles.lede}>Look around and sketch what you find. There's no timer.</Text>
      {seed && prompt && (
        <View style={styles.seed}>
          <SeedPromptCard seed={seed} prompt={prompt} tilt={-0.6} />
        </View>
      )}
      <View style={styles.note}>
        <PencilIcon color={colors.inkMuted} />
        <Text style={styles.noteText}>Messy is fine</Text>
      </View>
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
  lede: {
    ...textStyles.body,
    marginTop: 10,
    color: colors.inkSoft,
  },
  seed: {
    marginTop: spacing.lg,
  },
  note: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    marginTop: spacing.lg,
    alignSelf: "center",
  },
  noteText: {
    ...textStyles.body,
    color: colors.inkMuted,
  },
});
