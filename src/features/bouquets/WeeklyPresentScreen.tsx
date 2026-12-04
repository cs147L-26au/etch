import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { bouquetSpecies } from "@/domain/weeklyPresents";
import type { LocalDate } from "@/domain/types";
import { errorMessage } from "@/state/errors";
import { useTodaySeedPacket } from "@/state/SeedPacketProvider";
import useWeeklyPresents from "@/state/useWeeklyPresents";
import BackLink from "@/ui/BackLink";
import { formatMonthDay } from "@/ui/format";
import GlowBackground from "@/ui/GlowBackground";
import { CloseIcon } from "@/ui/icons";
import MonoLabel from "@/ui/MonoLabel";
import PillButton from "@/ui/PillButton";
import StatusMessage from "@/ui/StatusMessage";
import { colors, minTouchTarget, spacing, textStyles } from "@/theme";

import PresentGallery from "@/ui/PresentGallery";
import PresentLocked from "./components/PresentLocked";
import PresentReveal from "@/ui/PresentReveal";
import { noteBody, noteTeaser } from "./presentCopy";

type WeeklyPresentScreenProps = {
  arrivesOn: LocalDate;
};

/** What an opened present shows: the wrapped bouquet, its note, or the flowers. */
type PresentView = "bouquet" | "note" | "flowers";

/**
 * One weekly present from Etch. Locked with a countdown before Sunday 9:00 am,
 * then "Open present" blooms its sketches. Opened, it shows the wrapped bouquet
 * with Etch's note on a string (3.12, 3.12b); tapping the bouquet shows the gallery (3.13).
 */
const WeeklyPresentScreen = ({ arrivesOn }: WeeklyPresentScreenProps) => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { today } = useTodaySeedPacket();
  const { find, open, loading, error } = useWeeklyPresents();
  const [view, setView] = useState<PresentView>("bouquet");
  const [opening, setOpening] = useState(false);
  const [openError, setOpenError] = useState<string | null>(null);
  const [justOpened, setJustOpened] = useState(false);
  const present = find(arrivesOn);
  const day = formatMonthDay(arrivesOn);

  const handleOpen = async () => {
    if (!present) {
      return;
    }

    setOpening(true);
    setOpenError(null);

    try {
      await open(present);
      setJustOpened(true);
      setView("bouquet");
    } catch (caught) {
      setOpenError(errorMessage(caught, "Could not open your bouquet. Try again."));
    } finally {
      setOpening(false);
    }
  };

  const close = (
    <Pressable
      onPress={() => (view === "flowers" ? setView("bouquet") : router.back())}
      accessibilityRole="button"
      accessibilityLabel={view === "flowers" ? "Back to the bouquet" : "Close"}
      hitSlop={8}
      style={styles.close}
    >
      <CloseIcon />
    </Pressable>
  );

  const renderBody = () => {
    if (!present) {
      return loading ? (
        <StatusMessage kind="loading" />
      ) : (
        <StatusMessage
          kind={error ? "error" : "empty"}
          title="No bouquet here"
          message={error ?? "There are no sketches for this week."}
        />
      );
    }

    const count = present.flowers.length;

    if (present.status !== "opened") {
      return (
        <PresentLocked
          arrivesAt={present.arrivesAt}
          count={count}
          ready={present.status === "ready"}
          opening={opening}
          error={openError}
          onOpen={() => void handleOpen()}
        />
      );
    }

    if (view === "flowers") {
      return (
        <>
          <MonoLabel style={styles.centered}>{`This week's bouquet, ${day}`}</MonoLabel>
          <View style={styles.gallery}>
            <PresentGallery flowers={present.flowers} today={today} />
          </View>
          <Text style={styles.footnote}>
            {justOpened
              ? count === 1
                ? "Your flower just bloomed. Now you can add it to your personalized bouquets."
                : `These ${count} flowers just bloomed. Now you can add them to your personalized bouquets.`
              : `${count} ${count === 1 ? "flower" : "flowers"} bloomed in this bouquet.`}
          </Text>
          <View style={styles.footer}>
            <PillButton
              label="Done viewing bouquet"
              onPress={() => router.back()}
              accessibilityHint="Closes this bouquet"
            />
          </View>
        </>
      );
    }

    return (
      <PresentReveal
        label={`This week's bouquet, ${day}`}
        species={bouquetSpecies(present.flowers, 6)}
        noteTeaser={noteTeaser(present)}
        noteHeading={`From Etch, ${day}`}
        noteBody={noteBody(present)}
        noteOpen={view === "note"}
        onOpenNote={() => setView("note")}
        onFoldNote={() => setView("bouquet")}
        onSeeFlowers={() => setView("flowers")}
      />
    );
  };

  // The opened bouquet, with or without its note open, links back to all bouquets (3.12, 3.12b).
  // Tapping the note folds it back.
  const showsBouquet = present?.status === "opened" && view !== "flowers";
  const header = showsBouquet ? <BackLink label="Bouquets" onPress={() => router.back()} /> : close;

  return (
    <View style={styles.root}>
      <GlowBackground />
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top, paddingBottom: insets.bottom + spacing.lg },
        ]}
      >
        <View style={styles.header}>{header}</View>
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
  footer: {
    marginTop: "auto",
    paddingTop: spacing.lg,
    paddingHorizontal: spacing.screenGutter,
  },
  footnote: {
    ...textStyles.caption,
    marginTop: spacing.lg,
    paddingHorizontal: spacing.screenGutter,
    textAlign: "center",
    color: colors.inkSoft,
  },
});
