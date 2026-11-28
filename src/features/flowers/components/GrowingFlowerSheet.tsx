import { Modal, Pressable, StyleSheet, Text, View } from "react-native";

import Countdown from "@/ui/Countdown";
import { LockIcon } from "@/ui/icons";
import MonoLabel from "@/ui/MonoLabel";
import PillButton from "@/ui/PillButton";
import UnlockProgress from "@/ui/UnlockProgress";
import { colors, maxScale, paperShadow, spacing, textStyles } from "@/theme";

type GrowingFlowerSheetProps = {
  visible: boolean;
  placeName: string;
  plantedLabel: string;
  /** "Sunday at 9:00 am" */
  unlockLabel: string;
  /** The start of the present's week: where the progress bar starts. */
  lockedSince: Date;
  unlocksAt: Date;
  /** The weekly present has arrived: the flower unlocks when the user opens it. */
  presentReady: boolean;
  onOpenPresent: () => void;
  onDismiss: () => void;
};

/** The card for a locked bud, from the map or the list (2.8b): a countdown to Sunday 9:00 am. */
const GrowingFlowerSheet = ({
  visible,
  placeName,
  plantedLabel,
  unlockLabel,
  lockedSince,
  unlocksAt,
  presentReady,
  onOpenPresent,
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
            {presentReady ? `${placeName} is ready to open` : `${placeName} is locked`}
          </Text>
        </View>
        <Countdown
          until={unlocksAt}
          prefix="Unlocks in"
          doneLabel="Your present is ready"
          size="regular"
          color={colors.ink}
          style={styles.countdown}
        />
        <UnlockProgress from={lockedSince} until={unlocksAt} style={styles.progress} />
        <MonoLabel size="small" style={styles.meta}>
          {`${plantedLabel}, unlocks ${unlockLabel}`}
        </MonoLabel>
        <Text style={styles.body}>
          {presentReady
            ? "Its weekly present has arrived. Open it to see this sketch."
            : "It unlocks in your weekly present, with every sketch you plant this week."}
        </Text>
        {presentReady ? (
          <View style={styles.actions}>
            <PillButton label="Open present" size="compact" onPress={onOpenPresent} />
            <PillButton label="Later" size="compact" variant="outline" onPress={onDismiss} />
          </View>
        ) : (
          <PillButton label="OK" size="compact" onPress={onDismiss} style={styles.ok} />
        )}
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
    fontSize: 23,
    color: colors.ink,
  },
  countdown: {
    marginTop: spacing.sm,
  },
  progress: {
    marginTop: spacing.xs,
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
  actions: {
    gap: spacing.xs,
    marginTop: spacing.md,
  },
});
