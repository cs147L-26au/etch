import type { StyleProp, TextStyle } from "react-native";

import { minute, second, useNow } from "@/state/ClockProvider";
import { colors } from "@/theme";

import { formatCountdown, formatCountdownSpoken } from "./format";
import MonoLabel from "./MonoLabel";

type CountdownProps = {
  /** When the lock opens. */
  until: Date;
  /** "Opens in" */
  prefix: string;
  /** Shown once `until` has passed. */
  doneLabel: string;
  size?: "regular" | "small";
  color?: string;
  style?: StyleProp<TextStyle>;
};

const hour = 60 * minute;

/**
 * A live countdown to a lock time ("Opens in 1d 14h 05m"). It ticks each minute,
 * and each second in the last hour. Only this label re-renders, not its screen.
 */
const Countdown = ({ until, prefix, doneLabel, size = "small", color = colors.inkMuted, style }: CountdownProps) => {
  const coarse = useNow(minute);
  const closeToZero = until.getTime() - coarse.getTime() < hour;
  const fine = useNow(closeToZero ? second : minute);
  const remaining = until.getTime() - fine.getTime();
  const done = remaining <= 0;

  return (
    <MonoLabel
      size={size}
      color={color}
      style={style}
      accessibilityRole="timer"
      accessibilityLabel={done ? doneLabel : `${prefix} ${formatCountdownSpoken(remaining)}`}
    >
      {done ? doneLabel : `${prefix} ${formatCountdown(remaining)}`}
    </MonoLabel>
  );
};

export default Countdown;
