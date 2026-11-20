import { Image, Pressable, StyleSheet, Text, View } from "react-native";

import { formatSeedNumber } from "@/domain/seedPackets";
import { promptExampleArt } from "@/ui/art";
import { CheckIcon } from "@/ui/icons";
import MonoLabel from "@/ui/MonoLabel";
import PaperCard from "@/ui/PaperCard";
import SpeciesArt from "@/ui/SpeciesArt";
import { colors, textStyles } from "@/theme";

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

  const content = (
    <PaperCard tilt={tilt} contentStyle={styles.content}>
      <View style={styles.text}>
        <MonoLabel size="small">{formatSeedNumber(seed.number)}</MonoLabel>
        <Text style={styles.title}>{categoryName}</Text>
        <Text style={styles.prompt}>{prompt.body}</Text>
        {planted && (
          <View style={styles.plantedRow}>
            <CheckIcon size={13} color={colors.inkMuted} />
            <MonoLabel size="small">Planted today</MonoLabel>
          </View>
        )}
      </View>
      {planted ? (
        <SpeciesArt speciesId={plantedFlower.speciesId} size={64} tilt={-8} />
      ) : (
        <Image
          source={promptExampleArt[prompt.categoryId]}
          style={[styles.example, { transform: [{ rotate: `${-tilt * 2.5}deg` }] }]}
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
      accessibilityLabel={`${categoryName} seed, ${formatSeedNumber(seed.number)}. ${prompt.body}`}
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
  text: {
    flex: 1,
    minWidth: 0,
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
