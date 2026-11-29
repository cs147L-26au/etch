import { useRouter } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { bouquetSpecies, type WeeklyPresent } from "@/domain/weeklyPresents";
import useWeeklyPresents from "@/state/useWeeklyPresents";
import { formatMonthDay, formatPresentTime } from "@/ui/format";
import GlowBackground from "@/ui/GlowBackground";
import LockedPresentCard from "@/ui/LockedPresentCard";
import SegmentedControl from "@/ui/SegmentedControl";
import StatusMessage from "@/ui/StatusMessage";
import { colors, maxScale, spacing, textStyles } from "@/theme";

import BouquetRow from "./components/BouquetRow";
import EmptyCreated from "./components/EmptyCreated";

type BouquetsTab = "created" | "received";

/**
 * The Bouquets tab (3.8, 3.10). Created: bouquets the user makes (not built yet,
 * so the empty state, 3.1). Received: the weekly presents Etch made for the user,
 * under a countdown to the next one.
 */
const BouquetsScreen = () => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { upcoming, ready, opened, loading, error, reload } = useWeeklyPresents();
  const [tab, setTab] = useState<BouquetsTab>("received");
  // Ready presents first (oldest first), then the opened ones, newest first.
  const received = [...[...ready].reverse(), ...opened];

  const openPresent = (present: WeeklyPresent) =>
    router.push({ pathname: "/present/[arrivesOn]", params: { arrivesOn: present.arrivesOn } });

  const tabs: { value: BouquetsTab; label: string }[] = [
    { value: "created", label: "Created 0" },
    { value: "received", label: `Received ${received.length}` },
  ];

  const renderReceived = () => {
    if (loading && received.length === 0 && upcoming.flowers.length === 0) {
      return <StatusMessage kind="loading" message="Loading your bouquets" />;
    }

    if (error) {
      return <StatusMessage kind="error" message={error} onRetry={reload} />;
    }

    // A week with no sketches makes no bouquet, so there is nothing to count down to or list.
    if (received.length === 0 && upcoming.flowers.length === 0) {
      return (
        <StatusMessage
          kind="empty"
          title="No bouquets yet"
          message="Plant a sketch this week, and on Sunday at 9:00 am Etch ties your week's sketches into a bouquet for you."
        />
      );
    }

    return (
      <>
        {upcoming.flowers.length > 0 && (
          <View style={styles.card}>
            <LockedPresentCard
              arrivesAt={upcoming.arrivesAt}
              arrivesLabel={formatPresentTime(upcoming.arrivesAt)}
              lockedCount={upcoming.flowers.length}
            />
          </View>
        )}
        <View style={styles.list}>
          {received.map((present) => (
            <BouquetRow
              key={present.arrivesOn}
              title={`Weekly bouquet, ${formatMonthDay(present.arrivesOn)}`}
              species={bouquetSpecies(present.flowers, 6)}
              chip={
                present.status === "ready"
                  ? { label: "Ready to open", tone: "ready" }
                  : { label: "From Etch", tone: "etch" }
              }
              onPress={() => openPresent(present)}
            />
          ))}
        </View>
      </>
    );
  };

  return (
    <View style={styles.root}>
      <GlowBackground />
      <ScrollView contentContainerStyle={[styles.content, { paddingTop: insets.top + spacing.xs }]}>
        <Text maxFontSizeMultiplier={maxScale.display} accessibilityRole="header" style={styles.title}>
          Bouquets
        </Text>
        <View style={styles.tabs}>
          <SegmentedControl options={tabs} value={tab} onChange={setTab} accessibilityLabel="Bouquets" />
        </View>
        {tab === "created" ? <EmptyCreated /> : renderReceived()}
      </ScrollView>
    </View>
  );
};

export default BouquetsScreen;

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  content: {
    paddingHorizontal: spacing.screenGutter,
    paddingBottom: spacing.xl,
  },
  title: {
    ...textStyles.screenTitle,
    color: colors.ink,
  },
  tabs: {
    alignSelf: "flex-start",
    marginTop: spacing.sm,
  },
  card: {
    marginTop: spacing.lg,
  },
  list: {
    marginTop: spacing.sm,
  },
});
