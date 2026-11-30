import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import type { Flower } from "@/domain/types";
import { useFlowers } from "@/state/FlowersProvider";
import GlowBackground from "@/ui/GlowBackground";
import { PinIcon } from "@/ui/icons";
import MonoLabel from "@/ui/MonoLabel";
import PaperCard from "@/ui/PaperCard";
import PillButton from "@/ui/PillButton";
import TextField from "@/ui/TextField";
import TextLink from "@/ui/TextLink";
import { colors, fonts, spacing, textStyles } from "@/theme";

import ComposeHeader from "./ComposeHeader";
import { useCompose } from "./ComposeProvider";
import { placeNames, suggestedNote, suggestedTitle } from "./composeCopy";
import useCloseCompose from "./useCloseCompose";

const maxNote = 300;
const maxTitle = 60;

/** Step 2: name the bouquet and add a note, both tied to it (3.3). */
const NoteScreen = () => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const close = useCloseCompose();
  const compose = useCompose();
  const { flowers } = useFlowers();
  const [savingDraft, setSavingDraft] = useState(false);

  const picked = useMemo(
    () => compose.flowerIds.map((id) => flowers.find((flower) => flower.id === id)).filter((f): f is Flower => Boolean(f)),
    [compose.flowerIds, flowers],
  );
  const places = placeNames(picked);

  const next = () => {
    if (!compose.title.trim()) {
      compose.setTitle(suggestedTitle(picked));
    }

    router.push("/compose/preview");
  };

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
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.content, { paddingTop: insets.top, paddingBottom: insets.bottom + spacing.lg }]}
      >
        <ComposeHeader backLabel="Back" onBack={() => router.back()} onCancel={close} step={2} stepName="Note" />
        <Text accessibilityRole="header" style={styles.title}>
          Add a note
        </Text>
        <Text style={styles.lede}>Optional. Keep it short; it’s tied to the bouquet.</Text>

        <View style={styles.field}>
          <TextField
            label="Name it"
            value={compose.title}
            onChangeText={(text) => compose.setTitle(text.slice(0, maxTitle))}
            placeholder={suggestedTitle(picked)}
            autoCapitalize="sentences"
            returnKeyType="next"
          />
        </View>

        <PaperCard tilt={-1} edge="note" contentStyle={styles.noteCard}>
          <TextInput
            value={compose.note}
            onChangeText={(text) => compose.setNote(text.slice(0, maxNote))}
            placeholder="Write something for them"
            placeholderTextColor={colors.inkMuted}
            multiline
            accessibilityLabel="Note"
            style={styles.noteInput}
          />
          <MonoLabel size="small" style={styles.counter}>{`${compose.note.length} / ${maxNote}`}</MonoLabel>
        </PaperCard>

        <View style={styles.helpers}>
          <PillButton label="Suggest a note" variant="outline" size="compact" onPress={() => compose.setNote(suggestedNote(picked))} />
          {places.length > 0 && (
            <PillButton
              label="Add place names"
              variant="outline"
              size="compact"
              icon={<PinIcon />}
              onPress={() => {
                const line = places.join(", ");
                const note = compose.note.trim();

                compose.setNote((note ? `${note}\n${line}` : line).slice(0, maxNote));
              }}
            />
          )}
        </View>

        {compose.error && (
          <Text accessibilityRole="alert" style={styles.error}>
            {compose.error}
          </Text>
        )}

        <View style={styles.actions}>
          <PillButton label="Next" onPress={next} />
          <View style={styles.draft}>
            <TextLink label={savingDraft ? "Saving" : "Save draft"} onPress={() => void saveDraft()} />
          </View>
        </View>
      </ScrollView>
    </View>
  );
};

export default NoteScreen;

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  content: {
    paddingHorizontal: spacing.screenGutter,
  },
  title: {
    ...textStyles.screenTitle,
    marginTop: spacing.md,
    color: colors.ink,
  },
  lede: {
    ...textStyles.body,
    marginTop: spacing.xs,
    color: colors.inkSoft,
  },
  field: {
    marginTop: spacing.lg,
    marginBottom: spacing.lg,
  },
  noteCard: {
    paddingHorizontal: 20,
    paddingTop: 22,
    paddingBottom: 14,
  },
  noteInput: {
    minHeight: 150,
    fontFamily: fonts.serif,
    fontSize: 24,
    lineHeight: 31,
    color: colors.ink,
    textAlignVertical: "top",
  },
  counter: {
    alignSelf: "flex-end",
    marginTop: spacing.xs,
  },
  helpers: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginTop: spacing.lg,
  },
  error: {
    ...textStyles.caption,
    marginTop: spacing.md,
    color: colors.danger,
  },
  actions: {
    marginTop: spacing.xl,
    gap: spacing.xs,
  },
  draft: {
    alignItems: "center",
  },
});
