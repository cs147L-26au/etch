import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import type { Flower } from "@/domain/types";
import { useAuth } from "@/state/AuthProvider";
import { useFlowers } from "@/state/FlowersProvider";
import GlowBackground from "@/ui/GlowBackground";
import TextField from "@/ui/TextField";
import PillButton from "@/ui/PillButton";
import { colors, spacing, textStyles } from "@/theme";

import SendButtons from "../components/SendButtons";
import type { GifContent } from "../gif/GifMaker";
import ComposeHeader from "./ComposeHeader";
import { useCompose } from "./ComposeProvider";
import useCloseCompose from "./useCloseCompose";

/**
 * Step 4: send the bouquet (3.6, 3.7b). Two buttons:
 * - Share: makes the bouquet GIF and opens the share sheet. They see it play in
 *   the chat, no app needed.
 * - Send to yourself: no GIF. Pick a day; it shows up on Home as a gift to
 *   yourself and opens with the app's bouquet and note.
 */
const ShareScreen = () => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const close = useCloseCompose();
  const compose = useCompose();
  const { flowers } = useFlowers();
  const { profile } = useAuth();
  const [name, setName] = useState("");

  const title = compose.title.trim() || "Untitled bouquet";
  const again = compose.sentTo.length > 0;
  const picked = useMemo(
    () =>
      compose.flowerIds
        .map((id) => flowers.find((flower) => flower.id === id))
        .filter((flower): flower is Flower => Boolean(flower)),
    [compose.flowerIds, flowers],
  );
  const species = picked.map((flower) => flower.speciesId);
  const gifContent: GifContent = {
    species,
    title,
    recipient: name.trim() || null,
    note: compose.note,
    signer: profile?.displayName ?? "a friend",
  };

  const [savingDraft, setSavingDraft] = useState(false);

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
        <View style={styles.gutter}>
          <ComposeHeader backLabel="Back" onBack={() => router.back()} onCancel={close} step={4} stepName="Send" />
          {again && (
            <Text style={styles.again}>{`Sent to ${compose.sentTo.map((to) => (to === "Me" ? "you" : to)).join(", ")}.`}</Text>
          )}


          <View style={styles.newName}>
            <TextField
              label="Who it’s for (optional)"
              value={name}
              onChangeText={(text) => setName(text.slice(0, 60))}
              placeholder="Maya Chen"
              autoCapitalize="words"
            />
          </View>

          <View style={styles.actions}>
            <SendButtons
              content={gifContent}
              flowers={picked}
              send={compose.send}
              onSent={() => router.push("/compose/sent")}
            />
          </View>

          {compose.error && (
            <Text accessibilityRole="alert" style={styles.error}>
              {compose.error}
            </Text>
          )}
          <View style={styles.draft}>
            <PillButton label="Save draft" variant="outline" busy={savingDraft} onPress={() => void saveDraft()} />
          </View>
          <Text style={styles.footnote}>
            Share sends a GIF they see play right in the chat: the bouquet, then each sketch’s artwork and inspo pic. Send to yourself has no GIF: it opens in etch on the day you pick.
          </Text>
        </View>
      </ScrollView>

    </View>
  );
};

export default ShareScreen;

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  content: {},
  gutter: {
    paddingHorizontal: spacing.screenGutter,
  },
  again: {
    ...textStyles.body,
    marginTop: spacing.md,
    color: colors.inkSoft,
  },
  newName: {
    marginTop: spacing.lg,
  },
  actions: {
    marginTop: spacing.lg,
  },
  error: {
    ...textStyles.caption,
    marginTop: spacing.md,
    color: colors.danger,
  },
  draft: {
    marginTop: spacing.lg,
  },
  footnote: {
    ...textStyles.labelSmall,
    textAlign: "center",
    marginTop: spacing.sm,
    color: colors.inkMuted,
  },
});
