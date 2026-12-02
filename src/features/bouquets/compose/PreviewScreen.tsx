import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { toLocalDate } from "@/domain/dates";
import type { Flower } from "@/domain/types";
import { useNow } from "@/state/ClockProvider";
import { useFlowers } from "@/state/FlowersProvider";
import GlowBackground from "@/ui/GlowBackground";
import MonoLabel from "@/ui/MonoLabel";
import PillButton from "@/ui/PillButton";
import { colors, spacing, textStyles } from "@/theme";

import PresentGallery from "@/ui/PresentGallery";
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

  const picked = useMemo(
    () => compose.flowerIds.map((id) => flowers.find((flower) => flower.id === id)).filter((f): f is Flower => Boolean(f)),
    [compose.flowerIds, flowers],
  );
  const note = compose.note.trim();
  const title = compose.title.trim() || "Untitled bouquet";
  const places = placeNames(picked).join(", ");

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
        </View>

        {view === "flowers" ? (
          <>
            <MonoLabel style={styles.centered}>{title}</MonoLabel>
            <View style={styles.gallery}>
              <PresentGallery flowers={picked} today={toLocalDate(now)} />
            </View>
            <Text style={styles.footnote}>Their copy saves to Received.</Text>
          </>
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

        <View style={styles.gutter}>
          {view === "bouquet" && places !== "" && <Text style={styles.places}>{places}</Text>}
          <View style={styles.actions}>
            <PillButton label="Looks good" onPress={() => router.push("/compose/share")} />
            {view !== "flowers" && (
              <PillButton label="See the flowers" variant="outline" onPress={() => setView("flowers")} />
            )}
          </View>
        </View>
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
  centered: {
    textAlign: "center",
    marginTop: spacing.lg,
  },
  gallery: {
    marginTop: spacing.md,
  },
  footnote: {
    ...textStyles.caption,
    textAlign: "center",
    marginTop: spacing.md,
    color: colors.inkMuted,
  },
  places: {
    ...textStyles.caption,
    textAlign: "center",
    marginTop: spacing.sm,
    color: colors.inkMuted,
  },
  actions: {
    marginTop: spacing.lg,
    gap: 10,
  },
});
