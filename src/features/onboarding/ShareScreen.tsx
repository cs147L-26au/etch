import { useRouter } from "expo-router";
import type { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";

import BackLink from "@/ui/BackLink";
import HeaderAction from "@/ui/HeaderAction";
import { BouquetIcon } from "@/ui/icons";
import PaperScreen from "@/ui/PaperScreen";
import PillButton from "@/ui/PillButton";
import SpeciesArt from "@/ui/SpeciesArt";
import { colors, maxScale, spacing, textStyles } from "@/theme";

import StepHeader from "./components/StepHeader";
import useFinishTour from "./useFinishTour";

type IdeaProps = {
  art: ReactNode;
  title: string;
  body: string;
};

const Idea = ({ art, title, body }: IdeaProps) => (
  <View style={styles.idea} accessible accessibilityLabel={`${title}. ${body}`}>
    <View style={styles.ideaArt} importantForAccessibility="no-hide-descendants">
      {art}
    </View>
    <View style={styles.ideaText}>
      <Text maxFontSizeMultiplier={maxScale.title} style={styles.ideaTitle}>{title}</Text>
      <Text style={styles.ideaBody}>{body}</Text>
    </View>
  </View>
);

/** O.7: what happens to flowers next. The last tour step. */
const ShareScreen = () => {
  const router = useRouter();
  const { finish, finishing, error } = useFinishTour();

  return (
    <PaperScreen
      header={
        <>
          <BackLink label="Back" onPress={() => router.back()} />
          <HeaderAction label="Skip tour" onPress={() => void finish()} accessibilityHint="Opens Home" />
        </>
      }
      footer={
        <>
          {error && (
            <Text accessibilityRole="alert" style={styles.error}>
              {error}
            </Text>
          )}
          <PillButton label="Go to Home" onPress={() => void finish()} busy={finishing} />
          <Text style={styles.footnote}>Replay this tour anytime in Settings</Text>
        </>
      }
    >
      <StepHeader step={5} name="Share" />
      <Text maxFontSizeMultiplier={maxScale.display} accessibilityRole="header" style={styles.title}>
        Then, share what grew
      </Text>
      <View style={styles.ideas}>
        <Idea
          art={<SpeciesArt speciesId="cherry-blossom" size={56} tilt={-8} />}
          title="A bouquet each week"
          body="Etch ties your new flowers into a bouquet for you. Opening it makes them bloom."
        />
        <Idea
          art={<BouquetIcon size={34} />}
          title="Your own bouquets"
          body="Send bloomed flowers to a friend or your future self, now or later."
        />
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
  ideas: {
    marginTop: spacing.xl,
    gap: spacing.lg,
  },
  idea: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  ideaArt: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.card,
    alignItems: "center",
    justifyContent: "center",
  },
  ideaText: {
    flex: 1,
  },
  ideaTitle: {
    ...textStyles.heading,
    color: colors.ink,
  },
  ideaBody: {
    ...textStyles.bodySmall,
    marginTop: 4,
    color: colors.inkSoft,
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
