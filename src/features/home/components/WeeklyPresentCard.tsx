import { StyleSheet, Text, View } from "react-native";

import type { SpeciesId } from "@/domain/types";
import MonoLabel from "@/ui/MonoLabel";
import SpeciesArt from "@/ui/SpeciesArt";
import { colors, maxScale, paperShadow, spacing, textStyles } from "@/theme";

type WeeklyPresentCardProps = {
  growingCount: number;
  /** "Sunday" */
  presentWeekday: string;
  /** "in 2 days" */
  presentIn: string;
};

const previewSpecies: SpeciesId[] = ["geranium", "cherry-blossom", "pressed-larkspur"];

/**
 * The weekly present teaser on Home (H.0). Static for task 1: the bouquet
 * itself comes with task 3.
 */
const WeeklyPresentCard = ({ growingCount, presentWeekday, presentIn }: WeeklyPresentCardProps) => {
  const message =
    growingCount === 0
      ? "Plant a few sketches. Etch ties them into a bouquet for you."
      : `${growingCount} ${growingCount === 1 ? "flower is" : "flowers are"} growing for it.`;

  return (
    <View
      accessible
      accessibilityLabel={`Weekly present arrives ${presentWeekday}, ${presentIn}. ${message}`}
      style={styles.root}
    >
      <View style={styles.art}>
        {previewSpecies.map((speciesId, index) => (
          <SpeciesArt
            key={speciesId}
            speciesId={speciesId}
            size={38}
            tilt={[-12, 10, 0][index]}
            style={[styles.artItem, artPositions[index]]}
          />
        ))}
      </View>
      <View style={styles.text}>
        <MonoLabel size="small">{`Weekly present ${presentIn}`}</MonoLabel>
        <Text maxFontSizeMultiplier={maxScale.title} style={styles.title}>{`Arrives ${presentWeekday}`}</Text>
        <Text style={styles.message}>{message}</Text>
      </View>
    </View>
  );
};

export default WeeklyPresentCard;

const artPositions = [
  { left: -1, top: 14 },
  { left: 25, top: 10 },
  { left: 12, top: 0 },
];

const styles = StyleSheet.create({
  root: {
    ...paperShadow,
    shadowOpacity: 0.08,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    minHeight: 112,
    paddingVertical: spacing.sm,
    paddingHorizontal: 18,
    backgroundColor: colors.frostedCard,
  },
  art: {
    width: 64,
    height: 64,
    opacity: 0.55,
  },
  artItem: {
    position: "absolute",
  },
  text: {
    flex: 1,
  },
  title: {
    ...textStyles.heading,
    marginTop: 5,
    color: colors.ink,
  },
  message: {
    ...textStyles.caption,
    marginTop: 3,
    color: colors.inkMuted,
  },
});
