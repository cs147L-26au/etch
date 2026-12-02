import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import BottomSheet from "@/ui/BottomSheet";
import PillButton from "@/ui/PillButton";
import TextField from "@/ui/TextField";
import { colors, maxScale, spacing, textStyles } from "@/theme";

type RecipientSheetProps = {
  visible: boolean;
  /** The name it has now. */
  initial: string;
  busy: boolean;
  error: string | null;
  onCancel: () => void;
  onSave: (name: string) => void;
};

/**
 * Renames who a sent bouquet went to. Etch never learns who the user picked in
 * Messages, so the user fixes the name here if they texted someone else.
 */
const RecipientSheet = ({ visible, initial, busy, error, onCancel, onSave }: RecipientSheetProps) => {
  const [name, setName] = useState(initial);

  // Start from the current name each time the sheet opens.
  useEffect(() => {
    if (visible) {
      setName(initial);
    }
  }, [visible, initial]);

  const trimmed = name.trim();

  return (
    <BottomSheet visible={visible} onDismiss={onCancel} accessibilityLabel="Who it went to">
      <Text maxFontSizeMultiplier={maxScale.title} accessibilityRole="header" style={styles.title}>
        Who did you send it to?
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
          error={error}
        />
      </View>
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

export default RecipientSheet;

const styles = StyleSheet.create({
  title: {
    ...textStyles.title,
    color: colors.ink,
  },
  field: {
    marginTop: spacing.md,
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
