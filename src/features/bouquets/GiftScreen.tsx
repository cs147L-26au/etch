import { useRouter } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { bouquetRepository } from "@/data";
import { toLocalDate } from "@/domain/dates";
import { activeDelivery } from "@/domain/bouquets";
import type { BouquetId, Flower, SpeciesId } from "@/domain/types";
import { useNow } from "@/state/ClockProvider";
import { useAuth } from "@/state/AuthProvider";
import { useFlowers } from "@/state/FlowersProvider";
import GlowBackground from "@/ui/GlowBackground";
import { CloseIcon } from "@/ui/icons";
import MonoLabel from "@/ui/MonoLabel";
import PillButton from "@/ui/PillButton";
import PresentGallery from "@/ui/PresentGallery";
import PresentReveal from "@/ui/PresentReveal";
import StatusMessage from "@/ui/StatusMessage";
import { colors, minTouchTarget, spacing, textStyles } from "@/theme";

import GifMaker, { type GifContent } from "./gif/GifMaker";
import GifPreview from "./gif/GifPreview";
import { keepGif, savedGifUri } from "./gif/savedGifs";
import shareGif from "./gif/shareGif";
import useBouquet from "./useBouquet";

type GiftScreenProps = {
  bouquetId: BouquetId;
  /**
   * "home": a gift to yourself that arrived (marks it opened).
   * "app": the in-app bouquet, as a preview from its page.
   * "auto": the GIF if it was shared, else the in-app bouquet.
   */
  mode?: "home" | "app" | "auto";
};

type GiftView = "bouquet" | "note" | "flowers";

/** The note's first sentence, for the tag on the string. */
const teaserOf = (note: string | null) => (note ? note.split(/[.!?\n]/)[0].slice(0, 60) : "No note");

/**
 * A bouquet you made, as its recipient sees it. Sent to a friend: the GIF they
 * got in their chat, playing, with "Share the GIF again". Sent to yourself (no
 * GIF): the in-app reveal (3.12, 3.12b, 3.13), the wrapped bouquet with your
 * note on a string, then its sketches. Opens from the bouquet's page, and from
 * Home when a gift to yourself arrives, which marks it opened.
 */
const GiftScreen = ({ bouquetId, mode = "auto" }: GiftScreenProps) => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const now = useNow();
  const { bouquet, loading, error, reload } = useBouquet(bouquetId);
  const { flowers } = useFlowers();
  const { profile } = useAuth();
  const [making, setMaking] = useState<GifContent | null>(null);
  const [shareError, setShareError] = useState<string | null>(null);
  const [view, setView] = useState<GiftView>("bouquet");
  const marked = useRef(false);

  const delivery = bouquet ? activeDelivery(bouquet) : null;
  const toSelf = delivery?.channel === "self";
  const showGif = mode === "auto" && !toSelf;
  // The bouquet's own flowers, in its order. A flower deleted since is left out.
  const picked = useMemo(
    () =>
      (bouquet?.flowers ?? [])
        .map((item) => flowers.find((flower) => flower.id === item.flowerId))
        .filter((flower): flower is Flower => Boolean(flower)),
    [bouquet, flowers],
  );

  // A gift to yourself counts as opened when it is opened from Home (not a preview).
  useEffect(() => {
    if (mode === "home" && !marked.current && delivery && toSelf && delivery.openedAt === null) {
      marked.current = true;
      void bouquetRepository.markOpened(delivery.id).catch(() => undefined);
    }
  }, [delivery, mode, toSelf]);

  // What the sent GIF showed. ShareScreen saves "Someone" when no name was typed,
  // and that GIF said "A bouquet for you".
  const recipient = delivery?.recipientLabel && delivery.recipientLabel !== "Someone" ? delivery.recipientLabel : null;
  const species = bouquet?.flowers.map((flower) => flower.speciesId).join(",") ?? "";
  const signer = profile?.displayName ?? "a friend";
  // Which flowers the GIF shows, and whether each has bloomed, as one string.
  const pickedKey = picked.map((flower) => `${flower.id}:${flower.bloomedAt ?? ""}`).join(",");
  const gifContent = useMemo<GifContent | null>(
    () =>
      bouquet
        ? {
            species: species.split(",").filter(Boolean) as SpeciesId[],
            title: bouquet.title,
            recipient,
            note: bouquet.note ?? "",
            signer,
            flowers: picked,
          }
        : null,
    // Primitive deps, so a reload of the same bouquet does not start a new GIF.
    [species, bouquet?.title, bouquet?.note, recipient, signer, pickedKey],
  );

  // The sent GIF, kept on this phone. If there is none (sent from another phone,
  // or before GIFs were kept), it is made quietly behind the preview and kept,
  // so "Share the GIF again" opens the share sheet right away.
  const deliveryId = showGif ? (delivery?.id ?? null) : null;
  const [savedUri, setSavedUri] = useState<string | null>(null);
  const [quietFailed, setQuietFailed] = useState(false);
  const [waitingToShare, setWaitingToShare] = useState(false);
  // GifMaker keeps the callbacks from when it started, so they read this ref.
  const wantsShare = useRef(false);

  const wait = (waiting: boolean) => {
    wantsShare.current = waiting;
    setWaitingToShare(waiting);
  };

  useEffect(() => {
    setSavedUri(deliveryId ? savedGifUri(deliveryId) : null);
  }, [deliveryId]);

  const preparing = deliveryId !== null && savedUri === null && !quietFailed;

  const share = async (uri: string) => {
    try {
      await shareGif(uri, bouquet?.title ?? "Bouquet");
    } catch {
      setShareError("The share sheet didn’t open. Try again.");
    }
  };

  const keep = (uri: string) => {
    if (deliveryId) {
      keepGif(uri, deliveryId);
    }

    const kept = deliveryId ? savedGifUri(deliveryId) : null;

    setSavedUri(kept ?? uri);

    return kept ?? uri;
  };

  const quietDone = (uri: string) => {
    const ready = keep(uri);

    if (wantsShare.current) {
      wait(false);
      void share(ready);
    }
  };

  const quietFailedNow = () => {
    setQuietFailed(true);

    // The user already tapped Share: make it with the progress screen instead.
    if (wantsShare.current) {
      wait(false);
      setMaking(gifContent);
    }
  };

  const shareAgain = () => {
    setShareError(null);

    if (savedUri) {
      void share(savedUri);
    } else if (preparing) {
      wait(true);
    } else {
      setMaking(gifContent);
    }
  };

  const gifDone = (uri: string) => {
    setMaking(null);
    void share(keep(uri));
  };

  const label =
    mode === "app" && !toSelf
      ? "Your bouquet"
      : toSelf
        ? "A gift to yourself"
        : `A gift to ${recipient ?? "a friend"}`;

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
    if (!bouquet) {
      return loading ? (
        <StatusMessage kind="loading" />
      ) : error ? (
        <StatusMessage kind="error" message={error} onRetry={reload} />
      ) : (
        <StatusMessage kind="empty" title="This bouquet is gone" message="It may have been deleted." />
      );
    }

    if (showGif && gifContent) {
      return (
        <View style={styles.gifBody}>
          <MonoLabel style={styles.centered}>{recipient ? `The GIF ${recipient} got` : "The GIF you sent"}</MonoLabel>
          <View style={styles.gallery}>
            {preparing && (
              <GifMaker quiet content={gifContent} onDone={quietDone} onError={quietFailedNow} />
            )}
            <GifPreview content={gifContent} />
          </View>
          <View style={styles.gifActions}>
            <PillButton label="Share the GIF again" onPress={shareAgain} busy={waitingToShare} />
            {shareError && <Text style={styles.error}>{shareError}</Text>}
          </View>
        </View>
      );
    }

    if (view === "flowers") {
      return (
        <>
          <MonoLabel style={styles.centered}>{bouquet.title}</MonoLabel>
          <View style={styles.gallery}>
            <PresentGallery flowers={picked} today={toLocalDate(now)} />
          </View>
          <Text style={styles.footnote}>Tap a sketch to see the place that inspired it.</Text>
        </>
      );
    }

    return (
      <PresentReveal
        label={label}
        species={bouquet.flowers.map((flower) => flower.speciesId)}
        noteTeaser={teaserOf(bouquet.note)}
        noteSigner="you"
        noteHeading={bouquet.title}
        noteBody={bouquet.note || "No note with this one."}
        hasNote={Boolean(bouquet.note?.trim())}
        noteOpen={view === "note"}
        onOpenNote={() => setView("note")}
        onFoldNote={() => setView("bouquet")}
        onSeeFlowers={() => setView("flowers")}
      />
    );
  };

  return (
    <View style={styles.root}>
      <GlowBackground />
      <ScrollView
        contentContainerStyle={[styles.content, { paddingTop: insets.top, paddingBottom: insets.bottom + spacing.lg }]}
      >
        <View style={styles.header}>{close}</View>
        {renderBody()}
      </ScrollView>
      <GifMaker
        content={making}
        onDone={gifDone}
        onCancel={() => setMaking(null)}
        onError={(message) => {
          setMaking(null);
          setShareError(message);
        }}
      />
    </View>
  );
};

export default GiftScreen;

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
    alignItems: "center",
    marginTop: spacing.sm,
  },
  gifBody: {
    paddingHorizontal: spacing.screenGutter,
  },
  gifActions: {
    marginTop: spacing.xl,
    gap: spacing.sm,
  },
  error: {
    ...textStyles.bodySmall,
    textAlign: "center",
    color: colors.danger,
  },
  footnote: {
    ...textStyles.caption,
    marginTop: spacing.lg,
    paddingHorizontal: spacing.screenGutter,
    textAlign: "center",
    color: colors.inkSoft,
  },
});
