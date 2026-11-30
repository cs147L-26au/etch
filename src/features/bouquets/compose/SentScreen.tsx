import { useRouter } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { deliveryStatus, deliveryTime } from "@/domain/bouquets";
import { useNow } from "@/state/ClockProvider";
import { formatDayDateTime } from "@/ui/format";
import GlowBackground from "@/ui/GlowBackground";
import { CheckIcon } from "@/ui/icons";
import PillButton from "@/ui/PillButton";
import TextLink from "@/ui/TextLink";
import { colors, maxScale, spacing, textStyles } from "@/theme";

import { useCompose } from "./ComposeProvider";
import useCloseCompose from "./useCloseCompose";

/** "Bouquet sent" or "Bouquet scheduled" (3.7), then send it to someone else (3.7b). */
const SentScreen = () => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const now = useNow();
  const close = useCloseCompose();
  const { lastDelivery, title } = useCompose();
  const name = `“${title.trim() || "Untitled bouquet"}”`;
  const scheduled = lastDelivery ? deliveryStatus(lastDelivery, now) === "scheduled" : false;
  const at = lastDelivery ? deliveryTime(lastDelivery) : null;
  const to = lastDelivery?.recipientLabel ?? "them";
  const who = to === "Me" ? "you" : to;

  return (
    <View style={[styles.root, { paddingTop: insets.top + spacing.xl, paddingBottom: insets.bottom + spacing.lg }]}>
      <GlowBackground />
      <View style={styles.body}>
        <View style={styles.check}>
          <CheckIcon size={28} color={colors.cream} />
        </View>
        <Text maxFontSizeMultiplier={maxScale.display} accessibilityRole="header" style={styles.title}>
          {scheduled ? "Bouquet scheduled" : "Bouquet sent"}
        </Text>
        <Text style={styles.message}>
          {scheduled && at
            ? `${name} will reach ${who} on ${formatDayDateTime(at)}.`
            : lastDelivery?.channel === "link"
              ? `The link to ${name} is copied. Paste it in any message to ${who}.`
              : `${name} is on its way to ${who}.`}
        </Text>
      </View>
      <View style={styles.actions}>
        <PillButton label="View in Bouquets" onPress={close} />
        <PillButton label="Send to someone else" variant="outline" onPress={() => router.navigate("/compose/share")} />
        <View style={styles.home}>
          <TextLink label="Back home" onPress={() => router.dismissTo("/")} />
        </View>
      </View>
    </View>
  );
};

export default SentScreen;

const styles = StyleSheet.create({
  root: {
    flex: 1,
    paddingHorizontal: spacing.screenGutter,
    justifyContent: "space-between",
  },
  body: {
    alignItems: "center",
    marginTop: spacing.xl,
  },
  check: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.ink,
  },
  title: {
    ...textStyles.screenTitle,
    marginTop: spacing.lg,
    textAlign: "center",
    color: colors.ink,
  },
  message: {
    ...textStyles.body,
    marginTop: spacing.sm,
    textAlign: "center",
    color: colors.inkSoft,
  },
  actions: {
    gap: 10,
  },
  home: {
    alignItems: "center",
  },
});
