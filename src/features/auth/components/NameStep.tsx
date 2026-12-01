import { type ReactNode, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { errorMessage } from "@/state/errors";
import { ChevronRightIcon } from "@/ui/icons";
import PaperScreen from "@/ui/PaperScreen";
import PillButton from "@/ui/PillButton";
import TextField from "@/ui/TextField";
import { colors, maxScale, spacing, textStyles } from "@/theme";

export const maxNameLength = 40;

type NameStepProps = {
  header?: ReactNode;
  footnote?: string;
  onSubmit: (displayName: string) => Promise<void>;
};

/** "What should we call you?": the name step after a new email account. */
const NameStep = ({ header, footnote, onSubmit }: NameStepProps) => {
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
  footnote: {
    ...textStyles.caption,
    textAlign: "center",
    color: colors.inkMuted,
  },
});
