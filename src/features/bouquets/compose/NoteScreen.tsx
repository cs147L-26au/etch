import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { Keyboard, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import type { Flower } from "@/domain/types";
import { useFlowers } from "@/state/FlowersProvider";
import GlowBackground from "@/ui/GlowBackground";
import { CheckIcon, PinIcon } from "@/ui/icons";
import MonoLabel from "@/ui/MonoLabel";
import PaperCard from "@/ui/PaperCard";
import PillButton from "@/ui/PillButton";
import TextField from "@/ui/TextField";
import TextLink from "@/ui/TextLink";
import { colors, fonts, radii, spacing, textStyles } from "@/theme";

import ComposeHeader from "./ComposeHeader";
import { useCompose } from "./ComposeProvider";
import { noteIdeas, placeNames, suggestedTitle } from "./composeCopy";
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
  // Which note idea shows under the buttons. Null: none yet.
  const [ideaIndex, setIdeaIndex] = useState<number | null>(null);
  const [noteFocused, setNoteFocused] = useState(false);

  const picked = useMemo(
    () => compose.flowerIds.map((id) => flowers.find((flower) => flower.id === id)).filter((f): f is Flower => Boolean(f)),
    [compose.flowerIds, flowers],
  );
  const places = placeNames(picked);
  const placesLine = places.join(", ");
  // Once the place names are in the note, the button grays out, so a second tap can't add them again.
  const placesAdded = placesLine !== "" && compose.note.includes(placesLine);

  const showNextIdea = () =>
    setIdeaIndex((current) => (current === null ? 0 : (current + 1) % noteIdeas.length));

  const idea = ideaIndex === null ? null : noteIdeas[ideaIndex];
  // Like the place names: once the idea is in the note, the button grays out.
  const ideaAdded = idea !== null && compose.note.includes(idea);

  // Adds the idea to the note, after anything already written.
  // (Not the clipboard: expo-clipboard is not in the team's development build.)
  const addIdea = () => {
    if (idea === null) {
      return;
    }

    const note = compose.note.trim();

    compose.setNote((note ? `${note}\n${idea}` : idea).slice(0, maxNote));
  };

  const addPlaceNames = () => {
    const note = compose.note.trim();

    compose.setNote((note ? `${note}\n${placesLine}` : placesLine).slice(0, maxNote));
  };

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
        // Scrolling, or tapping outside a field, puts the keyboard away.
        keyboardDismissMode="on-drag"
        contentContainerStyle={[styles.content, { paddingTop: insets.top, paddingBottom: insets.bottom + spacing.lg }]}
      >
        <ComposeHeader backLabel="Back" onBack={() => router.back()} onCancel={close} step={2} stepName="Note" />
        <Text accessibilityRole="header" style={styles.title}>
          Add a note
        </Text>
        <Text style={styles.lede}>Optional.</Text>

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
            onFocus={() => setNoteFocused(true)}
            onBlur={() => setNoteFocused(false)}
            style={styles.noteInput}
          />
          <View style={styles.noteFooter}>
            {/* Return adds a new line in a note, so this is the way to put the keyboard away. */}
            {noteFocused ? (
              <TextLink label="Done typing" align="start" onPress={() => Keyboard.dismiss()} />
            ) : (
              <View />
            )}
            <MonoLabel size="small">{`${compose.note.length} / ${maxNote}`}</MonoLabel>
          </View>
        </PaperCard>

        <View style={styles.helpers}>
          <PillButton
            label={ideaIndex === null ? "Suggest a note" : "Another idea"}
            variant="outline"
            size="compact"
            onPress={showNextIdea}
            accessibilityHint="Shows an idea for your note under the buttons"
          />
          {places.length > 0 && (
            <PillButton
              label={placesAdded ? "Place names added" : "Add place names"}
              variant="outline"
              size="compact"
              icon={<PinIcon />}
              disabled={placesAdded}
              onPress={addPlaceNames}
            />
          )}
        </View>

        {idea !== null && (
          <View style={styles.idea} accessibilityLiveRegion="polite">
            <MonoLabel size="small">An idea for your note</MonoLabel>
            <Text selectable style={styles.ideaText}>
              “{idea}”
            </Text>
            <PillButton
              label={ideaAdded ? "Added to your note" : "Add to my note"}
              variant="outline"
              size="compact"
              icon={ideaAdded ? <CheckIcon /> : undefined}
              disabled={ideaAdded}
              onPress={addIdea}
              accessibilityHint="Adds this idea to the end of your note"
              style={styles.copy}
            />
          </View>
        )}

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
    ...textStyles.label,
    marginTop: spacing.xs,
    color: colors.inkMuted,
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
  noteFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: spacing.xs,
  },
  idea: {
    marginTop: spacing.md,
    gap: spacing.xs,
    padding: spacing.md,
    borderRadius: radii.inset,
    borderWidth: 1,
    borderColor: colors.hairline,
  },
  copy: {
    alignSelf: "flex-start",
    marginTop: spacing.xs,
  },
  ideaText: {
    ...textStyles.bodySmall,
    color: colors.inkSoft,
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
