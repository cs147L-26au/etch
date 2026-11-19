import type { ReactNode } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { spacing } from "@/theme";

import GlowBackground from "./GlowBackground";

type PaperScreenProps = {
  /** The row at the top: a back link, a skip link, or both. */
  header?: ReactNode;
  children: ReactNode;
  /** Buttons pinned to the bottom. They move up with the keyboard. */
  footer?: ReactNode;
  contentStyle?: StyleProp<ViewStyle>;
};

/** The paper background with glows, used by the account and tour screens (A, O). */
const PaperScreen = ({ header, children, footer, contentStyle }: PaperScreenProps) => {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.root}>
      <GlowBackground />
      <KeyboardAvoidingView
        style={styles.root}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={[styles.header, { paddingTop: insets.top + spacing.xs }]}>{header}</View>
        <ScrollView
          style={styles.root}
          contentContainerStyle={[styles.content, contentStyle]}
          keyboardShouldPersistTaps="handled"
        >
          {children}
        </ScrollView>
        {footer && (
          <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.md }]}>{footer}</View>
        )}
      </KeyboardAvoidingView>
    </View>
  );
};

export default PaperScreen;

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  header: {
    minHeight: 52,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.screenGutter,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: spacing.screenGutter,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
  },
  footer: {
    gap: 10,
    paddingHorizontal: spacing.screenGutter,
    paddingTop: spacing.sm,
  },
});
