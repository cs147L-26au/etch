import { Pressable, StyleSheet, Text, View } from "react-native";

import { promptCategories } from "@/domain/catalog";
import { speciesName } from "@/domain/flowerLifecycle";
import { formatSeedNumber } from "@/domain/seedPackets";
import type { Prompt, Seed } from "@/domain/types";
import { colors, maxScale, textStyles } from "@/theme";

import MonoLabel from "./MonoLabel";
import PaperCard from "./PaperCard";
import SpeciesArt from "./SpeciesArt";

type SeedPromptCardProps = {
  seed: Seed;
  prompt: Prompt;
  tilt?: number;
  /** Without it, the card is not a button (O.3, the draw screen). */
  onPress?: () => void;
  accessibilityHint?: string;
};

/** A seed with the flower it grows (O.2, O.3, the draw screen). */
const SeedPromptCard = ({
  seed,
  prompt,
  tilt = 0,
  onPress,
  accessibilityHint,
}: SeedPromptCardProps) => {
  const category = promptCategories[prompt.categoryId];
  const species = category.defaultSpeciesId;
  const label = `${formatSeedNumber(seed.number)}, ${category.displayName}. ${prompt.body} Grows a ${speciesName(species).toLowerCase()}.`;

  const card = (
    <PaperCard tilt={tilt} contentStyle={styles.content}>
      <View style={styles.text}>
        <MonoLabel size="small">{formatSeedNumber(seed.number)}</MonoLabel>
        <Text maxFontSizeMultiplier={maxScale.title} style={styles.title}>{category.displayName}</Text>
        <Text style={styles.prompt}>{prompt.body}</Text>
        <MonoLabel size="small" style={styles.grows}>
          {`Grows a ${speciesName(species).toLowerCase()}`}
        </MonoLabel>
      </View>
      <SpeciesArt speciesId={species} size={64} tilt={-6} />
    </PaperCard>
  );

  if (!onPress) {
    return (
      <View accessible accessibilityLabel={label}>
        {card}
      </View>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      style={({ pressed }) => pressed && styles.pressed}
    >
      {card}
    </Pressable>
  );
};

export default SeedPromptCard;

const styles = StyleSheet.create({
  content: {
    minHeight: 104,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    paddingTop: 21,
    paddingBottom: 12,
    paddingLeft: 18,
    paddingRight: 14,
  },
  text: {
    flex: 1,
  },
  title: {
    ...textStyles.title,
    marginTop: 2,
    color: colors.ink,
  },
  prompt: {
    ...textStyles.bodySmall,
    marginTop: 5,
    color: colors.ink,
  },
  grows: {
    marginTop: 6,
  },
  pressed: {
    opacity: 0.85,
  },
});
