import { Pressable, StyleSheet, Text, View } from "react-native";

import { promptCategories } from "@/domain/catalog";
import { speciesName } from "@/domain/flowerLifecycle";
import { formatSeedNumber } from "@/domain/seedPackets";
import type { Prompt, Seed } from "@/domain/types";
import MonoLabel from "@/ui/MonoLabel";
import PaperCard from "@/ui/PaperCard";
import SpeciesArt from "@/ui/SpeciesArt";
import { colors, textStyles } from "@/theme";

type TourSeedCardProps = {
  seed: Seed;
  prompt: Prompt;
  tilt?: number;
  /** Without it, the card is not a button (O.3). */
  onPress?: () => void;
};

/** A seed with the flower it grows (O.2, O.3). */
const TourSeedCard = ({ seed, prompt, tilt = 0, onPress }: TourSeedCardProps) => {
  const category = promptCategories[prompt.categoryId];
  const species = category.defaultSpeciesId;
  const label = `${category.displayName} seed, ${formatSeedNumber(seed.number)}. ${prompt.body} Grows a ${speciesName(species).toLowerCase()}.`;

  const card = (
    <PaperCard tilt={tilt} contentStyle={styles.content}>
      <View style={styles.text}>
        <MonoLabel size="small">{formatSeedNumber(seed.number)}</MonoLabel>
        <Text style={styles.title}>{category.displayName}</Text>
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
      accessibilityHint="Picks this seed for your first flower"
      style={({ pressed }) => pressed && styles.pressed}
    >
      {card}
    </Pressable>
  );
};

export default TourSeedCard;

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
