import { Pressable, StyleSheet, Text, View } from "react-native";

import type { SpeciesId } from "@/domain/types";
import { ChevronRightIcon } from "@/ui/icons";
import MonoLabel from "@/ui/MonoLabel";
import WrappedBouquet from "@/ui/WrappedBouquet";
import { colors, maxScale, radii, textStyles } from "@/theme";

/**
 * etch: "From Etch" (a weekly present). ready: "Ready to open".
 * scheduled (solid), draft (dashed), sent (outlined): a bouquet you made (3.8).
 */
export type BouquetChipTone = "etch" | "ready" | "scheduled" | "draft" | "sent";

type BouquetRowProps = {
  /** "Weekly bouquet, Nov 22", "For Maya’s birthday" */
  title: string;
  /** "To Maya Chen, Dec 2 at 8:00 am", "From Leo, Nov 12". Optional. */
  subtitle?: string;
  /** The bouquet's flowers, as in its wrapped bouquet. */
  species: SpeciesId[];
  chip: { label: string; tone: BouquetChipTone };
  onPress: () => void;
};

const thumbWidth = 64;

const chipText: Record<BouquetChipTone, string> = {
  etch: colors.onEtchChip,
  ready: colors.cream,
  scheduled: colors.cream,
  draft: colors.inkMuted,
  sent: colors.ink,
};

/** One bouquet in the Bouquets list (3.8, 3.10), with a small copy of its wrapped bouquet. */
const BouquetRow = ({ title, subtitle, species, chip, onPress }: BouquetRowProps) => (
  <Pressable
    onPress={onPress}
    accessibilityRole="button"
    accessibilityLabel={[title, subtitle, chip.label].filter(Boolean).join(", ")}
    style={({ pressed }) => [styles.root, pressed && styles.pressed]}
  >
    <View importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
      <WrappedBouquet species={species} width={thumbWidth} still cropTails />
    </View>
    <View style={styles.text}>
      <Text maxFontSizeMultiplier={maxScale.title} style={styles.title}>
        {title}
      </Text>
      {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
      <View style={[styles.chip, chipStyles[chip.tone]]}>
        <MonoLabel size="small" color={chipText[chip.tone]}>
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
  subtitle: {
    ...textStyles.caption,
    marginTop: 3,
    color: colors.inkMuted,
  },
  chip: {
    alignSelf: "flex-start",
    marginTop: 7,
    paddingVertical: 3,
    paddingHorizontal: 9,
    borderRadius: radii.pill,
  },
});

const chipStyles = StyleSheet.create({
  etch: {
    backgroundColor: colors.etchChip,
  },
  ready: {
    backgroundColor: colors.ink,
  },
  scheduled: {
    backgroundColor: colors.ink,
  },
  draft: {
    borderWidth: 1.2,
    borderStyle: "dashed",
    borderColor: colors.inkMuted,
  },
  sent: {
    borderWidth: 1.2,
    borderColor: colors.ink,
  },
});
