import { Pressable, StyleSheet, Text, View } from "react-native";

import { useNow } from "@/state/ClockProvider";
import { ChevronRightIcon, CloseIcon, TimerIcon } from "@/ui/icons";
import { colors, minTouchTarget, radii, spacing, textStyles } from "@/theme";

import { scheduleLabel } from "./scheduleTimes";

type ScheduleChipProps = {
  at: Date;
  onChange: () => void;
  /** Leave out when the time can't be cleared (sending to yourself). */
  onClear?: () => void;
};

/** "Tomorrow at 9:00 am ›" in a dashed pill, as Messages shows a scheduled send. */
const ScheduleChip = ({ at, onChange, onClear }: ScheduleChipProps) => {
  const now = useNow();
  const label = scheduleLabel(at, now);

  return (
    <View style={styles.chip}>
      <Pressable
        onPress={onChange}
        accessibilityRole="button"
        accessibilityLabel={`Sends ${label}`}
        accessibilityHint="Changes when it sends"
        style={styles.main}
      >
        <TimerIcon size={18} />
        <Text style={styles.label}>{label}</Text>
        <ChevronRightIcon size={14} />
      </Pressable>
      {onClear && (
        <Pressable
          onPress={onClear}
          accessibilityRole="button"
          accessibilityLabel="Send now instead"
          hitSlop={6}
          style={styles.clear}
        >
          <CloseIcon size={18} />
        </Pressable>
      )}
    </View>
  );
};

export default ScheduleChip;

const styles = StyleSheet.create({
  chip: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: minTouchTarget,
    paddingLeft: spacing.sm,
    borderRadius: radii.pill,
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: colors.inkMuted,
    backgroundColor: colors.frostedCard,
  },
  main: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    minHeight: minTouchTarget,
  },
  label: {
    ...textStyles.body,
    flexShrink: 1,
    color: colors.ink,
  },
  clear: {
    width: minTouchTarget,
    height: minTouchTarget,
    alignItems: "center",
    justifyContent: "center",
  },
});
