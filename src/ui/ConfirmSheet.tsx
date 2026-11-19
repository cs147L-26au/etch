import { StyleSheet, Text, View } from "react-native";

import { colors, spacing, textStyles } from "@/theme";

import BottomSheet from "./BottomSheet";
import PillButton from "./PillButton";

type ConfirmSheetProps = {
  visible: boolean;
  title: string;
  message: string;
  cancelLabel: string;
  confirmLabel: string;
  onCancel: () => void;
  onConfirm: () => void;
  busy?: boolean;
  error?: string | null;
};

/** A destructive confirm: the safe choice is the solid button (design 2.11). */
const ConfirmSheet = ({
  visible,
  title,
  message,
  cancelLabel,
  confirmLabel,
  onCancel,
  onConfirm,
  busy = false,
  error = null,
}: ConfirmSheetProps) => (
  <BottomSheet visible={visible} onDismiss={onCancel} accessibilityLabel={title}>
    <Text accessibilityRole="header" style={styles.title}>
      {title}
    </Text>
    <Text style={styles.message}>{message}</Text>
    {error && (
      <Text accessibilityRole="alert" style={styles.error}>
        {error}
      </Text>
    )}
    <View style={styles.actions}>
      <PillButton label={cancelLabel} onPress={onCancel} style={styles.action} />
      <PillButton
        label={confirmLabel}
        onPress={onConfirm}
        variant="danger"
        busy={busy}
        style={styles.action}
      />
    </View>
  </BottomSheet>
);

export default ConfirmSheet;

const styles = StyleSheet.create({
  title: {
    fontFamily: textStyles.title.fontFamily,
    fontSize: 26,
    lineHeight: 30,
    color: colors.ink,
  },
  message: {
    ...textStyles.body,
    marginTop: 10,
    color: colors.inkOnKraft,
  },
  error: {
    ...textStyles.caption,
    marginTop: spacing.sm,
    color: colors.danger,
  },
  actions: {
    flexDirection: "row",
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
  action: {
    flex: 1,
  },
});
