import { useRouter } from "expo-router";
import { useRef, useState } from "react";
import { StyleSheet, Text, type TextInputInstance, View } from "react-native";

import { useAuth } from "@/state/AuthProvider";
import { errorMessage } from "@/state/errors";
import BackLink from "@/ui/BackLink";
import PaperScreen from "@/ui/PaperScreen";
import PillButton from "@/ui/PillButton";
import TextField from "@/ui/TextField";
import { colors, maxScale, spacing, textStyles } from "@/theme";

// The same rule as a new account (features/auth/passwordRules.ts; Supabase's minimum).
const minPasswordLength = 6;

/** Settings, "Change password": the current password, then a new one. No email needed. */
const ChangePasswordScreen = () => {
  const router = useRouter();
  const { changePassword } = useAuth();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [nextError, setNextError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const nextRef = useRef<TextInputInstance>(null);

  const save = async () => {
    if (next.length < minPasswordLength) {
      setNextError(`Use at least ${minPasswordLength} characters.`);

      return;
    }

    setNextError(null);
    setFormError(null);
    setBusy(true);

    try {
      await changePassword({ currentPassword: current, newPassword: next });
      setDone(true);
    } catch (caught) {
      setFormError(errorMessage(caught, "Could not change the password. Try again."));
    } finally {
      setBusy(false);
    }
  };

  return (
    <PaperScreen
      header={<BackLink label="Settings" onPress={() => router.back()} />}
      footer={
        <>
          {formError && (
            <Text accessibilityRole="alert" style={styles.formError}>
              {formError}
            </Text>
          )}
          {done ? (
            <PillButton label="Done" onPress={() => router.back()} />
          ) : (
            <PillButton label="Save new password" onPress={() => void save()} busy={busy} disabled={current.length === 0} />
          )}
        </>
      }
    >
      <Text maxFontSizeMultiplier={maxScale.display} accessibilityRole="header" style={styles.title}>
        {done ? "Password changed" : "Change password"}
      </Text>
      <Text style={styles.lede}>
        {done ? "Use your new password the next time you log in." : "Type your current password, then a new one."}
      </Text>
      {!done && (
        <View style={styles.fields}>
          <TextField
            label="Current password"
            value={current}
            onChangeText={setCurrent}
            secureTextEntry
            autoFocus
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="current-password"
            textContentType="password"
            returnKeyType="next"
            onSubmitEditing={() => nextRef.current?.focus()}
          />
          <TextField
            ref={nextRef}
            label="New password"
            value={next}
            onChangeText={setNext}
            error={nextError}
            hint={`At least ${minPasswordLength} characters`}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="new-password"
            textContentType="newPassword"
            returnKeyType="go"
            onSubmitEditing={() => void save()}
          />
        </View>
      )}
    </PaperScreen>
  );
};

export default ChangePasswordScreen;

const styles = StyleSheet.create({
  title: {
    ...textStyles.screenTitle,
    marginTop: spacing.sm,
    color: colors.ink,
  },
  lede: {
    ...textStyles.body,
    marginTop: 10,
    color: colors.inkSoft,
  },
  fields: {
    marginTop: 40,
    gap: spacing.lg,
  },
  formError: {
    ...textStyles.caption,
    textAlign: "center",
    color: colors.danger,
  },
});
