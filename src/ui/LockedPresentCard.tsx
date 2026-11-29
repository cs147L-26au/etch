import { StyleSheet, Text, View } from "react-native";

import { colors, maxScale, paperShadow, spacing, textStyles } from "@/theme";

import Countdown from "./Countdown";
import { LockIcon } from "./icons";
import LockedBuds from "./LockedBuds";
import MonoLabel from "./MonoLabel";

type LockedPresentCardProps = {
  arrivesAt: Date;
  /** "Sunday at 9:00 am" */
  arrivesLabel: string;
  lockedCount: number;
};

/**
 * The next weekly bouquet: locked until Sunday 9:00 am, with a countdown (Home, Bouquets).
 * With no sketches yet it explains the idea instead (Home; Bouquets hides it then).
 */
const LockedPresentCard = ({ arrivesAt, arrivesLabel, lockedCount }: LockedPresentCardProps) => (
  <View style={styles.root}>
    <View style={styles.titleRow}>
      <LockIcon size={16} />
      <MonoLabel size="small">Next bouquet</MonoLabel>
    </View>
    <Text maxFontSizeMultiplier={maxScale.title} style={styles.title}>
      {`Unlocks ${arrivesLabel}`}
    </Text>
    <Countdown
      until={arrivesAt}
      prefix="Opens in"
      doneLabel="Opening now"
      size="regular"
      color={colors.ink}
      style={styles.countdown}
    />
    {lockedCount === 0 ? (
      <Text style={styles.message}>
        Plant a few sketches this week. On Sunday, Etch gives them back to you as a bouquet.
      </Text>
    ) : (
      <>
        <Text style={styles.message}>
          {`${lockedCount} ${lockedCount === 1 ? "sketch is" : "sketches are"} locked until then.`}
        </Text>
        <View style={styles.buds}>
          <LockedBuds count={lockedCount} />
        </View>
      </>
    )}
  </View>
);

export default LockedPresentCard;

const styles = StyleSheet.create({
  root: {
    ...paperShadow,
    shadowOpacity: 0.08,
    padding: 18,
    backgroundColor: colors.frostedCard,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  title: {
    ...textStyles.heading,
    marginTop: spacing.xs,
    color: colors.ink,
  },
  countdown: {
    marginTop: spacing.xxs,
  },
  message: {
    ...textStyles.caption,
    marginTop: spacing.xs,
    color: colors.inkMuted,
  },
  buds: {
    marginTop: spacing.sm,
  },
});
