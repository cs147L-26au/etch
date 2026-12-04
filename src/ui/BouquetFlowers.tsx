import { StyleSheet, Text, View } from "react-native";

import type { Flower, LocalDate } from "@/domain/types";
import { colors, spacing, textStyles } from "@/theme";

import DoneViewingButton from "./DoneViewingButton";
import MonoLabel from "./MonoLabel";
import PresentGallery from "./PresentGallery";

type BouquetFlowersProps = {
  /** "This week's bouquet, Dec 6", or the bouquet's title. */
  label: string;
  flowers: Flower[];
  today: LocalDate;
  /** The line under the gallery. Optional. */
  footnote?: string;
  /** "Done viewing bouquet": closes the bouquet. */
  onDone: () => void;
};

/**
 * An opened bouquet's flowers (3.13): label, gallery, a line under it. One
 * layout for every bouquet screen (weekly present, a bouquet you made, a gift
 * to yourself), so they all look the same. "Done viewing bouquet" shows only
 * here, not on the wrapped bouquet, where it would be easy to tap by accident.
 */
const BouquetFlowers = ({ label, flowers, today, footnote, onDone }: BouquetFlowersProps) => (
  <>
    <MonoLabel style={styles.label}>{label}</MonoLabel>
    <View style={styles.gallery}>
      <PresentGallery flowers={flowers} today={today} />
    </View>
    {footnote && <Text style={styles.footnote}>{footnote}</Text>}
    <DoneViewingButton onPress={onDone} />
  </>
);

export default BouquetFlowers;

const styles = StyleSheet.create({
  label: {
    alignSelf: "center",
    marginTop: spacing.md,
  },
  gallery: {
    marginTop: spacing.sm,
  },
  footnote: {
    ...textStyles.caption,
    marginTop: spacing.lg,
    paddingHorizontal: spacing.screenGutter,
    textAlign: "center",
    color: colors.inkSoft,
  },
});
