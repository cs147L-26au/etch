import { useRouter } from "expo-router";
import { useCallback, useState } from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { bouquetRepository } from "@/data";
import type { SendBouquetInput } from "@/data/repositories";
import { activeDelivery, bouquetStatus, deliveryTime } from "@/domain/bouquets";
import { toLocalDate } from "@/domain/dates";
import type { BouquetId, Flower } from "@/domain/types";
import { useAuth } from "@/state/AuthProvider";
import { useNow } from "@/state/ClockProvider";
import { useFlowers } from "@/state/FlowersProvider";
import { errorMessage } from "@/state/errors";
import BackLink from "@/ui/BackLink";
import ConfirmSheet from "@/ui/ConfirmSheet";
import { formatDayDateTime } from "@/ui/format";
import GlowBackground from "@/ui/GlowBackground";
import { ChevronRightIcon, CloseIcon } from "@/ui/icons";
import MonoLabel from "@/ui/MonoLabel";
import PillButton from "@/ui/PillButton";
import StatusMessage from "@/ui/StatusMessage";
import PresentGallery from "@/ui/PresentGallery";
import PresentReveal from "@/ui/PresentReveal";
import { colors, maxScale, minTouchTarget, spacing, textStyles } from "@/theme";

import { statusLabel } from "./bouquetCopy";
import BouquetStatusChip from "./components/BouquetStatusChip";
import RenameSheet from "./components/RenameSheet";
import SendButtons from "./components/SendButtons";
import { forgetGif } from "./gif/savedGifs";
import ScheduleSheet from "./compose/ScheduleSheet";
import useBouquet from "./useBouquet";

type BouquetDetailScreenProps = {
  bouquetId: BouquetId;
};

/** The note's first sentence, for the tag on the string. */
const teaserOf = (note: string | null) => (note ? note.split(/[.!?\n]/)[0].slice(0, 60) : "No note");

type DetailRowProps = {
  label: string;
  value: string;
  onPress?: () => void;
};

/** "TO  Maya Chen ›" (3.9). Tappable rows open the send flow. */
const DetailRow = ({ label, value, onPress }: DetailRowProps) => (
  <Pressable
    onPress={onPress}
    disabled={!onPress}
    accessibilityRole={onPress ? "button" : "text"}
    accessibilityLabel={`${label}: ${value}`}
    style={({ pressed }) => [styles.row, pressed && styles.pressed]}
  >
    <MonoLabel size="small">{label}</MonoLabel>
    <View style={styles.rowValue}>
      <Text style={styles.rowText}>{value}</Text>
      {onPress && <ChevronRightIcon color={colors.inkMuted} />}
    </View>
  </Pressable>
);

/** One bouquet you made: scheduled, draft or sent (3.9), and "Cancel delivery" (3.9b). */
const BouquetDetailScreen = ({ bouquetId }: BouquetDetailScreenProps) => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const now = useNow();
  const { bouquet, loading, error, reload, cancelDelivery, reschedule: moveDelivery, rename } = useBouquet(bouquetId);
  const [rescheduling, setRescheduling] = useState(false);
  const [rescheduleBusy, setRescheduleBusy] = useState(false);
  const [rescheduleError, setRescheduleError] = useState<string | null>(null);
  const [view, setView] = useState<"bouquet" | "note" | "flowers">("bouquet");
  const { flowers } = useFlowers();
  const [renaming, setRenaming] = useState(false);
  const [renameBusy, setRenameBusy] = useState(false);
  const [renameError, setRenameError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [canceling, setCanceling] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);
  const { profile } = useAuth();

  // Another send of the same bouquet (Share, or Send to yourself), then the page reloads.
  const send = useCallback(
    async (input: SendBouquetInput) => {
      const delivery = await bouquetRepository.send(bouquetId, input);

      void reload();

      return delivery;
    },
    [bouquetId, reload],
  );

  const header = (
    <View style={styles.header}>
      <BackLink label="Bouquets" onPress={() => router.back()} />
    </View>
  );

  if (!bouquet) {
    return (
      <View style={[styles.root, { paddingTop: insets.top }]}>
        <GlowBackground />
        <View style={styles.content}>{header}</View>
        {loading ? (
          <StatusMessage kind="loading" />
        ) : error ? (
          <StatusMessage kind="error" message={error} onRetry={reload} />
        ) : (
          <StatusMessage kind="empty" title="This bouquet is gone" message="It may have been deleted." />
        )}
      </View>
    );
  }

  const status = bouquetStatus(bouquet, now);
  const delivery = activeDelivery(bouquet);
  const at = delivery ? deliveryTime(delivery) : null;
  const recipient = delivery?.recipientLabel ?? "Someone";
  // Drafts and scheduled bouquets can still change. Sent ones are what they got.
  const editable = status !== "sent";
  const edit = () => router.push({ pathname: "/compose", params: { bouquetId: bouquet.id } });
  const editNote = () => router.push({ pathname: "/compose/note", params: { bouquetId: bouquet.id } });
  const reschedule = () => {
    setRescheduleError(null);
    setRescheduling(true);
  };

  const handleReschedule = async (newTime: Date) => {
    setRescheduleBusy(true);
    setRescheduleError(null);

    try {
      await moveDelivery(newTime);
      setRescheduling(false);
    } catch (caught) {
      setRescheduleError(errorMessage(caught, "Could not change the time. Try again."));
    } finally {
      setRescheduleBusy(false);
    }
  };
  const toSelf = delivery?.channel === "self";
  // The bouquet's own flowers, in its order. A flower deleted since is left out.
  const picked = bouquet.flowers
    .map((item) => flowers.find((flower) => flower.id === item.flowerId))
    .filter((flower): flower is Flower => Boolean(flower));
  const shared = bouquet.deliveries.some((item) => item.channel !== "self" && item.canceledAt === null);

  const handleRename = async (name: string) => {
    setRenameBusy(true);
    setRenameError(null);

    try {
      await rename(name);
      // The kept GIF has the old name: the next share makes a new one.
      if (delivery) {
        forgetGif(delivery.id);
      }
      setRenaming(false);
    } catch (caught) {
      setRenameError(errorMessage(caught, "Could not change the name. Try again."));
    } finally {
      setRenameBusy(false);
    }
  };

  const handleCancel = async () => {
    setCanceling(true);
    setCancelError(null);

    try {
      await cancelDelivery();
      setConfirming(false);
    } catch (caught) {
      setCancelError(errorMessage(caught, "Could not cancel the delivery. Try again."));
    } finally {
      setCanceling(false);
    }
  };

  return (
    <View style={styles.root}>
      <GlowBackground />
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top, paddingBottom: insets.bottom + spacing.lg },
        ]}
      >
        {header}

        <Text maxFontSizeMultiplier={maxScale.display} accessibilityRole="header" style={styles.title}>
          {bouquet.title}
        </Text>
        <View style={styles.status}>
          <BouquetStatusChip status={status} label={statusLabel(bouquet, now)} />
        </View>

        {/* The bouquet as it opens in the app: tap the note to unfold it, the bouquet for its sketches. */}
        <View style={styles.art}>
          <PresentReveal
            label={toSelf ? "A gift to yourself" : recipient === "Someone" ? "Your bouquet" : `A bouquet for ${recipient}`}
            species={bouquet.flowers.map((flower) => flower.speciesId)}
            noteTeaser={teaserOf(bouquet.note)}
            noteHeading={bouquet.title}
            noteBody={bouquet.note || "No note with this one."}
            noteSigner="you"
            hasNote={Boolean(bouquet.note?.trim())}
            noteOpen={view === "note"}
            onOpenNote={() => setView("note")}
            onFoldNote={() => setView("bouquet")}
            onSeeFlowers={() => setView("flowers")}
          />
        </View>


        <View style={styles.rows}>
          {delivery && (
            <DetailRow
              label="To"
              value={toSelf ? "You" : recipient}
              // A gift to yourself stays yours.
              onPress={
                toSelf
                  ? undefined
                  : () => {
                      setRenameError(null);
                      setRenaming(true);
                    }
              }
            />
          )}
          {at && (
            <DetailRow
              label={status === "scheduled" ? "Delivers" : "Delivered"}
              value={formatDayDateTime(at)}
              onPress={status === "scheduled" ? reschedule : undefined}
            />
          )}
          <DetailRow
            label="Flowers"
            value={`${bouquet.flowers.length} ${bouquet.flowers.length === 1 ? "flower" : "flowers"}`}
            onPress={editable ? edit : undefined}
          />
          <DetailRow
            label="GIF made"
            value={shared ? "Yes, view it" : "No"}
            onPress={
              shared ? () => router.push({ pathname: "/gift/[bouquetId]", params: { bouquetId: bouquet.id } }) : undefined
            }
          />
          {(bouquet.note || editable) && (
            <Pressable
              onPress={editable ? editNote : undefined}
              disabled={!editable}
              accessibilityRole={editable ? "button" : "text"}
              accessibilityLabel={`Note: ${bouquet.note || "none"}`}
              accessibilityHint={editable ? "Edits the note" : undefined}
              style={({ pressed }) => [styles.note, pressed && styles.pressed]}
            >
              <View style={styles.noteHeader}>
                <MonoLabel size="small">Note</MonoLabel>
                {editable && <ChevronRightIcon color={colors.inkMuted} />}
              </View>
              <Text style={styles.noteText}>{bouquet.note || "Add a note"}</Text>
            </Pressable>
          )}
        </View>

        <View style={styles.actions}>
          <View>
            <SendButtons
              content={{
                species: bouquet.flowers.map((flower) => flower.speciesId),
                title: bouquet.title,
                recipient: null,
                note: bouquet.note ?? "",
                signer: profile?.displayName ?? "a friend",
              }}
              flowers={picked}
              send={send}
              shareLabel={shared ? "Share again" : "Share"}
              onSent={() => undefined}
            />
          </View>
          {status === "scheduled" && (
            <PillButton label="Cancel delivery" variant="danger" onPress={() => setConfirming(true)} />
          )}
        </View>
      </ScrollView>

      <ScheduleSheet
        visible={rescheduling}
        initial={at}
        title={recipient === "Me" ? "When should it reach you?" : `When should ${recipient} get it?`}
        confirmLabel="Save new time"
        busy={rescheduleBusy}
        error={rescheduleError}
        onCancel={() => setRescheduling(false)}
        onConfirm={(newTime) => void handleReschedule(newTime)}
      />

      {/* The sketches open full screen, as from a received bouquet (3.13). */}
      <Modal
        visible={view === "flowers"}
        animationType="slide"
        presentationStyle="fullScreen"
        onRequestClose={() => setView("bouquet")}
      >
        <View style={[styles.flowers, { paddingTop: insets.top, paddingBottom: insets.bottom + spacing.lg }]}>
          <GlowBackground />
          <View style={styles.flowersHeader}>
            <Pressable
              onPress={() => setView("bouquet")}
              accessibilityRole="button"
              accessibilityLabel="Back to the bouquet"
              hitSlop={8}
              style={styles.close}
            >
              <CloseIcon />
            </Pressable>
          </View>
          <MonoLabel style={styles.flowersLabel}>{bouquet.title}</MonoLabel>
          <View style={styles.gallery}>
            <PresentGallery flowers={picked} today={toLocalDate(now)} />
          </View>
          <Text style={styles.footnote}>Tap a sketch to see the place that inspired it.</Text>
        </View>
      </Modal>

      <RenameSheet
        visible={renaming}
        initial={recipient === "Someone" ? "" : recipient}
        busy={renameBusy}
        error={renameError}
        onCancel={() => setRenaming(false)}
        onSave={(name) => void handleRename(name)}
      />

      <ConfirmSheet
        visible={confirming}
        title="Cancel this delivery?"
        message={`${recipient} won’t get it. The bouquet stays in Created as a draft, so you can send it later.`}
        cancelLabel="Keep"
        confirmLabel="Cancel delivery"
        onCancel={() => setConfirming(false)}
        onConfirm={handleCancel}
        busy={canceling}
        error={cancelError}
      />
    </View>
  );
};

export default BouquetDetailScreen;

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  content: {
    paddingHorizontal: spacing.screenGutter,
  },
  header: {
    minHeight: minTouchTarget,
    justifyContent: "center",
  },
  art: {
    marginTop: spacing.md,
    marginBottom: spacing.lg,
  },
  status: {
    marginTop: spacing.sm,
  },
  title: {
    ...textStyles.screenTitle,
    marginTop: spacing.sm,
    color: colors.ink,
  },
  rows: {
    marginTop: spacing.lg,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    columnGap: spacing.sm,
    minHeight: 60,
    paddingVertical: spacing.xs,
    borderBottomWidth: 1,
    borderBottomColor: colors.row,
  },
  pressed: {
    opacity: 0.6,
  },
  rowValue: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexShrink: 1,
  },
  rowText: {
    ...textStyles.body,
    flexShrink: 1,
    color: colors.ink,
  },
  note: {
    paddingVertical: spacing.sm,
    gap: spacing.xs,
    minHeight: 60,
  },
  noteHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  flowers: {
    flex: 1,
    backgroundColor: colors.paper,
  },
  flowersHeader: {
    flexDirection: "row",
    paddingHorizontal: spacing.screenGutter,
    minHeight: minTouchTarget,
    alignItems: "center",
  },
  close: {
    width: minTouchTarget,
    height: minTouchTarget,
    justifyContent: "center",
  },
  flowersLabel: {
    alignSelf: "center",
    marginTop: spacing.md,
  },
  gallery: {
    marginTop: spacing.sm,
  },
  footnote: {
    ...textStyles.caption,
    marginTop: spacing.lg,
    paddingHorizontal: spacing.screenGutter,
    textAlign: "center",
    color: colors.inkSoft,
  },
  noteText: {
    ...textStyles.body,
    color: colors.inkSoft,
  },
  actions: {
    marginTop: spacing.xl,
    gap: 10,
  },
});
