import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { toLocalDate } from "@/domain/dates";
import type { Flower } from "@/domain/types";
import { useNow } from "@/state/ClockProvider";
import { useFlowers } from "@/state/FlowersProvider";
import GlowBackground from "@/ui/GlowBackground";
import PillButton from "@/ui/PillButton";
import { colors, spacing, textStyles } from "@/theme";

import BouquetFlowers from "@/ui/BouquetFlowers";
import PresentReveal from "@/ui/PresentReveal";
import ComposeHeader from "./ComposeHeader";
import { useCompose } from "./ComposeProvider";
import { placeNames } from "./composeCopy";
import useCloseCompose from "./useCloseCompose";

type Mode = "bouquet" | "note" | "flowers";

/** Step 3: the bouquet as the recipient will see it (3.4), its note (3.4b), its flowers (3.5). */
const PreviewScreen = () => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const now = useNow();
  const close = useCloseCompose();
  const compose = useCompose();
  const { flowers } = useFlowers();
  const [view, setView] = useState<Mode>("bouquet");
  const [savingDraft, setSavingDraft] = useState(false);

  const picked = useMemo(
    () => compose.flowerIds.map((id) => flowers.find((flower) => flower.id === id)).filter((f): f is Flower => Boolean(f)),
    [compose.flowerIds, flowers],
  );
  const note = compose.note.trim();
  const title = compose.title.trim() || "Untitled bouquet";
  const places = placeNames(picked).join(", ");

  // Same as on the note step: saves the bouquet as a draft in Created and closes.
  const saveDraft = async () => {
    setSavingDraft(true);

    try {
      await compose.save();
      close();
    } catch {
      // compose.error shows the message.
    } finally {
      setSavingDraft(false);
    }
  };

  return (
    <View style={styles.root}>
      <GlowBackground />
      <ScrollView contentContainerStyle={[styles.content, { paddingTop: insets.top, paddingBottom: insets.bottom + spacing.lg }]}>
        <View style={styles.gutter}>
          <ComposeHeader
            backLabel={view === "bouquet" ? "Back" : "Preview"}
            onBack={() => (view === "bouquet" ? router.back() : setView("bouquet"))}
            onCancel={close}
            step={3}
            stepName="Preview, what they’ll see"
          />
          {view !== "flowers" && (
            <>
              <Text accessibilityRole="header" style={styles.title}>
                Preview your bouquet
              </Text>
              <Text style={styles.lede}>
                This is what they’ll see. Tap the bouquet to check the flowers, and the note to read it.
              </Text>
            </>
          )}
        </View>

        {view === "flowers" ? (
          // The same flowers view as every bouquet. Done goes back to the preview.
          <BouquetFlowers
            label={title}
            flowers={picked}
            today={toLocalDate(now)}
            onDone={() => setView("bouquet")}
          />
        ) : (
          <PresentReveal
            label={title}
            species={picked.map((flower) => flower.speciesId)}
            noteTeaser={note ? note.split(/[.!?\n]/)[0].slice(0, 60) : "No note"}
            noteSigner="you"
            noteHeading={title}
            noteBody={note || "You didn’t add a note."}
            hasNote={Boolean(note?.trim())}
            noteOpen={view === "note"}
            onOpenNote={() => setView("note")}
            onFoldNote={() => setView("bouquet")}
            onSeeFlowers={() => setView("flowers")}
          />
        )}

        {view !== "flowers" && (
          <View style={styles.gutter}>
            {view === "bouquet" && places !== "" && <Text style={styles.places}>{places}</Text>}
            {compose.error && (
              <Text accessibilityRole="alert" style={styles.error}>
                {compose.error}
              </Text>
            )}
            <View style={styles.actions}>
              <PillButton label="Looks good" onPress={() => router.push("/compose/share")} />
              <PillButton label="Save draft" variant="outline" busy={savingDraft} onPress={() => void saveDraft()} />
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

export default PreviewScreen;

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
  },
  gutter: {
    paddingHorizontal: spacing.screenGutter,
  },
  title: {
    ...textStyles.screenTitle,
    marginTop: spacing.md,
    color: colors.ink,
  },
  lede: {
    ...textStyles.bodySmall,
    marginTop: spacing.xs,
    marginBottom: spacing.sm,
    color: colors.inkSoft,
  },
  places: {
    ...textStyles.caption,
    textAlign: "center",
    marginTop: spacing.sm,
    color: colors.inkMuted,
  },
  error: {
    ...textStyles.caption,
    marginTop: spacing.md,
    textAlign: "center",
    color: colors.danger,
  },
  actions: {
    marginTop: spacing.lg,
    gap: 10,
  },
});
