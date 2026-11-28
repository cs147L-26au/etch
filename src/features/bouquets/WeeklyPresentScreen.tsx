import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import type { LocalDate } from "@/domain/types";
import { errorMessage } from "@/state/errors";
import { useTodaySeedPacket } from "@/state/SeedPacketProvider";
import useWeeklyPresents from "@/state/useWeeklyPresents";
import Countdown from "@/ui/Countdown";
import { formatMonthDay, formatPresentTime } from "@/ui/format";
import GlowBackground from "@/ui/GlowBackground";
import { CloseIcon, LockIcon } from "@/ui/icons";
import MonoLabel from "@/ui/MonoLabel";
import PillButton from "@/ui/PillButton";
import StatusMessage from "@/ui/StatusMessage";
import { colors, maxScale, minTouchTarget, spacing, textStyles } from "@/theme";

import LockedBuds from "./components/LockedBuds";
import PresentGallery from "./components/PresentGallery";

type WeeklyPresentScreenProps = {
  arrivesOn: LocalDate;
};

/**
 * One weekly present. Locked with a countdown before Sunday 9:00 am, then
 * "Open" blooms its sketches, then a gallery of them (3.13). The bouquet
 * wrapping and the note (3.12) come later.
 */
const WeeklyPresentScreen = ({ arrivesOn }: WeeklyPresentScreenProps) => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { today } = useTodaySeedPacket();
  const { find, open, loading, error } = useWeeklyPresents();
  const [opening, setOpening] = useState(false);
  const [openError, setOpenError] = useState<string | null>(null);
  const [justOpened, setJustOpened] = useState(false);
  const present = find(arrivesOn);

  const handleOpen = async () => {
    if (!present) {
      return;
    }

    setOpening(true);
    setOpenError(null);

    try {
      await open(present);
      setJustOpened(true);
    } catch (caught) {
      setOpenError(errorMessage(caught, "Could not open your present. Try again."));
    } finally {
      setOpening(false);
    }
  };

  const renderBody = () => {
    if (!present) {
      return loading ? (
        <StatusMessage kind="loading" />
      ) : (
        <StatusMessage
          kind={error ? "error" : "empty"}
          title="No present here"
          message={error ?? "There are no sketches for this week."}
        />
      );
    }

    const count = present.flowers.length;
    const sketches = `${count} ${count === 1 ? "sketch" : "sketches"}`;

    if (present.status === "opened") {
      return (
        <>
          <MonoLabel style={styles.centered}>{`This week's bouquet, ${formatMonthDay(present.arrivesOn)}`}</MonoLabel>
          <View style={styles.gallery}>
            <PresentGallery flowers={present.flowers} today={today} />
          </View>
          <Text style={styles.footnote}>
            {justOpened
              ? `These ${count} just bloomed. Add them to any bouquet.`
              : `${sketches} bloomed in this present.`}
          </Text>
        </>
      );
    }

    const ready = present.status === "ready";

    return (
      <View style={styles.locked}>
        <LockIcon size={28} />
        <Text maxFontSizeMultiplier={maxScale.title} accessibilityRole="header" style={styles.title}>
          {ready ? "Your present is ready" : `Locked until ${formatPresentTime(present.arrivesAt)}`}
        </Text>
        {!ready && (
          <Countdown
            until={present.arrivesAt}
            prefix="Opens in"
            doneLabel="Opening now"
            size="regular"
            color={colors.ink}
          />
        )}
        <Text style={styles.message}>
          {ready
            ? `${sketches} bloomed this week. Open it to see them.`
            : `${sketches} ${count === 1 ? "is" : "are"} growing for it. Keep planting until then.`}
        </Text>
        <View style={styles.buds}>
          <LockedBuds count={count} size={54} />
        </View>
        {ready && (
          <PillButton
            label="Open present"
            onPress={() => void handleOpen()}
            busy={opening}
            style={styles.open}
          />
        )}
        {openError && <StatusMessage kind="error" message={openError} />}
      </View>
    );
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
        <View style={styles.header}>
          <Pressable
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="Close"
            hitSlop={8}
            style={styles.close}
          >
            <CloseIcon />
          </Pressable>
        </View>
        {renderBody()}
      </ScrollView>
    </View>
  );
};

export default WeeklyPresentScreen;

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: spacing.screenGutter,
    minHeight: minTouchTarget,
  },
  close: {
    width: minTouchTarget,
    height: minTouchTarget,
    justifyContent: "center",
  },
  centered: {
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
  locked: {
    alignItems: "center",
    gap: spacing.sm,
    marginTop: 80,
    paddingHorizontal: spacing.screenGutter,
  },
  title: {
    ...textStyles.title,
    textAlign: "center",
    color: colors.ink,
  },
  message: {
    ...textStyles.bodySmall,
    textAlign: "center",
    color: colors.inkMuted,
  },
  buds: {
    marginTop: spacing.md,
  },
  open: {
    alignSelf: "stretch",
    marginTop: spacing.lg,
  },
});
