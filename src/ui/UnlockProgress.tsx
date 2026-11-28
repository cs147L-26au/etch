import { type StyleProp, StyleSheet, View, type ViewStyle } from "react-native";

import { minute, second, useNow } from "@/state/ClockProvider";
import { colors } from "@/theme";

type UnlockProgressProps = {
  /** When the lock started. */
  from: Date;
  /** When it opens. */
  until: Date;
  style?: StyleProp<ViewStyle>;
};

const hour = 60 * minute;

/**
 * A live bar for a lock: how much of the time from `from` to `until` has passed.
 * Ticks with the same rhythm as Countdown, so the two always agree.
 */
const UnlockProgress = ({ from, until, style }: UnlockProgressProps) => {
  const coarse = useNow(minute);
  const fine = useNow(until.getTime() - coarse.getTime() < hour ? second : minute);
  const total = Math.max(1, until.getTime() - from.getTime());
  const progress = Math.min(1, Math.max(0, (fine.getTime() - from.getTime()) / total));
  const percent = Math.round(progress * 100);

  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel="Time until it unlocks"
      accessibilityValue={{ min: 0, max: 100, now: percent }}
      style={[styles.track, style]}
    >
      <View style={[styles.fill, { width: `${progress * 100}%` }]} />
    </View>
  );
};

export default UnlockProgress;

const styles = StyleSheet.create({
  track: {
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.hairlineFaint,
    overflow: "hidden",
  },
  fill: {
    height: "100%",
    minWidth: 4,
    backgroundColor: colors.ink,
  },
});
