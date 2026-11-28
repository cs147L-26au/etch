import { StyleSheet, Text, View } from "react-native";

import type { SpeciesId } from "@/domain/types";
import Countdown from "@/ui/Countdown";
import MonoLabel from "@/ui/MonoLabel";
import PillButton from "@/ui/PillButton";
import SpeciesArt from "@/ui/SpeciesArt";
import { colors, maxScale, paperShadow, spacing, textStyles } from "@/theme";

type WeeklyPresentCardProps = {
  /** A present has arrived and waits to be opened (Sunday 9:00 am or later). */
  ready: boolean;
  /** Flowers growing for the next present. */
  growingCount: number;
  /** When the next present arrives. */
  arrivesAt: Date;
  /** "Sunday" */
  presentWeekday: string;
  onOpen: () => void;
};

const previewSpecies: SpeciesId[] = ["geranium", "cherry-blossom", "pressed-larkspur"];

/** The weekly present on Home: a countdown to Sunday 9:00 am (H.0), then "Open" (H.1). */
const WeeklyPresentCard = ({ ready, growingCount, arrivesAt, presentWeekday, onOpen }: WeeklyPresentCardProps) => {
  if (ready) {
    return (
      <View style={styles.root}>
        <View style={styles.text}>
          <MonoLabel size="small">Weekly bouquet</MonoLabel>
          <Text maxFontSizeMultiplier={maxScale.title} style={styles.title}>Your present is ready</Text>
        </View>
        <PillButton label="Open" size="compact" onPress={onOpen} accessibilityHint="Opens your weekly present" />
      </View>
    );
  }

  const message =
    growingCount === 0
      ? "Plant a few sketches. Etch ties them into a bouquet for you."
      : `${growingCount} ${growingCount === 1 ? "sketch is" : "sketches are"} locked until then.`;

  return (
    <View style={styles.root}>
      <View style={styles.art} accessible={false}>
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
        <Countdown until={arrivesAt} prefix="Weekly present in" doneLabel="Weekly present" />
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
