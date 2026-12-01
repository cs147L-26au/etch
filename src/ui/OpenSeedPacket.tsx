import { StyleSheet, Text, View } from "react-native";

import { speciesForPrompt, speciesName } from "@/domain/flowerLifecycle";
import type { Prompt } from "@/domain/types";
import { colors, maxScale, spacing, textStyles } from "@/theme";

import { drawSteps } from "./drawGuide";
import FlowerWithSeeds from "./FlowerWithSeeds";
import MonoLabel from "./MonoLabel";
import PaperCard from "./PaperCard";

type OpenSeedPacketProps = {
  /** Null: planting without a seed. Plain paper, no flower or seeds, just the steps. */
  prompt: Prompt | null;
};

/**
 * The seed the user picked, as an opened kraft seed packet: its flower with a few
 * seeds, the prompt, and how to grow it (look, draw, plant).
 * Used after tapping a seed on Home, and in the tour (O.3). Without a seed it is
 * plain paper with just the steps.
 */
const OpenSeedPacket = ({ prompt }: OpenSeedPacketProps) => {
  const speciesId = speciesForPrompt(prompt ?? undefined);
  const steps = drawSteps;

  return (
  <PaperCard paper={prompt ? "kraft" : "white"} edge="note" contentStyle={styles.content}>
    {prompt && (
      <>
        <View style={styles.art}>
          <FlowerWithSeeds speciesId={speciesId} size={110} />
        </View>
        <MonoLabel size="small" color={colors.inkOnKraft} style={styles.centered}>
          {`Grows a ${speciesName(speciesId).toLowerCase()}`}
        </MonoLabel>
      </>
    )}

    <Text maxFontSizeMultiplier={maxScale.title} accessibilityRole="header" style={styles.prompt}>
      {prompt ? prompt.body : "No seed. Draw anything that catches your eye."}
    </Text>

    <View style={styles.rule} />

    <MonoLabel color={colors.inkOnKraft}>How to grow it</MonoLabel>
    <View style={styles.steps}>
      {steps.map((step, index) => (
        <View key={step} style={styles.step}>
          <View style={styles.stepNumber}>
            <MonoLabel size="small" color={colors.cream}>
              {String(index + 1)}
            </MonoLabel>
          </View>
          <Text maxFontSizeMultiplier={maxScale.title} style={styles.stepTitle}>
            {step}
          </Text>
        </View>
      ))}
    </View>
  </PaperCard>
  );
};

export default OpenSeedPacket;

const styles = StyleSheet.create({
  content: {
    paddingTop: spacing.lg,
    paddingBottom: spacing.lg,
    paddingHorizontal: 20,
  },
  centered: {
    alignSelf: "center",
  },
  art: {
    alignSelf: "center",
    marginTop: spacing.sm,
  },
  prompt: {
    ...textStyles.title,
    marginTop: spacing.md,
    textAlign: "center",
    color: colors.ink,
  },
  rule: {
    marginVertical: spacing.lg,
    borderTopWidth: 1.5,
    borderStyle: "dashed",
    borderColor: colors.inkFaint,
  },
  steps: {
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  step: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  stepNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.ink,
  },
  stepTitle: {
    ...textStyles.heading,
    flex: 1,
    fontSize: 22,
    color: colors.ink,
  },
});
