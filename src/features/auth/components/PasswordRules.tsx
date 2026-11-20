import { useEffect, useRef } from "react";
import { AccessibilityInfo, StyleSheet, Text, View } from "react-native";

import { CheckIcon } from "@/ui/icons";
import { colors, spacing, textStyles } from "@/theme";

import { passwordRules } from "../passwordRules";

type PasswordRulesProps = {
  password: string;
  /** After a failed submit: unmet rules turn red and are read out. */
  showUnmet: boolean;
};

/**
 * The password rules under the field on "Make your account" (A.2). Each rule
 * shows a check once the password meets it, and screen readers hear the change.
 */
const PasswordRules = ({ password, showUnmet }: PasswordRulesProps) => {
  const metBefore = useRef<Set<string>>(new Set());

  useEffect(() => {
    const met = new Set(passwordRules.filter((rule) => rule.isMet(password)).map((rule) => rule.id));

    passwordRules.forEach((rule) => {
      if (met.has(rule.id) && !metBefore.current.has(rule.id)) {
        AccessibilityInfo.announceForAccessibility(`${rule.label}: done`);
      }
    });

    metBefore.current = met;
  }, [password]);

  return (
    <View style={styles.root}>
      {passwordRules.map((rule) => {
        const met = rule.isMet(password);
        const failed = showUnmet && !met;
        const color = failed ? colors.danger : met ? colors.ink : colors.inkMuted;

        return (
          <View
            key={rule.id}
            style={styles.rule}
            accessible
            accessibilityRole={failed ? "alert" : "text"}
            accessibilityLabel={`Password rule: ${rule.label}. ${met ? "Done" : "Not yet"}.`}
          >
            {met ? (
              <CheckIcon size={14} color={colors.ink} />
            ) : (
              <View style={[styles.open, { borderColor: color }]} />
            )}
            <Text style={[styles.label, { color }]}>{rule.label}</Text>
          </View>
        );
      })}
    </View>
  );
};

export default PasswordRules;

const styles = StyleSheet.create({
  root: {
    gap: spacing.xxs,
    marginTop: spacing.xs,
  },
  rule: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  // An empty ring in the check's place until the rule is met.
  open: {
    width: 12,
    height: 12,
    marginHorizontal: 1,
    borderRadius: 6,
    borderWidth: 1.5,
  },
  label: {
    ...textStyles.caption,
    flexShrink: 1,
  },
});
