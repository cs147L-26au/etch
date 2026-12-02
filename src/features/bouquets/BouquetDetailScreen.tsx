import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { activeDelivery, bouquetStatus, deliveryTime } from "@/domain/bouquets";
import type { BouquetId } from "@/domain/types";
import { useNow } from "@/state/ClockProvider";
import { errorMessage } from "@/state/errors";
import BackLink from "@/ui/BackLink";
import ConfirmSheet from "@/ui/ConfirmSheet";
import { formatDayDateTime } from "@/ui/format";
import GlowBackground from "@/ui/GlowBackground";
import { ChevronRightIcon } from "@/ui/icons";
import MonoLabel from "@/ui/MonoLabel";
import PillButton from "@/ui/PillButton";
import StatusMessage from "@/ui/StatusMessage";
import WrappedBouquet from "@/ui/WrappedBouquet";
import { colors, maxScale, minTouchTarget, spacing, textStyles } from "@/theme";

import { statusLabel } from "./bouquetCopy";
import BouquetStatusChip from "./components/BouquetStatusChip";
import RecipientSheet from "./components/RecipientSheet";
import ScheduleSheet from "./compose/ScheduleSheet";
import useBouquet from "./useBouquet";

type BouquetDetailScreenProps = {
  bouquetId: BouquetId;
};

type DetailRowProps = {
  label: string;
  value: string;
  onPress?: () => void;
};

/** "TO  Maya Chen ›" (3.9). Tappable rows open a sheet to change them. */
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
  const { bouquet, loading, error, reload, cancelDelivery, reschedule: moveDelivery, relabel } = useBouquet(bouquetId);
  const [rescheduling, setRescheduling] = useState(false);
  const [rescheduleBusy, setRescheduleBusy] = useState(false);
  const [rescheduleError, setRescheduleError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [canceling, setCanceling] = useState(false);
  const [cancelError, setCancelError] = useState<string | null>(null);
  const [renaming, setRenaming] = useState(false);
  const [renameBusy, setRenameBusy] = useState(false);
  const [renameError, setRenameError] = useState<string | null>(null);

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
  const edit = () => router.push({ pathname: "/compose", params: { bouquetId: bouquet.id } });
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
  const rename = () => {
    setRenameError(null);
    setRenaming(true);
  };

  const handleRename = async (name: string) => {
    setRenameBusy(true);
    setRenameError(null);

    try {
      await relabel(name);
      setRenaming(false);
    } catch (caught) {
      setRenameError(errorMessage(caught, "Could not change the name. Try again."));
    } finally {
      setRenameBusy(false);
    }
  };
  const sendDraft = () => router.push({ pathname: "/compose/share", params: { bouquetId: bouquet.id } });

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

        <View style={styles.art} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
          <WrappedBouquet species={bouquet.flowers.map((flower) => flower.speciesId)} width={240} />
        </View>

        <BouquetStatusChip status={status} label={statusLabel(bouquet, now)} />
        <Text maxFontSizeMultiplier={maxScale.display} accessibilityRole="header" style={styles.title}>
          {bouquet.title}
        </Text>

        <View style={styles.rows}>
          {delivery && (
            <DetailRow
              label="To"
              value={recipient}
              // A note to yourself stays "Me". Anyone else can be renamed.
              onPress={recipient === "Me" ? undefined : rename}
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
          />
          {bouquet.note && (
            <View style={styles.note}>
              <MonoLabel size="small">Note</MonoLabel>
              <Text style={styles.noteText}>{bouquet.note}</Text>
            </View>
          )}
        </View>

        <View style={styles.actions}>
          {status === "scheduled" && (
            <>
              <View style={styles.pair}>
                <PillButton label="Edit bouquet" variant="outline" onPress={edit} style={styles.half} />
                <PillButton label="Reschedule" variant="outline" onPress={reschedule} style={styles.half} />
              </View>
              <PillButton label="Cancel delivery" variant="danger" onPress={() => setConfirming(true)} />
            </>
          )}
          {status === "draft" && (
            <View style={styles.pair}>
              <PillButton label="Edit bouquet" variant="outline" onPress={edit} style={styles.half} />
              <PillButton label="Send" onPress={sendDraft} style={styles.half} />
            </View>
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

      <RecipientSheet
        visible={renaming}
        initial={recipient}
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
    alignItems: "center",
    marginTop: spacing.md,
    marginBottom: spacing.lg,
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
  },
  noteText: {
    ...textStyles.body,
    color: colors.inkSoft,
  },
  actions: {
    marginTop: spacing.xl,
    gap: 10,
  },
  pair: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  half: {
    flexGrow: 1,
    flexBasis: 140,
  },
});
