import { useRouter } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { bouquetStatus } from "@/domain/bouquets";
import type { Bouquet } from "@/domain/types";
import type { WeeklyPresent } from "@/domain/weeklyPresents";
import { useNow } from "@/state/ClockProvider";
import useWeeklyPresents from "@/state/useWeeklyPresents";
import { formatMonthDay, formatPresentTime } from "@/ui/format";
import GlowBackground from "@/ui/GlowBackground";
import { PlusIcon } from "@/ui/icons";
import MonoLabel from "@/ui/MonoLabel";
import PillButton from "@/ui/PillButton";
import SegmentedControl from "@/ui/SegmentedControl";
import StatusMessage from "@/ui/StatusMessage";
import { colors, maxScale, paperShadow, spacing, tabBarHeight, textStyles } from "@/theme";

import { createdSubtitle, receivedSubtitle, statusLabel } from "./bouquetCopy";
import BouquetRow from "./components/BouquetRow";
import LockedPresentCard from "./components/LockedPresentCard";
import OpenedPresentRow from "./components/OpenedPresentRow";
import ReadyPresentCard from "./components/ReadyPresentCard";
import useBouquetLists from "./useBouquetLists";

type Tab = "created" | "received";

/**
 * The Bouquets tab (3.8, 3.10). Created: bouquets you made, with their delivery
 * state. Received: weekly presents from Etch (ready, next, opened), then bouquets
 * friends sent you. It opens on Received while a present is ready to open.
 */
const BouquetsScreen = () => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const now = useNow();
  const { upcoming, ready, opened, loading, error, reload } = useWeeklyPresents();
  const lists = useBouquetLists();
  const [tab, setTab] = useState<Tab>(ready.length > 0 ? "received" : "created");

  const openBouquet = (bouquet: Bouquet) =>
    router.push({ pathname: "/bouquet/[bouquetId]", params: { bouquetId: bouquet.id } });
  // Pick flowers, write a note, send and schedule (3.2 to 3.7) come next.
  const createBouquet = () => router.push("/bouquet/new");

  const openPresent = (present: WeeklyPresent) =>
    router.push({ pathname: "/present/[arrivesOn]", params: { arrivesOn: present.arrivesOn } });

  const renderCreated = () => {
    if (lists.loading && lists.created.length === 0) {
      return <StatusMessage kind="loading" message="Loading your bouquets" />;
    }

    if (lists.error) {
      return <StatusMessage kind="error" message={lists.error} onRetry={lists.reload} />;
    }

    if (lists.created.length === 0) {
      return (
        <View style={styles.empty}>
          <Text maxFontSizeMultiplier={maxScale.title} style={styles.emptyTitle}>
            No bouquets yet
          </Text>
          <Text style={styles.emptyText}>
            A bouquet is a few of your flowers tied together with a note. Send it to a friend, or to
            yourself a few months from now.
          </Text>
        </View>
      );
    }

    return lists.created.map((bouquet) => (
      <BouquetRow
        key={bouquet.id}
        title={bouquet.title}
        subtitle={createdSubtitle(bouquet)}
        flowers={bouquet.flowers}
        status={bouquetStatus(bouquet, now)}
        statusLabel={statusLabel(bouquet, now)}
        onPress={() => openBouquet(bouquet)}
      />
    ));
  };

  const renderReceived = () => (
    <>
      {renderPresents()}
      {lists.received.length > 0 && (
        <>
          <MonoLabel style={styles.section}>From friends</MonoLabel>
          {lists.received.map((bouquet) => (
            <BouquetRow
              key={bouquet.id}
              title={bouquet.title}
              subtitle={receivedSubtitle(bouquet)}
              flowers={bouquet.flowers}
              onPress={() => openBouquet(bouquet)}
            />
          ))}
        </>
      )}
    </>
  );

  const renderPresents = () => {
    if (loading && upcoming.flowers.length === 0 && opened.length === 0) {
      return <StatusMessage kind="loading" message="Loading your bouquets" />;
    }

    if (error) {
      return <StatusMessage kind="error" message={error} onRetry={reload} />;
    }

    return (
      <>
        {ready.map((present) => (
          <View key={present.arrivesOn} style={styles.card}>
            <ReadyPresentCard
              arrivedLabel={formatMonthDay(present.arrivesOn)}
              count={present.flowers.length}
              onOpen={() => openPresent(present)}
            />
          </View>
        ))}

        <View style={styles.card}>
          <LockedPresentCard
            arrivesAt={upcoming.arrivesAt}
            arrivesLabel={formatPresentTime(upcoming.arrivesAt)}
            lockedCount={upcoming.flowers.length}
          />
        </View>

        {opened.length > 0 && (
          <>
            <MonoLabel style={styles.section}>Weekly presents</MonoLabel>
            {opened.map((present) => (
              <OpenedPresentRow
                key={present.arrivesOn}
                arrivedLabel={formatMonthDay(present.arrivesOn)}
                flowers={present.flowers}
                onPress={() => openPresent(present)}
              />
            ))}
          </>
        )}
      </>
    );
  };

  return (
    <View style={styles.root}>
      <GlowBackground />
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: insets.top + spacing.xs }]}
      >
        <Text maxFontSizeMultiplier={maxScale.display} accessibilityRole="header" style={styles.title}>
          Bouquets
        </Text>
        <View style={styles.tabs}>
          <SegmentedControl
            options={[
              { value: "created", label: `Created ${lists.created.length}` },
              { value: "received", label: `Received ${opened.length + ready.length + lists.received.length}` },
            ]}
            value={tab}
            onChange={setTab}
            accessibilityLabel="Bouquets"
          />
        </View>
        {tab === "created" ? renderCreated() : renderReceived()}
      </ScrollView>
      <View style={[styles.create, { bottom: tabBarHeight + spacing.md }]}>
        <PillButton label="Create a bouquet" icon={<PlusIcon color={colors.cream} />} onPress={createBouquet} />
      </View>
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
    // Room for the floating "Create a bouquet" button above the tab bar.
    paddingBottom: tabBarHeight + 96,
  },
  tabs: {
    flexDirection: "row",
    marginBottom: spacing.xs,
  },
  create: {
    position: "absolute",
    right: spacing.md,
    ...paperShadow,
  },
  empty: {
    marginTop: spacing.xl,
    alignItems: "center",
    paddingHorizontal: spacing.sm,
  },
  emptyTitle: {
    ...textStyles.title,
    textAlign: "center",
    color: colors.ink,
  },
  emptyText: {
    ...textStyles.body,
    marginTop: spacing.xs,
    textAlign: "center",
    color: colors.inkSoft,
  },
  title: {
    ...textStyles.screenTitle,
    color: colors.ink,
    marginBottom: spacing.sm,
  },
  card: {
    marginTop: spacing.md,
  },
  section: {
    marginTop: spacing.xl,
  },
});
