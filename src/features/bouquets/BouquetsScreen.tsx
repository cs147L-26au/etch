import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { bouquetStatus, isArrivedGiftToSelf } from "@/domain/bouquets";
import type { Bouquet } from "@/domain/types";
import { bouquetSpecies, type WeeklyPresent } from "@/domain/weeklyPresents";
import { useNow } from "@/state/ClockProvider";
import useWeeklyPresents from "@/state/useWeeklyPresents";
import { formatMonthDay, formatPresentTime } from "@/ui/format";
import GlowBackground from "@/ui/GlowBackground";
import { PlusIcon } from "@/ui/icons";
import LockedPresentCard from "@/ui/LockedPresentCard";
import MonoLabel from "@/ui/MonoLabel";
import PillButton from "@/ui/PillButton";
import SegmentedControl from "@/ui/SegmentedControl";
import StatusMessage from "@/ui/StatusMessage";
import { colors, maxScale, paperShadow, spacing, textStyles } from "@/theme";

import { createdSubtitle, giftToSelfSubtitle, receivedSubtitle, statusLabel } from "./bouquetCopy";
import BouquetRow from "./components/BouquetRow";
import EmptyCreated from "./components/EmptyCreated";
import useBouquetLists from "./useBouquetLists";

type BouquetsTab = "created" | "received";

/**
 * The Bouquets tab (3.8, 3.10). Created: the bouquets the user made, with their
 * delivery state (empty state 3.1). Received: the weekly presents Etch made for
 * the user, under a countdown to the next one, then bouquets from friends.
 */
const BouquetsScreen = () => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const now = useNow();
  const { upcoming, ready, opened, loading, error, reload } = useWeeklyPresents();
  const lists = useBouquetLists();
  // `/bouquets?tab=created` opens on Created (links from elsewhere, testing). Default: Received.
  const params = useLocalSearchParams<{ tab?: string }>();
  const [tab, setTab] = useState<BouquetsTab>(params.tab === "created" ? "created" : "received");

  // Coming back from the composer (`?tab=created`) shows the new bouquet.
  useEffect(() => {
    if (params.tab === "created" || params.tab === "received") {
      setTab(params.tab);
    }
  }, [params.tab]);
  // Ready presents first (oldest first), then the opened ones, newest first.
  const received = [...[...ready].reverse(), ...opened];
  // A bouquet sent to yourself stays in Created until it arrives, then moves to Received ("From me").
  const fromMe = lists.created.filter((bouquet) => isArrivedGiftToSelf(bouquet, now));
  const created = lists.created.filter((bouquet) => !isArrivedGiftToSelf(bouquet, now));

  const openPresent = (present: WeeklyPresent) =>
    router.push({ pathname: "/present/[arrivesOn]", params: { arrivesOn: present.arrivesOn } });
  const openBouquet = (bouquet: Bouquet) =>
    router.push({ pathname: "/bouquet/[bouquetId]", params: { bouquetId: bouquet.id } });
  // Opens like the gift on Home: the wrapped bouquet, then its sketches. Marks it opened.
  const openGiftToSelf = (bouquet: Bouquet) =>
    router.push({ pathname: "/gift/[bouquetId]", params: { bouquetId: bouquet.id, mode: "home" } });
  // Pick flowers, write a note, preview, send (3.2 to 3.7).
  const createBouquet = () => router.push("/compose");

  const tabs: { value: BouquetsTab; label: string }[] = [
    { value: "created", label: `Created ${created.length}` },
    { value: "received", label: `Received ${received.length + fromMe.length + lists.received.length}` },
  ];

  const renderCreated = () => {
    if (lists.loading && created.length === 0) {
      return <StatusMessage kind="loading" message="Loading your bouquets" />;
    }

    if (lists.error) {
      return <StatusMessage kind="error" message={lists.error} onRetry={lists.reload} />;
    }

    if (created.length === 0) {
      return <EmptyCreated onCreate={createBouquet} />;
    }

    return (
      <View style={styles.list}>
        {created.map((bouquet) => (
          <BouquetRow
            key={bouquet.id}
            title={bouquet.title}
            subtitle={createdSubtitle(bouquet)}
            species={bouquet.flowers.map((flower) => flower.speciesId)}
            chip={{ label: statusLabel(bouquet, now), tone: bouquetStatus(bouquet, now) }}
            onPress={() => openBouquet(bouquet)}
          />
        ))}
      </View>
    );
  };

  const renderReceived = () => {
    if (loading && received.length === 0 && upcoming.flowers.length === 0) {
      return <StatusMessage kind="loading" message="Loading your bouquets" />;
    }

    if (error) {
      return <StatusMessage kind="error" message={error} onRetry={reload} />;
    }

    // A week with no sketches makes no bouquet, so there is nothing to count down to or list.
    if (received.length === 0 && upcoming.flowers.length === 0 && fromMe.length === 0 && lists.received.length === 0) {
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
        {fromMe.length > 0 && (
          <>
            <MonoLabel style={styles.section}>From you</MonoLabel>
            <View style={styles.list}>
              {fromMe.map((bouquet) => (
                <BouquetRow
                  key={bouquet.id}
                  title={bouquet.title}
                  subtitle={giftToSelfSubtitle(bouquet)}
                  species={bouquet.flowers.map((flower) => flower.speciesId)}
                  chip={{ label: "From me", tone: "sent" }}
                  onPress={() => openGiftToSelf(bouquet)}
                />
              ))}
            </View>
          </>
        )}
        {lists.received.length > 0 && (
          <>
            <MonoLabel style={styles.section}>From friends</MonoLabel>
            <View style={styles.list}>
              {lists.received.map((bouquet) => (
                <BouquetRow
                  key={bouquet.id}
                  title={bouquet.title}
                  subtitle={receivedSubtitle(bouquet)}
                  species={bouquet.flowers.map((flower) => flower.speciesId)}
                  chip={{ label: "Received", tone: "sent" }}
                  onPress={() => openBouquet(bouquet)}
                />
              ))}
            </View>
          </>
        )}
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
        {tab === "created" ? renderCreated() : renderReceived()}
      </ScrollView>
      {/* The floating button is for a list; an empty Created tab has its own button (3.1). */}
      {tab === "created" && created.length > 0 && (
        <View style={styles.create}>
          <PillButton label="Create a bouquet" icon={<PlusIcon color={colors.cream} />} onPress={createBouquet} />
        </View>
      )}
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
    // Room for the floating "Create a bouquet" button. The tab screen ends at the
    // top of the tab bar, so this is only the button's height and its margin.
    paddingBottom: 96,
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
  section: {
    marginTop: spacing.xl,
  },
  // 16 pt above the tab bar, like "Plant sketch" on Sketches and 3.8 in the design.
  create: {
    position: "absolute",
    right: spacing.md,
    bottom: spacing.md,
    ...paperShadow,
  },
});
