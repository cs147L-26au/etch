import type { Ref } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  type TextInputInstance,
  type TextInputProps,
  View,
} from "react-native";

import { colors, fonts, spacing, textStyles } from "@/theme";

import MonoLabel from "./MonoLabel";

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

/** An underlined input with a mono label (A.1b, A.2). */
const TextField = ({ ref, label, error, hint, invalid = false, ...inputProps }: TextFieldProps) => {
  return (
    <View>
      <MonoLabel size="small" style={styles.label}>
        {label}
      </MonoLabel>
      <TextInput
        ref={ref}
        accessibilityLabel={label}
        accessibilityHint={error ?? hint}
        placeholderTextColor={colors.inkMuted}
        selectionColor={colors.ink}
        style={[styles.input, error || invalid ? styles.inputError : null]}
        {...inputProps}
      />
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
  input: {
    height: 52,
    marginTop: spacing.xs,
    paddingHorizontal: 2,
    borderBottomWidth: 1.5,
    borderBottomColor: colors.ink,
    fontFamily: fonts.serif,
    fontSize: 22,
    color: colors.ink,
  },
  inputError: {
    borderBottomColor: colors.danger,
  },
  error: {
    ...textStyles.caption,
    marginTop: spacing.xs,
    color: colors.danger,
  },
});
