import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import BottomSheet from "@/ui/BottomSheet";
import PillButton from "@/ui/PillButton";
import TextField from "@/ui/TextField";
import { colors, spacing, textStyles } from "@/theme";

type RenameSheetProps = {
  visible: boolean;
  /** The name now ("Maya Chen"). */
  initial: string;
  busy?: boolean;
  error?: string | null;
  onCancel: () => void;
  onSave: (name: string) => void;
};

/** Changes who a bouquet is for, from its page ("To" row). */
const RenameSheet = ({ visible, initial, busy = false, error = null, onCancel, onSave }: RenameSheetProps) => {
  const [name, setName] = useState(initial);

  // Start from the current name each time the sheet opens.
  useEffect(() => {
    if (visible) {
      setName(initial);
    }
  }, [visible, initial]);

  const trimmed = name.trim();

  return (
    <BottomSheet visible={visible} onDismiss={onCancel} accessibilityLabel="Who it’s for">
      <Text accessibilityRole="header" style={styles.title}>
        Who it’s for
      </Text>
      <View style={styles.field}>
        <TextField
          label="Their name"
          value={name}
          onChangeText={(text) => setName(text.slice(0, 60))}
          placeholder="Maya Chen"
          autoCapitalize="words"
          autoFocus
          returnKeyType="done"
          onSubmitEditing={() => trimmed && onSave(trimmed)}
        />
      </View>
      <Text style={styles.message}>Only changes the name here and on the GIF if you share it again.</Text>
      {error && (
        <Text accessibilityRole="alert" style={styles.error}>
          {error}
        </Text>
      )}
      <View style={styles.actions}>
        <PillButton label="Cancel" variant="outline" onPress={onCancel} style={styles.action} />
        <PillButton
          label="Save"
          onPress={() => onSave(trimmed)}
          disabled={!trimmed || trimmed === initial}
          busy={busy}
          style={styles.action}
        />
      </View>
    </BottomSheet>
  );
};

export default RenameSheet;

const styles = StyleSheet.create({
  title: {
    fontFamily: textStyles.title.fontFamily,
    fontSize: 28,
    lineHeight: 32,
    color: colors.ink,
  },
  field: {
    marginTop: spacing.md,
  },
  message: {
    ...textStyles.caption,
    marginTop: spacing.sm,
    color: colors.inkMuted,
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
