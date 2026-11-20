import { Modal, Pressable, StyleSheet, Text, View } from "react-native";

import { LockIcon } from "@/ui/icons";
import MonoLabel from "@/ui/MonoLabel";
import PillButton from "@/ui/PillButton";
import { colors, maxScale, paperShadow, spacing, textStyles } from "@/theme";

type GrowingFlowerSheetProps = {
  visible: boolean;
  placeName: string;
  plantedLabel: string;
  bloomWeekday: string;
  /** 0 to 1 */
  progress: number;
  onDismiss: () => void;
};

/** "Still growing" card for a locked bud, from the map or the list (2.8b). */
const GrowingFlowerSheet = ({
  visible,
  placeName,
  plantedLabel,
  bloomWeekday,
  progress,
  onDismiss,
}: GrowingFlowerSheetProps) => (
  <Modal visible={visible} transparent animationType="fade" onRequestClose={onDismiss}>
    <View style={styles.root}>
      <Pressable
        style={styles.scrim}
        onPress={onDismiss}
        accessibilityRole="button"
        accessibilityLabel="Close"
      />
      <View accessibilityViewIsModal style={styles.card}>
        <View style={styles.titleRow}>
          <LockIcon size={18} />
          <Text maxFontSizeMultiplier={maxScale.title} accessibilityRole="header" style={styles.title}>
            {`${placeName} is still growing`}
          </Text>
        </View>
        <View
          accessibilityRole="progressbar"
          accessibilityLabel="Growth"
          accessibilityValue={{ min: 0, max: 100, now: Math.round(progress * 100) }}
          style={styles.track}
        >
          <View style={[styles.fill, { width: `${progress * 100}%` }]} />
        </View>
        <MonoLabel size="small" style={styles.meta}>
          {`${plantedLabel}, blooms ${bloomWeekday}`}
        </MonoLabel>
        <Text style={styles.body}>
          It blooms in your next weekly present. Then you can add it to bouquets.
        </Text>
        <PillButton label="OK" size="compact" onPress={onDismiss} style={styles.ok} />
      </View>
    </View>
  </Modal>
);

export default GrowingFlowerSheet;

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 40,
  },
  scrim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.scrim,
  },
  card: {
    ...paperShadow,
    padding: 18,
    borderRadius: 16,
    backgroundColor: colors.card,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  title: {
    ...textStyles.heading,
    flex: 1,
    fontSize: 21,
    color: colors.ink,
  },
  track: {
    height: 4,
    marginTop: 14,
    borderRadius: 2,
    backgroundColor: colors.hairlineFaint,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    backgroundColor: colors.ink,
  },
  meta: {
    marginTop: 6,
  },
  body: {
    ...textStyles.bodySmall,
    marginTop: 10,
    color: colors.inkOnKraft,
  },
  ok: {
    marginTop: spacing.md,
  },
});
