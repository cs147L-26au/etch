import { type ReactNode, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { errorMessage } from "@/state/errors";
import { ChevronRightIcon } from "@/ui/icons";
import MonoLabel from "@/ui/MonoLabel";
import PaperScreen from "@/ui/PaperScreen";
import PillButton from "@/ui/PillButton";
import TextField from "@/ui/TextField";
import { colors, maxScale, spacing, textStyles } from "@/theme";

export const maxNameLength = 40;

type NameStepProps = {
  header?: ReactNode;
  /** Guests see what a guest account can do (A.1b). */
  guest: boolean;
  footnote?: string;
  onSubmit: (displayName: string) => Promise<void>;
};

/** "What should we call you?" (A.1b). Also the name step after a new email account. */
const NameStep = ({ header, guest, footnote, onSubmit }: NameStepProps) => {
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const trimmed = name.trim();

  const submit = async () => {
    if (trimmed.length === 0) {
      setError("Type a name. It can be a nickname.");
      return;
    }

    setBusy(true);
    setError(null);

    try {
      await onSubmit(trimmed);
    } catch (caught) {
      setError(errorMessage(caught, "Could not save your name. Try again."));
      setBusy(false);
    }
  };

  return (
    <PaperScreen
      header={header}
      footer={
        <>
          <PillButton
            label="Start"
            onPress={submit}
            busy={busy}
            disabled={trimmed.length === 0}
            icon={<ChevronRightIcon color={colors.cream} />}
            iconPosition="end"
          />
          {footnote ? <Text style={styles.footnote}>{footnote}</Text> : null}
        </>
      }
    >
      <Text maxFontSizeMultiplier={maxScale.display} accessibilityRole="header" style={styles.title}>
        What should we call you?
      </Text>
      <Text style={styles.lede}>This name goes on bouquets you send.</Text>
      <View style={styles.field}>
        <TextField
          label="Your name"
          value={name}
          onChangeText={setName}
          error={error}
          autoFocus
          autoCapitalize="words"
          autoComplete="given-name"
          textContentType="givenName"
          maxLength={maxNameLength}
          returnKeyType="done"
          onSubmitEditing={submit}
        />
      </View>
      {guest && (
        <View style={styles.guestCard}>
          <MonoLabel size="small">As a guest</MonoLabel>
          <Text style={styles.guestText}>
            You can plant flowers and send bouquets by link. Your flowers stay with this guest
            account. If you log out, they are gone.
          </Text>
        </View>
      )}
    </PaperScreen>
  );
};

export default NameStep;

const styles = StyleSheet.create({
  title: {
    ...textStyles.screenTitle,
    marginTop: spacing.md,
    color: colors.ink,
  },
  lede: {
    ...textStyles.body,
    marginTop: 10,
    color: colors.inkSoft,
  },
  field: {
    marginTop: 40,
  },
  guestCard: {
    marginTop: 40,
    paddingVertical: spacing.md,
    paddingHorizontal: 18,
    borderRadius: 14,
    backgroundColor: colors.card,
  },
  guestText: {
    ...textStyles.bodySmall,
    marginTop: spacing.xs,
    color: colors.inkSoft,
  },
  footnote: {
    ...textStyles.caption,
    textAlign: "center",
    color: colors.inkMuted,
  },
});
