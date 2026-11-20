import { Pressable, StyleSheet, Text, View } from "react-native";

import { isGrowing, speciesName } from "@/domain/flowerLifecycle";
import type { Flower } from "@/domain/types";
import { formatTime } from "@/ui/format";
import { ChevronRightIcon, GrowingBudIcon, LockIcon } from "@/ui/icons";
import MonoLabel from "@/ui/MonoLabel";
import SpeciesArt from "@/ui/SpeciesArt";
import { colors, maxScale, textStyles } from "@/theme";

type FlowerListRowProps = {
  flower: Flower;
  onPress: () => void;
};

/** One flower in the Sketches list (2.9). */
const FlowerListRow = ({ flower, onPress }: FlowerListRowProps) => {
  const growing = isGrowing(flower);
  // Flowers planted with location off have no place name: the row then says "Sketch".
  const title = flower.placeName ?? "Sketch";
  const meta = formatTime(flower.plantedAt);
  const status = growing ? "growing" : speciesName(flower.speciesId);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${title}, ${meta}, ${status}`}
      accessibilityHint={growing ? "Shows when it blooms" : "Opens the flower"}
      style={({ pressed }) => [styles.root, pressed && styles.pressed]}
    >
      <View style={styles.icon}>
        {growing ? (
          <View style={styles.budCircle}>
            <GrowingBudIcon size={30} />
          </View>
        ) : (
          <SpeciesArt speciesId={flower.speciesId} size={52} />
        )}
      </View>
      <View style={styles.text}>
        <Text maxFontSizeMultiplier={maxScale.title} style={styles.place}>{title}</Text>
        <View style={styles.metaRow}>
          <MonoLabel size="small">{meta}</MonoLabel>
          {growing && (
            <View style={styles.growing}>
              <LockIcon size={11} color={colors.inkMuted} />
              <MonoLabel size="small">Growing</MonoLabel>
            </View>
          )}
        </View>
      </View>
      {/* A growing flower does not open a detail screen, so it has no arrow. */}
      {!growing && <ChevronRightIcon color={colors.inkMuted} />}
    </Pressable>
  );
};

export default FlowerListRow;

const styles = StyleSheet.create({
  root: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    minHeight: 78,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderColor: colors.row,
  },
  pressed: {
    opacity: 0.7,
  },
  icon: {
    width: 52,
    alignItems: "center",
  },
  budCircle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.hairline,
  },
  text: {
    flex: 1,
  },
  place: {
    ...textStyles.heading,
    fontSize: 20,
    color: colors.ink,
  },
  metaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    columnGap: 12,
    marginTop: 2,
  },
  growing: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
});
