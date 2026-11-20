import type { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";

import BottomSheet from "@/ui/BottomSheet";
import { BouquetIcon, LockIcon, PinIcon } from "@/ui/icons";
import MonoLabel from "@/ui/MonoLabel";
import PillButton from "@/ui/PillButton";
import { colors, maxScale, spacing, textStyles } from "@/theme";

export type PermissionKind = "camera" | "location";

type PermissionCopy = {
  title: string;
  body: string;
  allowLabel: string;
  privacy: { icon: ReactNode; text: string }[];
};

const copy: Record<PermissionKind, PermissionCopy> = {
  camera: {
    title: "Turn on camera?",
    body: "Etch uses your camera to snap your drawing and what inspired it.",
    allowLabel: "Allow camera",
    privacy: [
      { icon: <LockIcon size={16} />, text: "Photos are private to you" },
      { icon: <BouquetIcon size={16} />, text: "You choose which to share in a bouquet" },
    ],
  },
  location: {
    title: "Turn on location?",
    body: "Etch uses your location to pin each inspo pic on your map.",
    allowLabel: "Allow location",
    privacy: [
      { icon: <PinIcon size={16} />, text: "Only saved with your inspo pics" },
      { icon: <LockIcon size={16} />, text: "Your map is private to you" },
    ],
  },
};

type PermissionSheetProps = {
  /** Which permission to explain. Null hides the sheet. */
  kind: PermissionKind | null;
  /** Shows the system prompt. */
  onAllow: () => void;
  /** Skips the system prompt. Etch treats the permission as off. */
  onNotNow: () => void;
};

/**
 * Says why Etch wants the camera or the location before the system prompt
 * appears (O.4, O.5). One sheet stays open while it moves from camera to
 * location, so two modals never overlap.
 */
const PermissionSheet = ({ kind, onAllow, onNotNow }: PermissionSheetProps) => {
  // Keeps the last content while the sheet slides away.
  const text = copy[kind ?? "camera"];

  return (
    <BottomSheet visible={kind !== null} onDismiss={onNotNow} accessibilityLabel={text.title}>
      <Text maxFontSizeMultiplier={maxScale.title} accessibilityRole="header" style={styles.title}>
        {text.title}
      </Text>
      <Text style={styles.body}>{text.body}</Text>

      <View style={styles.rule} />

      <MonoLabel size="small">Your privacy</MonoLabel>
      <View style={styles.privacy}>
        {text.privacy.map(({ icon, text: line }) => (
          <View key={line} style={styles.privacyRow}>
            <View style={styles.icon}>{icon}</View>
            <Text style={styles.privacyText}>{line}</Text>
          </View>
        ))}
      </View>

      <View style={styles.actions}>
        <PillButton label="Not now" variant="outline" onPress={onNotNow} style={styles.action} />
        <PillButton label={text.allowLabel} onPress={onAllow} style={styles.allow} />
      </View>
      <MonoLabel size="small" style={styles.footnote}>
        Change anytime in Settings
      </MonoLabel>
    </BottomSheet>
  );
};

export default PermissionSheet;

const styles = StyleSheet.create({
  title: {
    ...textStyles.title,
    fontSize: 28,
    lineHeight: 32,
    color: colors.ink,
  },
  body: {
    ...textStyles.body,
    marginTop: spacing.sm,
    color: colors.inkSoft,
  },
  rule: {
    marginVertical: spacing.md,
    borderTopWidth: 1,
    borderStyle: "dashed",
    borderColor: colors.dashedOnCard,
  },
  privacy: {
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  privacyRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  icon: {
    width: 20,
    alignItems: "center",
  },
  privacyText: {
    ...textStyles.bodySmall,
    flexShrink: 1,
    color: colors.ink,
  },
  actions: {
    flexDirection: "row",
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
  action: {
    flex: 1,
  },
  allow: {
    flex: 1.3,
  },
  footnote: {
    marginTop: spacing.sm,
    textAlign: "center",
  },
});
