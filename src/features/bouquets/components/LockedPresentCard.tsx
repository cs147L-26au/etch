import { StyleSheet, Text, View } from "react-native";

import Countdown from "@/ui/Countdown";
import { LockIcon } from "@/ui/icons";
import MonoLabel from "@/ui/MonoLabel";
import { colors, maxScale, paperShadow, spacing, textStyles } from "@/theme";

import LockedBuds from "./LockedBuds";

type LockedPresentCardProps = {
  arrivesAt: Date;
  /** "Sunday at 9:00 am" */
  arrivesLabel: string;
  lockedCount: number;
};

/** The present the user is planting for: locked until Sunday 9:00 am, with a countdown. */
const LockedPresentCard = ({ arrivesAt, arrivesLabel, lockedCount }: LockedPresentCardProps) => (
  <View style={styles.root}>
    <View style={styles.titleRow}>
      <LockIcon size={16} />
      <MonoLabel size="small">Next present</MonoLabel>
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
        Plant a few sketches. Etch ties them into a bouquet for you.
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
