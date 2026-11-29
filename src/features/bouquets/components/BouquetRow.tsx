import { Pressable, StyleSheet, Text, View } from "react-native";

import type { SpeciesId } from "@/domain/types";
import { ChevronRightIcon } from "@/ui/icons";
import MonoLabel from "@/ui/MonoLabel";
import { colors, maxScale, radii, textStyles } from "@/theme";

import WrappedBouquet from "./WrappedBouquet";

type BouquetRowProps = {
  /** "Weekly bouquet, Nov 22" */
  title: string;
  /** The bouquet's flowers, as in its wrapped bouquet. */
  species: SpeciesId[];
  chip: { label: string; tone: "etch" | "ready" };
  onPress: () => void;
};

const thumbWidth = 64;

/** One bouquet in the Bouquets list (3.8, 3.10), with a small copy of its wrapped bouquet. */
const BouquetRow = ({ title, species, chip, onPress }: BouquetRowProps) => (
  <Pressable
    onPress={onPress}
    accessibilityRole="button"
    accessibilityLabel={`${title}, ${chip.label}`}
    style={({ pressed }) => [styles.root, pressed && styles.pressed]}
  >
    <View importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
      <WrappedBouquet species={species} width={thumbWidth} still cropTails />
    </View>
    <View style={styles.text}>
      <Text maxFontSizeMultiplier={maxScale.title} style={styles.title}>
        {title}
      </Text>
      <View style={[styles.chip, chip.tone === "ready" ? styles.chipReady : styles.chipEtch]}>
        <MonoLabel size="small" color={chip.tone === "ready" ? colors.cream : colors.onEtchChip}>
          {chip.label}
        </MonoLabel>
      </View>
    </View>
    <ChevronRightIcon color={colors.inkMuted} />
  </Pressable>
);

export default BouquetRow;

const styles = StyleSheet.create({
  root: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    minHeight: 92,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderColor: colors.row,
  },
  pressed: {
    opacity: 0.7,
  },
  text: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    ...textStyles.heading,
    fontSize: 22,
    color: colors.ink,
  },
  chip: {
    alignSelf: "flex-start",
    marginTop: 7,
    paddingVertical: 3,
    paddingHorizontal: 9,
    borderRadius: radii.pill,
  },
  chipEtch: {
    backgroundColor: colors.etchChip,
  },
  chipReady: {
    backgroundColor: colors.ink,
  },
});
