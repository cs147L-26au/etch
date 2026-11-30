import * as Clipboard from "expo-clipboard";
import { useRouter } from "expo-router";
import { type ReactNode, useEffect, useMemo, useState } from "react";
import { Linking, Pressable, ScrollView, Share, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { bouquetRepository } from "@/data";
import type { DeliveryChannel, Flower } from "@/domain/types";
import { useNow } from "@/state/ClockProvider";
import { useFlowers } from "@/state/FlowersProvider";
import GlowBackground from "@/ui/GlowBackground";
import { ChatIcon, LinkIcon, MailIcon, MessageIcon, MoreIcon, PlusIcon, TimerIcon } from "@/ui/icons";
import MonoLabel from "@/ui/MonoLabel";
import PillButton from "@/ui/PillButton";
import TextField from "@/ui/TextField";
import TextLink from "@/ui/TextLink";
import { colors, maxScale, minTouchTarget, radii, spacing, textStyles } from "@/theme";

import WrappedBouquet from "../components/WrappedBouquet";
import ComposeHeader from "./ComposeHeader";
import { useCompose } from "./ComposeProvider";
import { shareLink, shareMessage } from "./composeCopy";
import ScheduleChip from "./ScheduleChip";
import ScheduleSheet from "./ScheduleSheet";
import { scheduleLabel } from "./scheduleTimes";
import useCloseCompose from "./useCloseCompose";

const me = "Me";

type Way = { id: "sms" | "link" | "whatsapp" | "email" | "more"; label: string; icon: ReactNode };

const ways: Way[] = [
  { id: "sms", label: "Messages", icon: <MessageIcon size={28} /> },
  { id: "link", label: "Copy link", icon: <LinkIcon size={28} /> },
  { id: "whatsapp", label: "WhatsApp", icon: <ChatIcon size={28} /> },
  { id: "email", label: "Email", icon: <MailIcon size={28} /> },
  { id: "more", label: "More", icon: <MoreIcon size={28} /> },
];

const channelOf = (way: Way["id"]): Exclude<DeliveryChannel, "self"> => (way === "more" ? "link" : way);

/** Opens the app with the bouquet link: Messages, WhatsApp, Mail, or the share sheet. */
const openWay = async (way: Way["id"], message: string, link: string, title: string) => {
  if (way === "link") {
    await Clipboard.setStringAsync(link);

    return;
  }

  const body = encodeURIComponent(message);
  const urls: Partial<Record<Way["id"], string>> = {
    sms: `sms:&body=${body}`,
    whatsapp: `whatsapp://send?text=${body}`,
    email: `mailto:?subject=${encodeURIComponent(title)}&body=${body}`,
  };
  const url = urls[way];

  try {
    if (url) {
      await Linking.openURL(url);

      return;
    }
  } catch {
    // The app isn't there (the simulator has no Messages or WhatsApp). Use the share sheet.
  }

  await Share.share({ message });
};

/** People the user sent bouquets to before, newest first (3.6). */
const useRecentRecipients = () => {
  const [names, setNames] = useState<string[]>([]);

  useEffect(() => {
    bouquetRepository
      .listCreated()
      .then((bouquets) => {
        const labels = bouquets
          .flatMap((bouquet) => bouquet.deliveries)
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
          .map((delivery) => delivery.recipientLabel)
          .filter((label): label is string => Boolean(label) && label !== me);

        setNames([...new Set(labels)].slice(0, 8));
      })
      .catch(() => setNames([]));
  }, []);

  return names;
};

type PersonProps = {
  name: string;
  caption: string;
  selected: boolean;
  disabled?: boolean;
  icon?: ReactNode;
  onPress: () => void;
};

/** A round avatar in the "Send to" row. */
const Person = ({ name, caption, selected, disabled, icon, onPress }: PersonProps) => (
  <Pressable
    onPress={onPress}
    disabled={disabled}
    accessibilityRole="button"
    accessibilityLabel={`${name}, ${caption}`}
    accessibilityState={{ selected, disabled }}
    style={({ pressed }) => [styles.person, disabled && styles.dimmed, pressed && styles.pressed]}
  >
    <View style={[styles.avatar, selected && styles.avatarOn]}>
      {icon ?? <Text style={[styles.initial, selected && styles.initialOn]}>{name.slice(0, 1).toUpperCase()}</Text>}
    </View>
    <Text style={styles.personName} numberOfLines={1}>
      {name}
    </Text>
    <MonoLabel size="small">{caption}</MonoLabel>
  </Pressable>
);

/**
 * Step 4: send the bouquet (3.6, 3.6b, 3.7b). One sheet, as share sheets work:
 * a preview of the link, who it's for, then the app that sends it, or a time
 * to send it later (the dashed chip, as Messages shows a scheduled send).
 */
const ShareScreen = () => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const now = useNow();
  const close = useCloseCompose();
  const compose = useCompose();
  const { flowers } = useFlowers();
  const recent = useRecentRecipients();
  const [recipient, setRecipient] = useState<string | null>(null);
  const [typing, setTyping] = useState(false);
  const [typed, setTyped] = useState("");
  const [scheduledFor, setScheduledFor] = useState<Date | null>(null);
  const [picking, setPicking] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);

  const title = compose.title.trim() || "Untitled bouquet";
  const count = compose.flowerIds.length;
  const summary = `${count} ${count === 1 ? "flower" : "flowers"}${compose.note.trim() ? ", a note" : ""}`;
  const again = compose.sentTo.length > 0;
  const who = typing ? typed.trim() || null : recipient;
  const people = [...new Set([...recent, ...compose.sentTo.filter((name) => name !== me)])];
  const species = useMemo(
    () =>
      compose.flowerIds
        .map((id) => flowers.find((flower) => flower.id === id))
        .filter((flower): flower is Flower => Boolean(flower))
        .map((flower) => flower.speciesId),
    [compose.flowerIds, flowers],
  );

  const choose = (name: string) => {
    setTyping(false);
    setRecipient(name);

    // A bouquet to yourself is a note to your future self: it always goes later.
    if (name === me && !scheduledFor) {
      setPicking(true);
    }
  };

  const sendNow = async (way: Way) => {
    setBusy(way.id);

    try {
      const delivery = await compose.send({
        recipientLabel: who ?? "Someone",
        channel: channelOf(way.id),
        scheduledFor: null,
      });

      await openWay(way.id, shareMessage(title, delivery.shareToken), shareLink(delivery.shareToken), title);
      router.push("/compose/sent");
    } catch {
      // compose.error shows the message.
    } finally {
      setBusy(null);
    }
  };

  const schedule = async () => {
    if (!who || !scheduledFor) {
      return;
    }

    setBusy("schedule");

    try {
      await compose.send({ recipientLabel: who, channel: who === me ? "self" : "link", scheduledFor });
      router.push("/compose/sent");
    } catch {
      // compose.error shows the message.
    } finally {
      setBusy(null);
    }
  };

  const saveDraft = async () => {
    try {
      await compose.save();
      close();
    } catch {
      // compose.error shows the message.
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
            <Text style={styles.again}>{`Sent to ${compose.sentTo.join(", ")}. Send it to someone else?`}</Text>
          )}

          {/* The link, as it looks in a message. */}
          <Pressable
            onPress={() => router.navigate("/compose/preview")}
            accessibilityRole="button"
            accessibilityLabel={`${title}, ${summary}. Opens the preview`}
            style={({ pressed }) => [styles.card, pressed && styles.pressed]}
          >
            <View style={styles.cardArt} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
              <WrappedBouquet species={species} width={132} still cropTails />
            </View>
            <View style={styles.cardText}>
              <Text maxFontSizeMultiplier={maxScale.title} style={styles.cardTitle} numberOfLines={2}>
                {title}
              </Text>
              <Text style={styles.cardMeta}>{`${summary}, etch.app`}</Text>
            </View>
          </Pressable>
        </View>

        <MonoLabel style={[styles.section, styles.gutter]}>Send to</MonoLabel>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.people}>
          <Person
            name={me}
            caption={compose.sentTo.includes(me) ? "Sent" : "Later"}
            selected={!typing && recipient === me}
            disabled={compose.sentTo.includes(me)}
            onPress={() => choose(me)}
          />
          {people.map((name) => (
            <Person
              key={name}
              name={name}
              caption={compose.sentTo.includes(name) ? "Sent" : "Recent"}
              selected={!typing && recipient === name}
              disabled={compose.sentTo.includes(name)}
              onPress={() => choose(name)}
            />
          ))}
          <Person
            name="New"
            caption="Add"
            selected={typing}
            icon={<PlusIcon size={20} color={typing ? colors.cream : colors.ink} />}
            onPress={() => {
              setTyping(true);
              setRecipient(null);
            }}
          />
        </ScrollView>

        <View style={styles.gutter}>
          {typing && (
            <View style={styles.newName}>
              <TextField
                label="Their name"
                value={typed}
                onChangeText={(text) => setTyped(text.slice(0, 60))}
                placeholder="Maya Chen"
                autoCapitalize="words"
                autoFocus
              />
            </View>
          )}

          <View style={styles.later}>
            {scheduledFor ? (
              <ScheduleChip
                at={scheduledFor}
                onChange={() => setPicking(true)}
                onClear={who === me ? undefined : () => setScheduledFor(null)}
              />
            ) : (
              <Pressable
                onPress={() => setPicking(true)}
                accessibilityRole="button"
                accessibilityLabel="Send later"
                style={({ pressed }) => [styles.laterButton, pressed && styles.pressed]}
              >
                <TimerIcon size={18} />
                <MonoLabel color={colors.ink}>Send later</MonoLabel>
              </Pressable>
            )}
          </View>

          {scheduledFor ? (
            <View style={styles.scheduleAction}>
              <PillButton
                label={who ? `Schedule for ${who === me ? "you" : who}` : "Pick who it’s for"}
                onPress={() => void schedule()}
                disabled={!who}
                busy={busy === "schedule"}
              />
              <Text style={styles.hint}>{`It arrives ${scheduleLabel(scheduledFor, now).replace(/^\w/, (c) => c.toLowerCase())}.`}</Text>
            </View>
          ) : (
            <MonoLabel style={styles.section}>Share bouquet link</MonoLabel>
          )}
        </View>

        {!scheduledFor && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.ways}>
            {ways.map((way) => (
              <Pressable
                key={way.id}
                onPress={() => void sendNow(way)}
                disabled={busy !== null}
                accessibilityRole="button"
                accessibilityLabel={`${way.label}${who ? `, to ${who}` : ""}`}
                style={({ pressed }) => [styles.way, pressed && styles.pressed, busy !== null && busy !== way.id && styles.dimmed]}
              >
                <View style={styles.wayTile}>{way.icon}</View>
                <Text style={styles.wayLabel} numberOfLines={1}>
                  {busy === way.id ? "Sending" : way.label}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        )}

        <View style={styles.gutter}>
          {compose.error && (
            <Text accessibilityRole="alert" style={styles.error}>
              {compose.error}
            </Text>
          )}
          <View style={styles.links}>
            <TextLink label="Edit note" onPress={() => router.navigate("/compose/note")} />
            <TextLink label="Preview" onPress={() => router.navigate("/compose/preview")} />
            <TextLink label="Save draft" onPress={() => void saveDraft()} />
          </View>
          <Text style={styles.footnote}>They get a link to the bouquet. No app or account needed.</Text>
        </View>
      </ScrollView>

      <ScheduleSheet
        visible={picking}
        initial={scheduledFor}
        title={who && who !== me ? `When should ${who} get it?` : who === me ? "When should it reach you?" : "When should it arrive?"}
        confirmLabel="Set time"
        onCancel={() => {
          setPicking(false);

          // Sending to yourself needs a time; without one, nothing is picked.
          if (who === me && !scheduledFor) {
            setRecipient(null);
          }
        }}
        onConfirm={(at) => {
          setScheduledFor(at);
          setPicking(false);
        }}
      />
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
  card: {
    marginTop: spacing.lg,
    borderRadius: 18,
    overflow: "hidden",
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.hairlineFaint,
  },
  cardArt: {
    height: 170,
    alignItems: "center",
    justifyContent: "flex-end",
    overflow: "hidden",
    backgroundColor: colors.mapWater,
  },
  cardText: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: 2,
  },
  cardTitle: {
    ...textStyles.heading,
    color: colors.ink,
  },
  cardMeta: {
    ...textStyles.caption,
    color: colors.inkMuted,
  },
  section: {
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  people: {
    paddingHorizontal: spacing.screenGutter,
    gap: spacing.md,
  },
  person: {
    width: 76,
    alignItems: "center",
    gap: 4,
    minHeight: minTouchTarget,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: radii.pill,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: colors.ink,
    backgroundColor: colors.card,
  },
  avatarOn: {
    backgroundColor: colors.ink,
  },
  initial: {
    ...textStyles.title,
    color: colors.ink,
  },
  initialOn: {
    color: colors.cream,
  },
  personName: {
    ...textStyles.bodySmall,
    color: colors.ink,
  },
  dimmed: {
    opacity: 0.5,
  },
  pressed: {
    opacity: 0.7,
  },
  newName: {
    marginTop: spacing.md,
  },
  later: {
    marginTop: spacing.lg,
  },
  laterButton: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 8,
    minHeight: minTouchTarget,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    borderWidth: 1.2,
    borderColor: colors.hairline,
  },
  scheduleAction: {
    marginTop: spacing.md,
    gap: spacing.xs,
  },
  ways: {
    paddingHorizontal: spacing.screenGutter,
    gap: spacing.md,
  },
  way: {
    width: 88,
    alignItems: "center",
    gap: 6,
  },
  wayTile: {
    width: 64,
    height: 64,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.hairlineFaint,
  },
  wayLabel: {
    ...textStyles.caption,
    color: colors.ink,
  },
  hint: {
    ...textStyles.caption,
    color: colors.inkMuted,
  },
  error: {
    ...textStyles.caption,
    marginTop: spacing.md,
    color: colors.danger,
  },
  links: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    columnGap: spacing.lg,
    rowGap: spacing.xs,
    marginTop: spacing.xl,
  },
  footnote: {
    ...textStyles.caption,
    textAlign: "center",
    marginTop: spacing.sm,
    color: colors.inkMuted,
  },
});
