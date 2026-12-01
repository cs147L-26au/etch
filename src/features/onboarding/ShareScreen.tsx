import { useRouter } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import BackLink from "@/ui/BackLink";
import PaperScreen from "@/ui/PaperScreen";
import PillButton from "@/ui/PillButton";
import { colors, maxScale, spacing, textStyles } from "@/theme";

import SharePreview from "./components/SharePreview";
import StepHeader from "./components/StepHeader";
import useFinishTour from "./useFinishTour";

/** O.7: making your own bouquets from your sketches, and sharing them. The last tour step. */
const ShareScreen = () => {
  const router = useRouter();
  const { finish, finishing, error } = useFinishTour();

  return (
    <PaperScreen
      header={<BackLink label="Back" onPress={() => router.back()} />}
      footer={
        <>
          {error && (
            <Text accessibilityRole="alert" style={styles.error}>
              {error}
            </Text>
          )}
          <PillButton label="End tour" onPress={() => void finish()} busy={finishing} accessibilityHint="Opens Home" />
          <Text style={styles.footnote}>Replay this tour anytime in Settings</Text>
        </>
      }
    >
      <StepHeader step={5} name="Share" />
      <Text maxFontSizeMultiplier={maxScale.display} accessibilityRole="header" style={styles.title}>
        Then, share what grew
      </Text>
      <Text style={styles.lede}>
        Turn your bloomed sketches into a bouquet of your own, then send it to a friend, or to
        your future self, now or later.
      </Text>
      <View style={styles.preview}>
        <SharePreview />
      </View>
    </PaperScreen>
  );
};

export default ShareScreen;

const styles = StyleSheet.create({
  title: {
    ...textStyles.screenTitle,
    fontSize: 32,
    marginTop: spacing.lg,
    color: colors.ink,
  },
  lede: {
    ...textStyles.body,
    marginTop: spacing.sm,
    color: colors.inkSoft,
  },
  preview: {
    marginTop: spacing.lg,
  },
  error: {
    ...textStyles.caption,
    textAlign: "center",
    color: colors.danger,
  },
  footnote: {
    ...textStyles.caption,
    textAlign: "center",
    color: colors.inkMuted,
  },
});
