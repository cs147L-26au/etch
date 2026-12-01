import { useRouter } from "expo-router";
import { StyleSheet, View } from "react-native";

import { getPrompt } from "@/domain/catalog";
import type { SeedId } from "@/domain/types";
import { useTodaySeedPacket } from "@/state/SeedPacketProvider";
import BackLink from "@/ui/BackLink";
import { ChevronRightIcon } from "@/ui/icons";
import OpenSeedPacket from "@/ui/OpenSeedPacket";
import PaperScreen from "@/ui/PaperScreen";
import PillButton from "@/ui/PillButton";
import StatusMessage from "@/ui/StatusMessage";
import { colors, spacing } from "@/theme";


type DrawScreenProps = {
  seedId: SeedId;
};

/**
 * "Draw it on paper": the seed the user picked on Home, as an opened seed packet with
 * its flower, the prompt, how to grow it and ideas. "I've drawn it" opens the camera
 * to snap both photos.
 */
const DrawScreen = ({ seedId }: DrawScreenProps) => {
  const router = useRouter();
  const { seeds, loading, error, reload } = useTodaySeedPacket();
  const seed = seeds.find((item) => item.id === seedId);
  const prompt = seed ? getPrompt(seed.promptId) : undefined;

  const renderSeed = () => {
    if (seed && prompt) {
      return <OpenSeedPacket prompt={prompt} />;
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
      <View style={styles.seed}>{renderSeed()}</View>
    </PaperScreen>
  );
};

export default DrawScreen;

const styles = StyleSheet.create({
  content: {
    paddingTop: spacing.sm,
  },
  seed: {
    marginTop: spacing.sm,
  },
});
