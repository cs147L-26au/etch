import { StyleSheet, Text, View } from "react-native";

import Countdown from "@/ui/Countdown";
import { formatPresentTime } from "@/ui/format";
import { LockIcon } from "@/ui/icons";
import LockedBuds from "@/ui/LockedBuds";
import PillButton from "@/ui/PillButton";
import StatusMessage from "@/ui/StatusMessage";
import { colors, maxScale, spacing, textStyles } from "@/theme";

type PresentLockedProps = {
  arrivesAt: Date;
  count: number;
  /** Sunday 9:00 am has passed: the present can be opened. */
  ready: boolean;
  opening: boolean;
  error: string | null;
  onOpen: () => void;
};

/** A weekly present before it is opened: a countdown, then "Open present". */
const PresentLocked = ({ arrivesAt, count, ready, opening, error, onOpen }: PresentLockedProps) => {
  const sketches = `${count} ${count === 1 ? "sketch" : "sketches"}`;

  return (
    <View style={styles.root}>
      <LockIcon size={28} />
      <Text maxFontSizeMultiplier={maxScale.title} accessibilityRole="header" style={styles.title}>
        {ready ? "Your bouquet is ready" : `Locked until ${formatPresentTime(arrivesAt)}`}
      </Text>
      {!ready && (
        <Countdown until={arrivesAt} prefix="Opens in" doneLabel="Opening now" size="regular" color={colors.ink} />
      )}
      <Text style={styles.message}>
        {ready
          ? `${sketches} bloomed this week. Open it to see them.`
          : `${sketches} ${count === 1 ? "is" : "are"} growing for it. Keep planting until then.`}
      </Text>
      <View style={styles.buds}>
        <LockedBuds count={count} size={54} />
      </View>
      {ready && <PillButton label="Open bouquet" onPress={onOpen} busy={opening} style={styles.open} />}
      {error && <StatusMessage kind="error" message={error} />}
    </View>
  );
};

export default PresentLocked;

const styles = StyleSheet.create({
  root: {
    alignItems: "center",
    gap: spacing.sm,
    marginTop: 80,
    paddingHorizontal: spacing.screenGutter,
  },
  title: {
    ...textStyles.title,
    textAlign: "center",
    color: colors.ink,
  },
  message: {
    ...textStyles.bodySmall,
    textAlign: "center",
    color: colors.inkMuted,
  },
  buds: {
    marginTop: spacing.md,
  },
  open: {
    alignSelf: "stretch",
    marginTop: spacing.lg,
  },
});
