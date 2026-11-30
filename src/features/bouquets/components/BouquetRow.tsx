import { Pressable, StyleSheet, Text, View } from "react-native";

import type { BouquetStatus } from "@/domain/bouquets";
import type { BouquetFlower } from "@/domain/types";
import { ChevronRightIcon } from "@/ui/icons";
import { colors, maxScale, minTouchTarget, textStyles } from "@/theme";

import BouquetArt from "./BouquetArt";
import BouquetStatusChip from "./BouquetStatusChip";

type BouquetRowProps = {
  title: string;
  /** "To Maya, Dec 2 at 8:00 am", "From Leo, Nov 12", "No one picked yet". */
  subtitle: string;
  flowers: BouquetFlower[];
  status?: BouquetStatus;
  statusLabel?: string;
  onPress: () => void;
};

/** One bouquet in the Created or Received list (3.8, 3.10). */
const BouquetRow = ({ title, subtitle, flowers, status, statusLabel, onPress }: BouquetRowProps) => (
  <Pressable
    onPress={onPress}
    accessibilityRole="button"
    accessibilityLabel={[title, subtitle, statusLabel].filter(Boolean).join(". ")}
    style={({ pressed }) => [styles.row, pressed && styles.pressed]}
  >
    <BouquetArt flowers={flowers} size={64} />
    <View style={styles.text}>
      <Text maxFontSizeMultiplier={maxScale.title} style={styles.title}>
        {title}
      </Text>
      <Text style={styles.subtitle}>{subtitle}</Text>
      {status && (
        <View style={styles.chip}>
          <BouquetStatusChip status={status} label={statusLabel} />
        </View>
      )}
    </View>
    <ChevronRightIcon color={colors.inkMuted} />
  </Pressable>
);

export default BouquetRow;

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    minHeight: Math.max(92, minTouchTarget),
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.row,
  },
  pressed: {
    opacity: 0.6,
  },
  text: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    ...textStyles.heading,
    color: colors.ink,
  },
  subtitle: {
    ...textStyles.caption,
    marginTop: 3,
    color: colors.inkMuted,
  },
  chip: {
    marginTop: 7,
  },
});
