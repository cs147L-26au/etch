import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

import { colors, maxScale, spacing, textStyles } from "@/theme";

import PillButton from "./PillButton";

type StatusMessageProps =
  | { kind: "loading"; message?: string }
  | { kind: "error"; message: string; onRetry?: () => void }
  | { kind: "empty"; title: string; message: string };

/** One look for loading, error and empty states. */
const StatusMessage = (props: StatusMessageProps) => (
  <View style={styles.root} accessibilityLiveRegion="polite">
    {props.kind === "loading" && (
      <>
        <ActivityIndicator color={colors.ink} />
        {props.message && <Text style={styles.message}>{props.message}</Text>}
      </>
    )}
    {props.kind === "error" && (
      <>
        <Text accessibilityRole="alert" style={styles.message}>
          {props.message}
        </Text>
        {props.onRetry && (
          <PillButton label="Try again" onPress={props.onRetry} variant="outline" size="compact" />
        )}
      </>
    )}
    {props.kind === "empty" && (
      <>
        <Text maxFontSizeMultiplier={maxScale.title} accessibilityRole="header" style={styles.title}>
          {props.title}
        </Text>
        <Text style={styles.message}>{props.message}</Text>
      </>
    )}
  </View>
);

export default StatusMessage;

const styles = StyleSheet.create({
  root: {
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    padding: spacing.lg,
  },
  title: {
    ...textStyles.heading,
    color: colors.ink,
    textAlign: "center",
  },
  message: {
    ...textStyles.body,
    color: colors.inkOnKraft,
    textAlign: "center",
  },
});
