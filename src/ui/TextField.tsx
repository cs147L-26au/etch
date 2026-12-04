import { type Ref, useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  type TextInputInstance,
  type TextInputProps,
  View,
} from "react-native";

import { colors, fonts, minTouchTarget, spacing, textStyles } from "@/theme";

import { EyeIcon, EyeOffIcon } from "./icons";
import MonoLabel from "./MonoLabel";
import useDoneReturnKey from "./useDoneReturnKey";

type TextFieldProps = Omit<TextInputProps, "style" | "ref"> & {
  ref?: Ref<TextInputInstance>;
  label: string;
  /** Shown under the line and read by screen readers. */
  error?: string | null;
  /** Read by screen readers when there is no error, for example the field's rules. */
  hint?: string;
  /** Turns the line red when the error is shown somewhere else (for example a rule list). */
  invalid?: boolean;
};

/**
 * An underlined input with a mono label (A.1b, A.2). A password field
 * (`secureTextEntry`) gets an eye button to show or hide what is typed.
 */
const TextField = ({ ref, label, error, hint, invalid = false, secureTextEntry, ...inputProps }: TextFieldProps) => {
  const [shown, setShown] = useState(false);
  const returnKeyType = useDoneReturnKey();
  const isPassword = secureTextEntry === true;

  return (
    <View>
      <MonoLabel size="small" style={styles.label}>
        {label}
      </MonoLabel>
      <View style={[styles.line, error || invalid ? styles.lineError : null]}>
        <TextInput
          ref={ref}
          accessibilityLabel={label}
          accessibilityHint={error ?? hint}
          placeholderTextColor={colors.inkMuted}
          selectionColor={colors.ink}
          // Every keyboard in the app gets the same Done key (the blue check on iOS).
          returnKeyType={returnKeyType}
          style={styles.input}
          secureTextEntry={isPassword && !shown}
          {...inputProps}
        />
        {isPassword && (
          <Pressable
            onPress={() => setShown((current) => !current)}
            accessibilityRole="button"
            accessibilityLabel={shown ? "Hide password" : "Show password"}
            hitSlop={8}
            style={styles.eye}
          >
            {shown ? <EyeOffIcon color={colors.inkMuted} /> : <EyeIcon color={colors.inkMuted} />}
          </Pressable>
        )}
      </View>
      {error ? (
        <Text accessibilityRole="alert" style={styles.error}>
          {error}
        </Text>
      ) : null}
    </View>
  );
};

export default TextField;

const styles = StyleSheet.create({
  label: {
    color: colors.inkMuted,
  },
  // The underline holds the input and, for a password, the eye button.
  line: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: spacing.xs,
    borderBottomWidth: 1.5,
    borderBottomColor: colors.ink,
  },
  lineError: {
    borderBottomColor: colors.danger,
  },
  input: {
    flex: 1,
    height: 52,
    paddingHorizontal: 2,
    fontFamily: fonts.serif,
    fontSize: 22,
    color: colors.ink,
  },
  eye: {
    width: minTouchTarget,
    height: minTouchTarget,
    alignItems: "center",
    justifyContent: "center",
  },
  error: {
    ...textStyles.caption,
    marginTop: spacing.xs,
    color: colors.danger,
  },
});
