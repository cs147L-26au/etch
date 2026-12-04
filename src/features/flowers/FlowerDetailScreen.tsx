import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { isGrowing } from "@/domain/flowerLifecycle";
import type { FlowerId } from "@/domain/types";
import { useNow } from "@/state/ClockProvider";
import { errorMessage } from "@/state/errors";
import { useFlower, useFlowers } from "@/state/FlowersProvider";
import { useTodaySeedPacket } from "@/state/SeedPacketProvider";
import BackLink from "@/ui/BackLink";
import ConfirmSheet from "@/ui/ConfirmSheet";
import { formatWhen } from "@/ui/format";
import GlowBackground from "@/ui/GlowBackground";
import { LockIcon, PinIcon, TrashIcon } from "@/ui/icons";
import PillButton from "@/ui/PillButton";
import StatusMessage from "@/ui/StatusMessage";
import { colors, minTouchTarget, spacing, textStyles } from "@/theme";

import PhotoPair from "@/ui/PhotoPair";
import { bloomTiming } from "./growth";

type FlowerDetailScreenProps = {
  flowerId: FlowerId;
};

/** One flower: artwork and place, bloom status, delete (2.10, 2.11). */
const FlowerDetailScreen = ({ flowerId }: FlowerDetailScreenProps) => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { flower, loading, error } = useFlower(flowerId);
  const { remove } = useFlowers();
  const { today } = useTodaySeedPacket();
  const now = useNow();
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const goBack = () => router.back();

  const header = (
    <View style={styles.header}>
      <BackLink label="Sketches" onPress={goBack} />
      {flower && (
        <Pressable
          onPress={() => setConfirming(true)}
          accessibilityRole="button"
          accessibilityLabel="Delete this flower"
          style={styles.delete}
        >
          <TrashIcon />
        </Pressable>
      )}
    </View>
  );

  if (!flower) {
    return (
      <View style={[styles.root, { paddingTop: insets.top }]}>
        <GlowBackground />
        {header}
        {loading ? (
          <StatusMessage kind="loading" />
        ) : (
          <StatusMessage
            kind={error ? "error" : "empty"}
            title="This flower is gone"
            message={error ?? "It may have been deleted."}
          />
        )}
      </View>
    );
  }

  const growing = isGrowing(flower);
  const timing = bloomTiming(flower, now);
  const when = formatWhen(flower.plantedAt, today);

  const handleDelete = async () => {
    setDeleting(true);
    setDeleteError(null);

    try {
      await remove(flower.id);
      setConfirming(false);
      router.back();
    } catch (caught) {
      setDeleteError(errorMessage(caught, "Could not delete this flower."));
      setDeleting(false);
    }
  };

  return (
    <View style={styles.root}>
      <GlowBackground />
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top, paddingBottom: spacing.lg },
        ]}
      >
        {header}
        <View style={styles.photos}>
          <PhotoPair
            artwork={flower.artwork}
            inspo={flower.inspo}
            placeName={flower.placeName}
            caption={when}
          />
        </View>

        <View style={styles.infoRow}>
          {growing && <LockIcon size={16} />}
          <Text style={styles.info}>
            <Text style={styles.infoStrong}>
              {growing ? `Growing. It unlocks ${timing.label}.` : "Bloomed."}
            </Text>
            {growing
              ? " It joins your next weekly bouquet, then you can add it to your own bouquets."
              : " You can add it to any bouquet."}
          </Text>
        </View>

        {flower.placeName && (
          <View style={styles.placeRow}>
            <PinIcon size={18} />
            <Text style={styles.place}>{flower.placeName}</Text>
          </View>
        )}

      </ScrollView>

      {/* The text above is about bouquets, so this goes there: to the ones you made. */}
      <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.sm }]}>
        <PillButton
          label="Go to bouquets"
          onPress={() => router.dismissTo({ pathname: "/bouquets", params: { tab: "created" } })}
          accessibilityHint="Opens your bouquets, on the ones you made"
        />
      </View>

      <ConfirmSheet
        visible={confirming}
        title="Delete this flower?"
        message={
          growing
            ? "It's still growing, so it leaves your map and won't be in your next weekly bouquet."
            : "It leaves your map and your list."
        }
        cancelLabel="Keep"
        confirmLabel="Delete flower"
        onCancel={() => setConfirming(false)}
        onConfirm={handleDelete}
        busy={deleting}
        error={deleteError}
      />
    </View>
  );
};

export default FlowerDetailScreen;

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  content: {
    paddingHorizontal: spacing.screenGutter,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 0,
    minHeight: minTouchTarget,
  },
  delete: {
    width: minTouchTarget,
    height: minTouchTarget,
    alignItems: "center",
    justifyContent: "center",
  },
  photos: {
    marginTop: spacing.lg,
    marginBottom: spacing.xl,
  },
  infoRow: {
    flexDirection: "row",
    gap: 12,
    alignItems: "flex-start",
  },
  info: {
    ...textStyles.bodySmall,
    flex: 1,
    color: colors.inkOnKraft,
  },
  infoStrong: {
    fontFamily: textStyles.title.fontFamily,
    color: colors.ink,
  },
  placeRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: spacing.lg,
  },
  place: {
    ...textStyles.body,
    fontSize: 20,
    color: colors.ink,
  },
  footer: {
    paddingTop: spacing.sm,
    paddingHorizontal: spacing.screenGutter,
  },
});
