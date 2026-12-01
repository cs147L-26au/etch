import { useRouter } from "expo-router";
import { useRef, useState } from "react";
import { StyleSheet, Text, type TextInputInstance, View } from "react-native";

import { useAuth } from "@/state/AuthProvider";
import { errorMessage } from "@/state/errors";
import BackLink from "@/ui/BackLink";
import { ChevronRightIcon } from "@/ui/icons";
import PaperScreen from "@/ui/PaperScreen";
import PillButton from "@/ui/PillButton";
import TextField from "@/ui/TextField";
import TextLink from "@/ui/TextLink";
import { colors, maxScale, spacing, textStyles } from "@/theme";

import PasswordRules from "./components/PasswordRules";
import { minPasswordLength, passwordRules, unmetPasswordRules } from "./passwordRules";

export type Mode = "create" | "logIn";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const copy: Record<Mode, { title: string; lede: string; action: string; switchLabel: string }> = {
  create: {
    title: "Make your account",
    lede: "Use your email and a password. Your flowers then work on any phone.",
    action: "Create account",
    switchLabel: "Have an account? Log in",
  },
  logIn: {
    title: "Welcome back",
    lede: "Log in with your email and password.",
    action: "Log in",
    switchLabel: "New here? Create an account",
  },
};

type EmailScreenProps = {
  /** Which form opens first: "Create an account" or "Have an account? Log in" on Welcome. */
  initialMode?: Mode;
};

/** A.2: create an account or log in with email and password. */
const EmailScreen = ({ initialMode = "create" }: EmailScreenProps) => {
  const router = useRouter();
  const { createAccount, logIn } = useAuth();
  const [mode, setMode] = useState<Mode>(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const passwordRef = useRef<TextInputInstance>(null);
  const text = copy[mode];
  const creating = mode === "create";

  const submit = async () => {
    const nextEmailError = emailPattern.test(email.trim()) ? null : "Type an email address, for example sam@example.com.";
    const nextPasswordError =
      unmetPasswordRules(password).length === 0 ? null : `Use at least ${minPasswordLength} characters.`;

    setEmailError(nextEmailError);
    setPasswordError(nextPasswordError);
    setFormError(null);

    if (nextEmailError || nextPasswordError) {
      return;
    }

    setBusy(true);

    try {
      const credentials = { email, password };

      await (mode === "create" ? createAccount(credentials) : logIn(credentials));
    } catch (caught) {
      setFormError(errorMessage(caught, "Something went wrong. Try again."));
      setBusy(false);
    }
  };

  // Clears the red state as soon as the password meets every rule.
  const changePassword = (value: string) => {
    setPassword(value);

    if (passwordError && unmetPasswordRules(value).length === 0) {
      setPasswordError(null);
    }
  };

  // Back goes to Welcome even when this screen opened first (nothing to go back to).
  const goBack = () => (router.canGoBack() ? router.back() : router.replace("/welcome"));

  const switchMode = () => {
    setMode((current) => (current === "create" ? "logIn" : "create"));
    setFormError(null);
    setPasswordError(null);
  };

  return (
    <PaperScreen
      header={<BackLink label="Back" onPress={goBack} />}
      footer={
        <>
          {formError && (
            <Text accessibilityRole="alert" style={styles.formError}>
              {formError}
            </Text>
          )}
          <PillButton
            label={text.action}
            onPress={submit}
            busy={busy}
            icon={<ChevronRightIcon color={colors.cream} />}
            iconPosition="end"
          />
          <TextLink label={text.switchLabel} onPress={switchMode} />
        </>
      }
    >
      <Text maxFontSizeMultiplier={maxScale.display} accessibilityRole="header" style={styles.title}>
        {text.title}
      </Text>
      <Text style={styles.lede}>{text.lede}</Text>
      <View style={styles.fields}>
        <TextField
          label="Email"
          value={email}
          onChangeText={setEmail}
          error={emailError}
          autoFocus
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          keyboardType="email-address"
          textContentType={mode === "create" ? "username" : "emailAddress"}
          returnKeyType="next"
          onSubmitEditing={() => passwordRef.current?.focus()}
        />
        <TextField
          ref={passwordRef}
          label="Password"
          value={password}
          onChangeText={changePassword}
          // Creating an account: the rule list under the field shows what is missing.
          error={creating ? null : passwordError}
          invalid={creating && passwordError !== null}
          hint={creating ? passwordRules.map((rule) => rule.label).join(". ") : undefined}
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete={mode === "create" ? "new-password" : "current-password"}
          textContentType={mode === "create" ? "newPassword" : "password"}
          returnKeyType="go"
          onSubmitEditing={submit}
        />
      </View>
      {creating && <PasswordRules password={password} showUnmet={passwordError !== null} />}
    </PaperScreen>
  );
};

export default EmailScreen;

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
