import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { activeDelivery } from "@/domain/bouquets";
import { useNow } from "@/state/ClockProvider";
import { formatDayDateTime } from "@/ui/format";
import GlowBackground from "@/ui/GlowBackground";
import { ChevronLeftIcon, ChevronRightIcon } from "@/ui/icons";
import MonoLabel from "@/ui/MonoLabel";
import PillButton from "@/ui/PillButton";
import StatusMessage from "@/ui/StatusMessage";
import { colors, maxScale, minTouchTarget, radii, spacing, textStyles } from "@/theme";

import ComposeHeader from "./ComposeHeader";
import { useCompose } from "./ComposeProvider";
import useCloseCompose from "./useCloseCompose";

const me = "Me";
const hours = [8, 12, 18] as const;

const at = (day: Date, hour: number) => new Date(day.getFullYear(), day.getMonth(), day.getDate(), hour, 0, 0, 0);
const addDays = (day: Date, days: number) => new Date(day.getFullYear(), day.getMonth(), day.getDate() + days);
const addMonths = (day: Date, months: number) => new Date(day.getFullYear(), day.getMonth() + months, day.getDate());
const hourLabel = (hour: number) => (hour === 12 ? "Noon" : hour < 12 ? `${hour} am` : `${hour - 12} pm`);

/**
 * When it arrives (3.6c): quick picks, or any day at 8 am, noon or 6 pm.
 * With `?mode=reschedule` it moves the bouquet's scheduled delivery instead (3.9 Reschedule).
 */
const SendLaterScreen = () => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const now = useNow();
  const close = useCloseCompose();
  const compose = useCompose();
  const params = useLocalSearchParams<{ to?: string; mode?: string }>();
  const rescheduling = params.mode === "reschedule";
  const existing = rescheduling && compose.bouquet ? activeDelivery(compose.bouquet) : null;
  const to = rescheduling ? (existing?.recipientLabel ?? "them") : (params.to ?? me);
  const [day, setDay] = useState(() => addDays(now, 1));
  const [hour, setHour] = useState<number>(8);
  const chosen = at(day, hour);
  const inPast = chosen.getTime() <= now.getTime();

  if (rescheduling && compose.loading) {
    return <StatusMessage kind="loading" />;
  }

  const presets: [string, Date][] = [
    ["Tomorrow, 8 am", at(addDays(now, 1), 8)],
    ["Next week", at(addDays(now, 7), 8)],
    ["In 6 months", at(addMonths(now, 6), 8)],
  ];

  const choose = (date: Date) => {
    setDay(date);
    setHour(date.getHours());
  };

  const confirm = async () => {
    try {
      if (rescheduling && existing) {
        await compose.reschedule(existing.id, chosen);
        router.back();

        return;
      }

      await compose.send({ recipientLabel: to, channel: to === me ? "self" : "link", scheduledFor: chosen });
      router.push("/compose/sent");
    } catch {
      // compose.error shows the message.
    }
  };

  return (
    <View style={styles.root}>
      <GlowBackground />
      <ScrollView contentContainerStyle={[styles.content, { paddingTop: insets.top, paddingBottom: insets.bottom + spacing.lg }]}>
        <ComposeHeader backLabel="Back" onBack={() => router.back()} onCancel={rescheduling ? () => router.back() : close} />
        <Text maxFontSizeMultiplier={maxScale.display} accessibilityRole="header" style={styles.title}>
          {rescheduling ? "Reschedule" : "Send later"}
        </Text>
        <Text style={styles.lede}>
          {to === me ? "A note to your future self." : `When should ${to} get it?`}
        </Text>

        <View style={styles.presets}>
          {presets.map(([label, date]) => {
            const selected = date.getTime() === chosen.getTime();

            return (
              <Pressable
                key={label}
                onPress={() => choose(date)}
                accessibilityRole="button"
                accessibilityState={{ selected }}
                style={[styles.preset, selected && styles.presetOn]}
              >
                <MonoLabel size="small" color={selected ? colors.cream : colors.ink}>
                  {label}
                </MonoLabel>
              </Pressable>
            );
          })}
        </View>

        <MonoLabel style={styles.section}>Day</MonoLabel>
        <View style={styles.dayRow}>
          <Pressable
            onPress={() => setDay((current) => addDays(current, -1))}
            disabled={addDays(day, -1).getTime() < addDays(now, -1).getTime()}
            accessibilityRole="button"
            accessibilityLabel="Day before"
            style={styles.step}
          >
            <ChevronLeftIcon size={20} />
          </Pressable>
          <Text style={styles.day} accessibilityLiveRegion="polite">
            {day.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" })}
          </Text>
          <Pressable
            onPress={() => setDay((current) => addDays(current, 1))}
            accessibilityRole="button"
            accessibilityLabel="Day after"
            style={styles.step}
          >
            <ChevronRightIcon size={20} />
          </Pressable>
        </View>

        <MonoLabel style={styles.section}>Time</MonoLabel>
        <View style={styles.presets}>
          {hours.map((value) => (
            <Pressable
              key={value}
              onPress={() => setHour(value)}
              accessibilityRole="button"
              accessibilityState={{ selected: hour === value }}
              style={[styles.preset, hour === value && styles.presetOn]}
            >
              <MonoLabel size="small" color={hour === value ? colors.cream : colors.ink}>
                {hourLabel(value)}
              </MonoLabel>
            </Pressable>
          ))}
        </View>

        <View style={styles.summary}>
          <MonoLabel size="small">{to === me ? "It reaches you" : `It reaches ${to}`}</MonoLabel>
          <Text style={styles.when}>{formatDayDateTime(chosen)}</Text>
          {inPast && <Text style={styles.error}>Pick a time later than now.</Text>}
        </View>

        {compose.error && (
          <Text accessibilityRole="alert" style={styles.error}>
            {compose.error}
          </Text>
        )}

        <PillButton
          label={rescheduling ? "Save new time" : "Schedule"}
          onPress={() => void confirm()}
          disabled={inPast}
          busy={compose.saving}
          style={styles.confirm}
        />
      </ScrollView>
    </View>
  );
};

export default SendLaterScreen;

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  content: {
    paddingHorizontal: spacing.screenGutter,
  },
  title: {
    ...textStyles.screenTitle,
    marginTop: spacing.md,
    color: colors.ink,
  },
  lede: {
    ...textStyles.body,
    marginTop: spacing.xs,
    color: colors.inkSoft,
  },
  presets: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs,
    marginTop: spacing.md,
  },
  preset: {
    minHeight: minTouchTarget,
    justifyContent: "center",
    paddingHorizontal: 16,
    borderRadius: radii.pill,
    borderWidth: 1.2,
    borderColor: colors.hairline,
  },
  presetOn: {
    backgroundColor: colors.ink,
    borderColor: colors.ink,
  },
  section: {
    marginTop: spacing.lg,
  },
  dayRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: colors.row,
  },
  step: {
    width: minTouchTarget,
    height: minTouchTarget,
    alignItems: "center",
    justifyContent: "center",
  },
  day: {
    ...textStyles.body,
    flex: 1,
    textAlign: "center",
    color: colors.ink,
  },
  summary: {
    marginTop: spacing.xl,
    gap: spacing.xxs,
  },
  when: {
    ...textStyles.title,
    color: colors.ink,
  },
  error: {
    ...textStyles.caption,
    marginTop: spacing.xs,
    color: colors.danger,
  },
  confirm: {
    marginTop: spacing.lg,
  },
});
