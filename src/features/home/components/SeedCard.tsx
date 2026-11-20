import { Image, Pressable, StyleSheet, Text, View } from "react-native";

import { formatSeedNumber } from "@/domain/seedPackets";
import { promptExampleArt } from "@/ui/art";
import { CheckIcon } from "@/ui/icons";
import MonoLabel from "@/ui/MonoLabel";
import PaperCard from "@/ui/PaperCard";
import SpeciesArt from "@/ui/SpeciesArt";
import useLargeText from "@/ui/useLargeText";
import { colors, maxScale, textStyles } from "@/theme";

import type { HomeSeed } from "../useHomeSeeds";

type SeedCardProps = {
  item: HomeSeed;
  tilt: number;
  onPress: () => void;
};

/** One seed on Home (H.0, H.2). A planted seed shows its flower and is not a button. */
const SeedCard = ({ item, tilt, onPress }: SeedCardProps) => {
  const { seed, prompt, categoryName, plantedFlower } = item;
  const planted = plantedFlower !== null;
  // At large text sizes the art goes under the text, so the prompt gets the full width.
  const stacked = useLargeText();

  const content = (
    <PaperCard tilt={tilt} contentStyle={[styles.content, stacked && styles.contentStacked]}>
      <View style={[styles.text, stacked && styles.textStacked]}>
        <MonoLabel size="small">{formatSeedNumber(seed.number)}</MonoLabel>
        <Text maxFontSizeMultiplier={maxScale.title} style={styles.title}>{categoryName}</Text>
        <Text style={styles.prompt}>{prompt.body}</Text>
        {planted && (
          <View style={styles.plantedRow}>
            <CheckIcon size={13} color={colors.inkMuted} />
            <MonoLabel size="small">Planted today</MonoLabel>
          </View>
        )}
      </View>
      {planted ? (
        <View style={stacked && styles.artStacked}>
          <SpeciesArt speciesId={plantedFlower.speciesId} size={64} tilt={-8} />
        </View>
      ) : (
        <Image
          source={promptExampleArt[prompt.categoryId]}
          style={[
            styles.example,
            stacked && styles.artStacked,
            { transform: [{ rotate: `${-tilt * 2.5}deg` }] },
          ]}
          accessible={false}
        />
      )}
    </PaperCard>
  );

  if (planted) {
    return (
      <View accessible accessibilityLabel={`${categoryName} seed, planted today. ${prompt.body}`}>
        {content}
      </View>
    );
  }

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${formatSeedNumber(seed.number)}, ${categoryName}. ${prompt.body}`}
      accessibilityHint="Opens the drawing step for this seed"
      style={({ pressed }) => pressed && styles.pressed}
    >
      {content}
    </Pressable>
  );
};

export default SeedCard;

const styles = StyleSheet.create({
  content: {
    minHeight: 92,
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    paddingTop: 12,
    paddingBottom: 12,
    paddingLeft: 18,
    paddingRight: 16,
  },
  contentStacked: {
    flexDirection: "column",
    alignItems: "stretch",
    gap: 12,
  },
  text: {
    flex: 1,
    minWidth: 0,
  },
  // In a column, flex: 1 would let the text collapse; size it to its content instead.
  textStacked: {
    flex: 0,
  },
  artStacked: {
    alignSelf: "flex-end",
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
  plantedRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 8,
  },
  example: {
    width: 58,
    height: 58,
    borderWidth: 3,
    borderColor: colors.card,
  },
  pressed: {
    opacity: 0.85,
  },
});
