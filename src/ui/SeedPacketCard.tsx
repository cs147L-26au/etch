import { Pressable, StyleSheet, Text, View } from "react-native";

import { promptCategories } from "@/domain/catalog";
import { speciesName } from "@/domain/flowerLifecycle";
import type { Prompt, SpeciesId } from "@/domain/types";
import { colors, spacing, textStyles } from "@/theme";

import FlowerWithSeeds from "./FlowerWithSeeds";
import { CheckIcon, ChevronRightIcon } from "./icons";
import MonoLabel from "./MonoLabel";
import PaperCard from "./PaperCard";

type SeedPacketCardProps = {
  prompt: Prompt;
  /** The flower planted from this seed today, if any: the packet then shows "Planted today". */
  plantedSpeciesId: SpeciesId | null;
  onPress: () => void;
  accessibilityHint?: string;
};

/**
 * One seed as a flat kraft seed packet (Home H.0, H.2, and the tour O.2): the flower it
 * grows, with its seeds, on the left; the prompt and a "Pick seed" link on the right.
 * A planted seed shows "Planted today" instead, and is not a button.
 */
const SeedPacketCard = ({
  prompt,
  plantedSpeciesId,
  onPress,
  accessibilityHint = "Opens the drawing step for this seed",
}: SeedPacketCardProps) => {
  const planted = plantedSpeciesId !== null;
  const categoryName = promptCategories[prompt.categoryId].displayName;
  const speciesId = plantedSpeciesId ?? promptCategories[prompt.categoryId].defaultSpeciesId;
  const grows = `Grows a ${speciesName(speciesId).toLowerCase()}.`;

  const content = (
    <PaperCard paper="kraft" edge="note" shadow={false} contentStyle={styles.content}>
      <FlowerWithSeeds speciesId={speciesId} size={56} tilt={-8} />
      <View style={styles.column}>
        <Text style={styles.prompt}>{prompt.body}</Text>
        {planted ? (
          <View style={styles.plantedRow}>
            <CheckIcon size={13} color={colors.inkOnKraft} />
            <MonoLabel size="small" color={colors.inkOnKraft}>
              Planted today
            </MonoLabel>
          </View>
        ) : (
          // Looks like a button; the whole packet is the button, so this is not its own control.
          <View style={styles.action}>
            <Text style={styles.actionLabel}>Pick seed</Text>
            <ChevronRightIcon size={14} color={colors.ink} />
          </View>
        )}
      </View>
    </PaperCard>
  );

  if (planted) {
    return (
      <View accessible accessibilityLabel={`${categoryName} seed, planted today. ${prompt.body} ${grows}`}>
        {content}
      </View>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${categoryName} seed. ${prompt.body} ${grows}`}
      accessibilityHint={accessibilityHint}
      style={({ pressed }) => pressed && styles.pressed}
    >
      {content}
    </Pressable>
  );
};

export default SeedPacketCard;

const styles = StyleSheet.create({
  // The flower and the prompt line up at the top, clear of the dashed tear line.
  content: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 14,
    paddingTop: spacing.lg,
    paddingBottom: spacing.md,
    paddingHorizontal: 18,
  },
  // The prompt, then the button under it, beside the flower.
  column: {
    flex: 1,
    alignItems: "flex-start",
  },
  prompt: {
    ...textStyles.body,
    color: colors.ink,
  },
  plantedRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: spacing.sm,
  },
  // A light text link: the whole packet is the button.
  action: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: spacing.xs,
  },
  actionLabel: {
    ...textStyles.bodySmall,
    color: colors.ink,
    textDecorationLine: "underline",
  },
  pressed: {
    opacity: 0.9,
    transform: [{ scale: 0.98 }],
  },
});
