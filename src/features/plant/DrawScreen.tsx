import { useRouter } from "expo-router";
import type { ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";

import { getPrompt } from "@/domain/catalog";
import type { SeedId } from "@/domain/types";
import { useTodaySeedPacket } from "@/state/SeedPacketProvider";
import BackLink from "@/ui/BackLink";
import { ChevronRightIcon, PencilIcon, TimerIcon } from "@/ui/icons";
import PaperScreen from "@/ui/PaperScreen";
import PillButton from "@/ui/PillButton";
import SeedPromptCard from "@/ui/SeedPromptCard";
import StatusMessage from "@/ui/StatusMessage";
import { colors, maxScale, spacing, textStyles } from "@/theme";

type DrawScreenProps = {
  seedId: SeedId;
};

const tips: { icon: ReactNode; text: string }[] = [
  { icon: <TimerIcon color={colors.inkMuted} />, text: "There's no timer" },
  { icon: <PencilIcon color={colors.inkMuted} />, text: "Messy is fine" },
];

/**
 * "Draw it on paper": the seed the user picked on Home stays on screen while
 * they draw. "I've drawn it" opens the camera to snap both photos.
 */
const DrawScreen = ({ seedId }: DrawScreenProps) => {
  const router = useRouter();
  const { seeds, loading, error, reload } = useTodaySeedPacket();
  const seed = seeds.find((item) => item.id === seedId);
  const prompt = seed ? getPrompt(seed.promptId) : undefined;

  const renderSeed = () => {
    if (seed && prompt) {
      return <SeedPromptCard seed={seed} prompt={prompt} tilt={-0.6} />;
    }

    if (loading) {
      return <StatusMessage kind="loading" message="Getting your seed" />;
    }

    if (error) {
      return <StatusMessage kind="error" message={error} onRetry={reload} />;
    }

    return (
      <StatusMessage
        kind="empty"
        title="Seed not found"
        message="Go back to Home and pick one of today's seeds."
      />
    );
  };

  return (
    <PaperScreen
      header={<BackLink label="Back" onPress={() => router.back()} />}
      footer={
        <PillButton
          label="I've drawn it"
          onPress={() => router.push({ pathname: "/plant", params: { seedId } })}
          icon={<ChevronRightIcon color={colors.cream} />}
          iconPosition="end"
          disabled={!seed}
          accessibilityHint="Opens the camera"
        />
      }
      contentStyle={styles.content}
    >
      <Text maxFontSizeMultiplier={maxScale.display} accessibilityRole="header" style={styles.title}>
        Draw it on paper
      </Text>
      <Text style={styles.lede}>Look around and sketch what you find.</Text>

      <View style={styles.tips}>
        {tips.map(({ icon, text }) => (
          <View key={text} style={styles.tip}>
            {icon}
            <Text style={styles.tipText}>{text}</Text>
          </View>
        ))}
      </View>

      <View style={styles.seed}>{renderSeed()}</View>
    </PaperScreen>
  );
};

export default DrawScreen;

const styles = StyleSheet.create({
  content: {
    paddingTop: spacing.xl,
  },
  title: {
    ...textStyles.screenTitle,
    fontSize: 32,
    color: colors.ink,
  },
  lede: {
    ...textStyles.body,
    marginTop: spacing.sm,
    color: colors.inkSoft,
  },
  tips: {
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
  tip: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  tipText: {
    ...textStyles.body,
    flexShrink: 1,
    color: colors.inkMuted,
  },
  seed: {
    marginTop: spacing.xl,
  },
});
