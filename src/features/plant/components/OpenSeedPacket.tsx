import { StyleSheet, Text, View } from "react-native";
import Svg, { Ellipse } from "react-native-svg";

import type { SpeciesId } from "@/domain/types";
import MonoLabel from "@/ui/MonoLabel";
import PaperCard from "@/ui/PaperCard";
import SpeciesArt from "@/ui/SpeciesArt";
import { colors, maxScale, radii, spacing, textStyles } from "@/theme";

type OpenSeedPacketProps = {
  /** "Color" */
  categoryName: string;
  speciesId: SpeciesId;
  /** "Cherry blossom" */
  speciesLabel: string;
  prompt: string;
  /** "Go outside and look" */
  steps: string[];
  ideas: string[];
};

// A few seeds spilled around the flower: x, y, rotation.
const seeds = [
  { x: 18, y: 70, r: -30 },
  { x: 34, y: 86, r: 20 },
  { x: 150, y: 76, r: 40 },
  { x: 166, y: 58, r: -10 },
  { x: 142, y: 94, r: 70 },
];

/**
 * The seed the user picked, as an opened kraft seed packet: its flower with a few
 * seeds, the prompt, how to grow it (look, draw, snap) and ideas to look for.
 */
const OpenSeedPacket = ({ categoryName, speciesId, speciesLabel, prompt, steps, ideas }: OpenSeedPacketProps) => (
  <PaperCard paper="kraft" edge="note" contentStyle={styles.content}>
    <MonoLabel size="small" color={colors.inkOnKraft} style={styles.centered}>
      {`Etch Seed Co., ${categoryName} seed`}
    </MonoLabel>

    <View style={styles.art} accessible={false}>
      <Svg width={184} height={110} style={StyleSheet.absoluteFill}>
        {seeds.map((seed, index) => (
          <Ellipse
            key={index}
            cx={seed.x}
            cy={seed.y}
            rx={5}
            ry={3}
            fill={colors.seed}
            transform={`rotate(${seed.r} ${seed.x} ${seed.y})`}
          />
        ))}
      </Svg>
      <SpeciesArt speciesId={speciesId} size={110} tilt={-6} />
    </View>
    <MonoLabel size="small" color={colors.inkOnKraft} style={styles.centered}>
      {`Grows a ${speciesLabel.toLowerCase()}`}
    </MonoLabel>

    <Text maxFontSizeMultiplier={maxScale.title} accessibilityRole="header" style={styles.prompt}>
      {prompt}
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

    <MonoLabel color={colors.inkOnKraft} style={styles.ideasLabel}>
      Ideas
    </MonoLabel>
    <View style={styles.ideas}>
      {ideas.map((idea) => (
        <View key={idea} style={styles.idea}>
          <Text style={styles.ideaText}>{idea}</Text>
        </View>
      ))}
    </View>
  </PaperCard>
);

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
    alignItems: "center",
    justifyContent: "center",
    width: 184,
    height: 120,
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
  ideasLabel: {
    marginTop: spacing.lg,
  },
  ideas: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  idea: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: radii.pill,
    borderWidth: 1,
    borderColor: colors.hairline,
    backgroundColor: colors.kraftChip,
  },
  ideaText: {
    ...textStyles.caption,
    color: colors.ink,
  },
});
