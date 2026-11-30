import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { Linking, Pressable, ScrollView, Share, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { bouquetRepository } from "@/data";
import type { DeliveryChannel } from "@/domain/types";
import GlowBackground from "@/ui/GlowBackground";
import MonoLabel from "@/ui/MonoLabel";
import PillButton from "@/ui/PillButton";
import TextField from "@/ui/TextField";
import TextLink from "@/ui/TextLink";
import { colors, maxScale, minTouchTarget, radii, spacing, textStyles } from "@/theme";

import ComposeHeader from "./ComposeHeader";
import { useCompose } from "./ComposeProvider";
import { shareMessage } from "./composeCopy";
import useCloseCompose from "./useCloseCompose";

const me = "Me";

type SendWay = { channel: Exclude<DeliveryChannel, "self">; label: string };

const ways: SendWay[] = [
  { channel: "sms", label: "Text" },
  { channel: "whatsapp", label: "WhatsApp" },
  { channel: "email", label: "Email" },
  { channel: "link", label: "Copy link" },
];

/** Opens the chosen app with the bouquet link, or the share sheet when it can't. */
const openShare = async (channel: SendWay["channel"], message: string, title: string) => {
  const body = encodeURIComponent(message);
  const urls: Partial<Record<SendWay["channel"], string>> = {
    sms: `sms:&body=${body}`,
    whatsapp: `whatsapp://send?text=${body}`,
    email: `mailto:?subject=${encodeURIComponent(title)}&body=${body}`,
  };
  const url = urls[channel];

  try {
    if (url) {
      await Linking.openURL(url);

      return;
    }
  } catch {
    // The app isn't installed (or the simulator has no Messages). Fall back to the share sheet.
  }

  await Share.share({ message });
};

/** People the user sent bouquets to before, newest first, for one-tap picking (3.6). */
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

        setNames([...new Set(labels)].slice(0, 6));
      })
      .catch(() => setNames([]));
  }, []);

  return names;
};

/** Step 4: who it's for and how it gets there (3.6, 3.6b), or again after sending (3.7b). */
const ShareScreen = () => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const close = useCloseCompose();
  const compose = useCompose();
  const recent = useRecentRecipients();
  const [recipient, setRecipient] = useState<string | null>(null);
  const [typed, setTyped] = useState("");
  const [typing, setTyping] = useState(false);
  const [sendingWith, setSendingWith] = useState<string | null>(null);

  const title = compose.title.trim() || "Untitled bouquet";
  const count = compose.flowerIds.length;
  const summary = `${count} ${count === 1 ? "flower" : "flowers"}${compose.note.trim() ? ", a note" : ""}`;
  const again = compose.sentTo.length > 0;
  const who = typing ? typed.trim() : recipient;
  const people = [...new Set([...recent, ...compose.sentTo.filter((name) => name !== me)])];

  const pick = (name: string) => {
    setTyping(false);

    if (name === me) {
      router.push({ pathname: "/compose/later", params: { to: me } });

      return;
    }

    setRecipient(name);
  };

  const sendNow = async (way: SendWay) => {
    if (!who) {
      return;
    }

    setSendingWith(way.channel);

    try {
      const delivery = await compose.send({ recipientLabel: who, channel: way.channel, scheduledFor: null });

      await openShare(way.channel, shareMessage(title, delivery.shareToken), title);
      router.push("/compose/sent");
    } catch {
      // compose.error shows the message.
    } finally {
      setSendingWith(null);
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

  const chip = (name: string, sent: boolean) => {
    const selected = !typing && recipient === name;

    return (
      <Pressable
        key={name}
        onPress={() => pick(name)}
        disabled={sent}
        accessibilityRole="button"
        accessibilityLabel={sent ? `${name}, already sent` : name === me ? "Me, send it to yourself later" : name}
        accessibilityState={{ selected, disabled: sent }}
        style={({ pressed }) => [styles.person, selected && styles.personOn, sent && styles.personSent, pressed && styles.pressed]}
      >
        <View style={[styles.avatar, selected && styles.avatarOn]}>
          <Text style={[styles.initial, selected && styles.initialOn]}>{name.slice(0, 1).toUpperCase()}</Text>
        </View>
        <Text style={styles.personName} numberOfLines={1}>
          {name}
        </Text>
        <MonoLabel size="small">{sent ? "Sent" : name === me ? "Later" : "Send"}</MonoLabel>
      </Pressable>
    );
  };

  return (
    <View style={styles.root}>
      <GlowBackground />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[styles.content, { paddingTop: insets.top, paddingBottom: insets.bottom + spacing.lg }]}
      >
        <ComposeHeader backLabel="Back" onBack={() => router.back()} onCancel={close} step={4} stepName="Send" />
        <Text maxFontSizeMultiplier={maxScale.display} accessibilityRole="header" style={styles.title}>
          {again ? "Send it again" : title}
        </Text>
        <Text style={styles.summary}>{again ? "Same flowers and note" : summary}</Text>
        {again && (
          <Text style={styles.lede}>
            {`You already sent it to ${compose.sentTo.join(", ")}. Pick who’s next.`}
          </Text>
        )}

        <MonoLabel style={styles.section}>Who’s it for?</MonoLabel>
        <View style={styles.people}>
          {chip(me, compose.sentTo.includes(me))}
          {people.map((name) => chip(name, compose.sentTo.includes(name)))}
          <Pressable
            onPress={() => {
              setTyping(true);
              setRecipient(null);
            }}
            accessibilityRole="button"
            accessibilityLabel="Someone new"
            accessibilityState={{ selected: typing }}
            style={({ pressed }) => [styles.person, typing && styles.personOn, pressed && styles.pressed]}
          >
            <View style={[styles.avatar, typing && styles.avatarOn]}>
              <Text style={[styles.initial, typing && styles.initialOn]}>+</Text>
            </View>
            <Text style={styles.personName}>Someone new</Text>
            <MonoLabel size="small">Type a name</MonoLabel>
          </Pressable>
        </View>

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

        {who ? (
          <View style={styles.how}>
            <MonoLabel style={styles.section}>{`Send to ${who}`}</MonoLabel>
            <View style={styles.ways}>
              {ways.map((way) => (
                <PillButton
                  key={way.channel}
                  label={way.label}
                  variant="outline"
                  busy={sendingWith === way.channel}
                  disabled={sendingWith !== null}
                  onPress={() => void sendNow(way)}
                  style={styles.way}
                />
              ))}
            </View>
            <PillButton
              label="Send later"
              onPress={() => router.push({ pathname: "/compose/later", params: { to: who } })}
              style={styles.later}
            />
          </View>
        ) : null}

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
      </ScrollView>
    </View>
  );
};

export default ShareScreen;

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
  summary: {
    ...textStyles.caption,
    marginTop: spacing.xxs,
    color: colors.inkMuted,
  },
  lede: {
    ...textStyles.body,
    marginTop: spacing.sm,
    color: colors.inkSoft,
  },
  section: {
    marginTop: spacing.lg,
    marginBottom: spacing.sm,
  },
  people: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  person: {
    width: 104,
    minHeight: minTouchTarget,
    alignItems: "center",
    gap: 4,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.xs,
    borderRadius: 14,
    borderWidth: 1.2,
    borderColor: colors.hairlineFaint,
    backgroundColor: colors.frostedCard,
  },
  personOn: {
    borderColor: colors.ink,
    borderWidth: 2,
  },
  personSent: {
    opacity: 0.55,
  },
  pressed: {
    opacity: 0.7,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: radii.pill,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.2,
    borderColor: colors.ink,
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
  newName: {
    marginTop: spacing.md,
  },
  how: {
    marginTop: spacing.xs,
  },
  ways: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  way: {
    flexGrow: 1,
    flexBasis: 140,
  },
  later: {
    marginTop: spacing.sm,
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
