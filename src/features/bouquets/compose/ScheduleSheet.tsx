import DateTimePicker, { DateTimePickerAndroid } from "@react-native-community/datetimepicker";
import { useEffect, useState } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";

import { useNow } from "@/state/ClockProvider";
import BottomSheet from "@/ui/BottomSheet";
import MonoLabel from "@/ui/MonoLabel";
import PillButton from "@/ui/PillButton";
import { colors, maxScale, minTouchTarget, radii, spacing, textStyles } from "@/theme";

import { defaultScheduleTime, quickPicks, roundToStep, scheduleLabel } from "./scheduleTimes";

type ScheduleSheetProps = {
  visible: boolean;
  /** The time to start from (the current schedule), else tomorrow at 9:00 am. */
  initial: Date | null;
  /** "When should Maya get it?" */
  title: string;
  confirmLabel: string;
  busy?: boolean;
  error?: string | null;
  onCancel: () => void;
  onConfirm: (at: Date) => void;
};

/**
 * Pick when a bouquet arrives (3.6c, Reschedule): quick picks, then the system
 * wheel for any day and time (5-minute steps), as Messages does for Send later.
 */
const ScheduleSheet = ({ visible, initial, title, confirmLabel, busy, error, onCancel, onConfirm }: ScheduleSheetProps) => {
  const now = useNow();
  const [value, setValue] = useState(() => initial ?? defaultScheduleTime(now));
  const earliest = roundToStep(new Date(now.getTime() + 5 * 60 * 1000));
  const tooSoon = value.getTime() < earliest.getTime();

  // Each time the sheet opens, start from the current schedule.
  useEffect(() => {
    if (visible) {
      setValue(initial ?? defaultScheduleTime(now));
    }
    // `now` ticks every minute, so it is left out: the value resets only when the sheet opens.
  }, [visible, initial]);

  // Android has no combined wheel: open the date dialog, then the time dialog.
  const pickOnAndroid = () =>
    DateTimePickerAndroid.open({
      value,
      mode: "date",
      minimumDate: now,
      onChange: (event, date) => {
        if (event.type !== "set" || !date) {
          return;
        }

        DateTimePickerAndroid.open({
          value: date,
          mode: "time",
          minuteInterval: 5,
          onChange: (timeEvent, time) => timeEvent.type === "set" && time && setValue(time),
        });
      },
    });

  return (
    <BottomSheet visible={visible} onDismiss={onCancel} accessibilityLabel={title}>
      <Text maxFontSizeMultiplier={maxScale.title} accessibilityRole="header" style={styles.title}>
        {title}
      </Text>

      <View style={styles.picks}>
        {quickPicks(now).map((pick) => {
          const selected = pick.date.getTime() === value.getTime();

          return (
            <Pressable
              key={pick.label}
              onPress={() => setValue(pick.date)}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              style={[styles.pick, selected && styles.pickOn]}
            >
              <MonoLabel size="small" color={selected ? colors.cream : colors.ink}>
                {pick.label}
              </MonoLabel>
            </Pressable>
          );
        })}
      </View>

      {Platform.OS === "ios" ? (
        <DateTimePicker
          value={value}
          mode="datetime"
          display="spinner"
          minuteInterval={5}
          minimumDate={earliest}
          themeVariant="light"
          textColor={colors.ink}
          onChange={(_, date) => date && setValue(date)}
          style={styles.wheel}
          accessibilityLabel="Day and time"
        />
      ) : (
        <PillButton label="Pick a day and time" variant="outline" onPress={pickOnAndroid} style={styles.androidPick} />
      )}

      <MonoLabel size="small" style={styles.summaryLabel}>
        Arrives
      </MonoLabel>
      <Text style={styles.summary} accessibilityLiveRegion="polite">
        {scheduleLabel(value, now)}
      </Text>
      {(tooSoon || error) && (
        <Text accessibilityRole="alert" style={styles.error}>
          {tooSoon ? "Pick a time at least 5 minutes from now." : error}
        </Text>
      )}

      <View style={styles.actions}>
        <PillButton label="Cancel" variant="outline" onPress={onCancel} style={styles.action} />
        <PillButton
          label={confirmLabel}
          onPress={() => onConfirm(value)}
          disabled={tooSoon}
          busy={busy}
          style={styles.action}
        />
      </View>
    </BottomSheet>
  );
};

export default ScheduleSheet;

const styles = StyleSheet.create({
  title: {
    ...textStyles.title,
    color: colors.ink,
  },
  picks: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs,
    marginTop: spacing.md,
  },
  pick: {
    minHeight: minTouchTarget,
    justifyContent: "center",
    paddingHorizontal: 14,
    borderRadius: radii.pill,
    borderWidth: 1.2,
    borderColor: colors.hairline,
  },
  pickOn: {
    backgroundColor: colors.ink,
    borderColor: colors.ink,
  },
  wheel: {
    marginTop: spacing.xs,
    alignSelf: "stretch",
  },
  androidPick: {
    marginTop: spacing.md,
  },
  summaryLabel: {
    marginTop: spacing.sm,
  },
  summary: {
    ...textStyles.heading,
    marginTop: spacing.xxs,
    color: colors.ink,
  },
  error: {
    ...textStyles.caption,
    marginTop: spacing.xs,
    color: colors.danger,
  },
  actions: {
    flexDirection: "row",
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
  action: {
    flex: 1,
  },
});
