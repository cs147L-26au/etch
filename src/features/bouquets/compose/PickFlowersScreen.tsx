import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { maxBouquetFlowers } from "@/domain/bouquets";
import { isGrowing, presentArrivalFor, speciesName } from "@/domain/flowerLifecycle";
import type { Flower } from "@/domain/types";
import { useNow } from "@/state/ClockProvider";
import { useFlowers } from "@/state/FlowersProvider";
import BottomSheet from "@/ui/BottomSheet";
import { formatPresentTime } from "@/ui/format";
import GlowBackground from "@/ui/GlowBackground";
import { LockIcon } from "@/ui/icons";
import MonoLabel from "@/ui/MonoLabel";
import PillButton from "@/ui/PillButton";
import StatusMessage from "@/ui/StatusMessage";
import StoredPhoto from "@/ui/StoredPhoto";
import useLargeText from "@/ui/useLargeText";
import { colors, maxScale, minTouchTarget, radii, spacing, textStyles } from "@/theme";

import ComposeHeader from "./ComposeHeader";
import { useCompose } from "./ComposeProvider";
import useCloseCompose from "./useCloseCompose";

type Filter = "all" | "month";

type FlowerCardProps = {
  flower: Flower;
  /** 1-based pick order, or null when not picked. */
  order: number | null;
  locked: boolean;
  lockLabel: string;
  onPress: () => void;
};

/** One sketch: artwork with its inspo photo tucked behind, and its pick number or lock (3.2). */
const FlowerCard = ({ flower, order, locked, lockLabel, onPress }: FlowerCardProps) => {
  const name = flower.placeName ?? "No place";

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={
        locked ? `${name}, growing, ${lockLabel}` : order ? `${name}, picked ${order}` : `${name}, not picked`
      }
      accessibilityState={{ selected: order !== null }}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      {locked ? (
        // A growing sketch stays hidden until its weekly present opens: only a lock shows.
        <View style={[styles.photos, styles.photosLocked]}>
          <LockIcon size={28} color={colors.inkMuted} />
        </View>
      ) : (
        <View style={[styles.photos, order !== null && styles.photosPicked]}>
          <StoredPhoto photo={flower.inspo} style={styles.inspo} />
          <StoredPhoto photo={flower.artwork} style={styles.artwork} />
          <View style={[styles.badge, order !== null ? styles.badgePicked : styles.badgeEmpty]}>
            {order !== null && (
              <MonoLabel size="small" color={colors.cream}>
                {String(order)}
              </MonoLabel>
            )}
          </View>
        </View>
      )}
      <Text style={styles.cardTitle} numberOfLines={2}>
        {name}
      </Text>
      <View style={styles.cardMeta}>
        {locked && <LockIcon size={10} color={colors.inkMuted} />}
        <MonoLabel size="small">{locked ? lockLabel : speciesName(flower.speciesId)}</MonoLabel>
      </View>
    </Pressable>
  );
};

/** Step 1: pick up to 7 bloomed sketches (3.2). A growing one explains its lock (3.2b). */
const PickFlowersScreen = () => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const now = useNow();
  const close = useCloseCompose();
  const largeText = useLargeText();
  const { flowers, loading, error, reload } = useFlowers();
  const compose = useCompose();
  const [filter, setFilter] = useState<Filter>("all");
  const [lockedFlower, setLockedFlower] = useState<Flower | null>(null);

  const shown = useMemo(() => {
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).getTime();
    const sorted = [...flowers].sort((a, b) => b.plantedAt.localeCompare(a.plantedAt));

    return filter === "month" ? sorted.filter((flower) => new Date(flower.plantedAt).getTime() >= monthStart) : sorted;
  }, [filter, flowers, now]);

  const picked = compose.flowerIds.length;
  const full = picked >= maxBouquetFlowers;
  const lockLabel = (flower: Flower) => `Blooms ${formatPresentTime(presentArrivalFor(flower))}`;

  const body = () => {
    if (compose.loading || (loading && flowers.length === 0)) {
      return <StatusMessage kind="loading" message="Loading your sketches" />;
    }

    if (compose.loadError || error) {
      return <StatusMessage kind="error" message={compose.loadError ?? error ?? ""} onRetry={reload} />;
    }

    if (shown.length === 0) {
      return (
        <StatusMessage
          kind="empty"
          title={filter === "month" ? "Nothing this month yet" : "No sketches yet"}
          message="Plant a few sketches. Once they bloom in your weekly present, you can tie them into a bouquet."
        />
      );
    }

    return (
      <View style={[styles.grid, largeText && styles.gridLarge]}>
        {shown.map((flower) => {
          const index = compose.flowerIds.indexOf(flower.id);
          const locked = isGrowing(flower);

          return (
            <View key={flower.id} style={largeText ? styles.cellLarge : styles.cell}>
              <FlowerCard
                flower={flower}
                order={index >= 0 ? index + 1 : null}
                locked={locked}
                lockLabel={lockLabel(flower)}
                onPress={() => (locked ? setLockedFlower(flower) : compose.toggleFlower(flower.id))}
              />
            </View>
          );
        })}
      </View>
    );
  };

  return (
    <View style={styles.root}>
      <GlowBackground />
      <ScrollView contentContainerStyle={[styles.content, { paddingTop: insets.top }]}>
        <ComposeHeader backLabel="Bouquets" onBack={close} onCancel={close} step={1} stepName="Flowers" />
        <Text maxFontSizeMultiplier={maxScale.display} accessibilityRole="header" style={styles.title}>
          Pick flowers
        </Text>
        <View style={styles.filters} accessibilityRole="tablist">
          {(
            [
              ["all", "All"],
              ["month", "This month"],
            ] as const
          ).map(([value, label]) => (
            <Pressable
              key={value}
              onPress={() => setFilter(value)}
              accessibilityRole="tab"
              accessibilityState={{ selected: filter === value }}
              hitSlop={6}
              style={[styles.filter, filter === value && styles.filterOn]}
            >
              <MonoLabel size="small" color={filter === value ? colors.cream : colors.ink}>
                {label}
              </MonoLabel>
            </Pressable>
          ))}
        </View>
        {body()}
      </ScrollView>

      <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.sm }]}>
        <Text style={styles.count} accessibilityLiveRegion="polite">
          {`${picked} picked`}
          <Text style={styles.countMuted}>{full ? ", that’s the most" : `, up to ${maxBouquetFlowers}`}</Text>
        </Text>
        <PillButton label="Next" disabled={picked === 0} onPress={() => router.push("/compose/note")} />
      </View>

      <BottomSheet
        visible={lockedFlower !== null}
        onDismiss={() => setLockedFlower(null)}
        accessibilityLabel="Why this sketch is locked"
      >
        {lockedFlower && (
          <>
            <Text maxFontSizeMultiplier={maxScale.title} accessibilityRole="header" style={styles.sheetTitle}>
              {`${lockedFlower.placeName ?? "This sketch"} is still growing`}
            </Text>
            <MonoLabel size="small" style={styles.sheetMeta}>
              {`${lockLabel(lockedFlower)}, with your weekly present`}
            </MonoLabel>
            <Text style={styles.sheetText}>
              New flowers go into your next weekly present from Etch first. Open it and they bloom, then you can
              add them to any bouquet.
            </Text>
            <PillButton label="Got it" onPress={() => setLockedFlower(null)} style={styles.sheetButton} />
          </>
        )}
      </BottomSheet>
    </View>
  );
};

export default PickFlowersScreen;

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  content: {
    paddingHorizontal: spacing.screenGutter,
    paddingBottom: 140,
  },
  title: {
    ...textStyles.screenTitle,
    marginTop: spacing.md,
    color: colors.ink,
  },
  filters: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs,
    marginTop: spacing.md,
    marginBottom: spacing.lg,
  },
  filter: {
    minHeight: 36,
    justifyContent: "center",
    paddingHorizontal: 14,
    borderRadius: radii.pill,
    borderWidth: 1.2,
    borderColor: colors.hairline,
  },
  filterOn: {
    backgroundColor: colors.ink,
    borderColor: colors.ink,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginHorizontal: -7,
    rowGap: 22,
  },
  gridLarge: {
    rowGap: 28,
  },
  cell: {
    width: "33.33%",
    paddingHorizontal: 7,
  },
  cellLarge: {
    width: "50%",
    paddingHorizontal: 7,
  },
  card: {
    minHeight: minTouchTarget,
  },
  pressed: {
    opacity: 0.7,
  },
  photos: {
    height: 118,
    padding: 5,
    backgroundColor: colors.card,
    borderRadius: 2,
  },
  photosPicked: {
    borderWidth: 2,
    borderColor: colors.ink,
    padding: 3,
  },
  photosLocked: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.frostedCard,
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: colors.hairline,
  },
  inspo: {
    position: "absolute",
    right: -6,
    top: 10,
    width: "56%",
    height: 84,
    borderWidth: 3,
    borderColor: colors.card,
    transform: [{ rotate: "7deg" }],
  },
  artwork: {
    width: "72%",
    height: "100%",
    borderWidth: 3,
    borderColor: colors.card,
    transform: [{ rotate: "-2deg" }],
  },
  badge: {
    position: "absolute",
    right: 8,
    top: 8,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  badgePicked: {
    backgroundColor: colors.ink,
  },
  badgeEmpty: {
    borderWidth: 1.5,
    borderColor: colors.card,
    backgroundColor: colors.hairlineFaint,
  },
  cardTitle: {
    ...textStyles.bodySmall,
    marginTop: 8,
    color: colors.ink,
  },
  cardMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 2,
  },
  footer: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
    paddingTop: spacing.md,
    paddingHorizontal: spacing.screenGutter,
    backgroundColor: colors.frostedPaper,
    borderTopWidth: 1.5,
    borderStyle: "dashed",
    borderColor: colors.hairlineFaint,
  },
  count: {
    ...textStyles.body,
    flexShrink: 1,
    color: colors.ink,
  },
  countMuted: {
    color: colors.inkMuted,
  },
  sheetTitle: {
    ...textStyles.title,
    color: colors.ink,
  },
  sheetMeta: {
    marginTop: spacing.sm,
  },
  sheetText: {
    ...textStyles.body,
    marginTop: spacing.sm,
    color: colors.inkSoft,
  },
  sheetButton: {
    marginTop: spacing.lg,
  },
});
