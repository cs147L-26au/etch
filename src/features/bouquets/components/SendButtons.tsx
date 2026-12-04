import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import type { SendBouquetInput } from "@/data/repositories";
import type { Delivery, Flower } from "@/domain/types";
import PillButton from "@/ui/PillButton";
import { colors, spacing, textStyles } from "@/theme";

import ScheduleSheet from "../compose/ScheduleSheet";
import GifMaker, { type GifContent } from "../gif/GifMaker";
import { keepGif } from "../gif/savedGifs";
import shareGif from "../gif/shareGif";

export type SentKind = "shared" | "self";

type SendButtonsProps = {
  /** What the GIF shows. */
  content: GifContent;
  /** The bouquet's flowers, in its order: the GIF shows each one's photos after the bouquet. */
  flowers: Flower[];
  /** Saves the delivery (the composer's send, or the repository's). */
  send: (input: SendBouquetInput) => Promise<Delivery>;
  onSent: (kind: SentKind) => void;
  /** "Share again" on a bouquet that already went out. */
  shareLabel?: string;
};

/**
 * The two ways a bouquet goes out:
 * - Share: makes the bouquet GIF (the bouquet, then each flower's artwork and
 *   inspo photo), then opens the share sheet. They see it play in the chat, no app needed.
 * - Send to yourself: no GIF. Pick a day; it shows up on Home as a gift to
 *   yourself and opens with the app's bouquet and note.
 */
const SendButtons = ({ content, flowers, send, onSent, shareLabel = "Share" }: SendButtonsProps) => {
  const [making, setMaking] = useState<GifContent | null>(null);
  const [picking, setPicking] = useState(false);
  const [busy, setBusy] = useState<SentKind | null>(null);
  const [error, setError] = useState<string | null>(null);

  const share = () => {
    setError(null);
    setBusy("shared");
    setMaking({ ...content, flowers });
  };

  // The GIF comes out first, so a GIF that fails never counts as a send.
  const gifDone = async (uri: string) => {
    setMaking(null);

    try {
      const delivery = await send({ recipientLabel: content.recipient ?? "Someone", channel: "link", scheduledFor: null });

      keepGif(uri, delivery.id);
    } catch {
      setError("Could not send the bouquet. Try again.");
      setBusy(null);

      return;
    }

    try {
      await shareGif(uri, content.title);
      onSent("shared");
    } catch {
      setError("The share sheet didn’t open. Try again.");
    } finally {
      setBusy(null);
    }
  };

  const scheduleForSelf = async (at: Date) => {
    setBusy("self");
    setError(null);

    try {
      await send({ recipientLabel: "Me", channel: "self", scheduledFor: at });
      setPicking(false);
      onSent("self");
    } catch {
      setError("Could not schedule it. Try again.");
    } finally {
      setBusy(null);
    }
  };

  return (
    <View style={styles.root}>
      <View style={styles.pair}>
        <PillButton
          label={shareLabel}
          onPress={share}
          disabled={busy !== null}
          busy={busy === "shared"}
          accessibilityHint="Makes the bouquet GIF, with each sketch’s drawing and inspo pic, then opens the share sheet"
          style={styles.half}
        />
        <PillButton
          label="Send to yourself"
          variant="outline"
          onPress={() => {
            setError(null);
            setPicking(true);
          }}
          disabled={busy !== null}
          accessibilityHint="Pick a day. It shows up on Home as a gift to yourself."
          style={styles.half}
        />
      </View>
      {error && (
        <Text accessibilityRole="alert" style={styles.error}>
          {error}
        </Text>
      )}

      <GifMaker
        content={making}
        onDone={(uri) => void gifDone(uri)}
        onError={(message) => {
          setMaking(null);
          setBusy(null);
          setError(message);
        }}
        onCancel={() => {
          setMaking(null);
          setBusy(null);
        }}
      />

      <ScheduleSheet
        visible={picking}
        initial={null}
        title="When should it reach you?"
        confirmLabel="Schedule for you"
        busy={busy === "self"}
        error={error}
        onCancel={() => setPicking(false)}
        onConfirm={(at) => void scheduleForSelf(at)}
      />
    </View>
  );
};

export default SendButtons;

const styles = StyleSheet.create({
  root: {
    gap: spacing.xs,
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
  error: {
    ...textStyles.caption,
    color: colors.danger,
  },
});
