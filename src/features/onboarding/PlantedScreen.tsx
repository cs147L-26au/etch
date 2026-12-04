import { useRouter } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import type { FlowerId } from "@/domain/types";
import { useFlower } from "@/state/FlowersProvider";
import BackLink from "@/ui/BackLink";
import { ChevronRightIcon, GrowingBudIcon } from "@/ui/icons";
import FlowerMap from "@/ui/map/FlowerMap";
import MonoLabel from "@/ui/MonoLabel";
import PaperScreen from "@/ui/PaperScreen";
import PillButton from "@/ui/PillButton";
import TextLink from "@/ui/TextLink";
import { colors, maxScale, paperShadow, radii, spacing, textStyles } from "@/theme";

import BloomStory from "./components/BloomStory";
import StepHeader from "./components/StepHeader";
import useFinishTour from "./useFinishTour";

type PlantedScreenProps = {
  flowerId: FlowerId;
};

const noPadding = { top: 0, bottom: 0 };

// What happens to the drawing now, and why it stays hidden for a while.
const points = [
  "Your drawing stays hidden until Sunday at 9 am.",
  "That way you draw what you notice and move on, without going back to judge or fix it.",
  "On Sunday it comes back to you as a flower, in a bouquet with everything you drew this week.",
];

/** O.6: the first flower, as a bud on the map, and what it becomes: back as a flower on Sunday. */
const PlantedScreen = ({ flowerId }: PlantedScreenProps) => {
  const router = useRouter();
  const { flower } = useFlower(flowerId);
  const { finish } = useFinishTour();

  return (
    <PaperScreen
      header={<BackLink label="Back" onPress={() => router.back()} />}
      footer={
        <>
          <PillButton
            label="Next"
            onPress={() => router.push("/onboarding/share")}
            icon={<ChevronRightIcon color={colors.cream} />}
            iconPosition="end"
          />
          <TextLink label="End tour" onPress={() => void finish()} accessibilityHint="Ends the tour and opens Home" />
        </>
      }
    >
      <StepHeader step={4} name="Plant" />
      <Text maxFontSizeMultiplier={maxScale.display} accessibilityRole="header" style={styles.title}>
        Your first flower is planted
      </Text>
      <Text style={styles.lede}>See your artworks on a map, like a garden!</Text>
      <View style={styles.mapCard}>
        {flower?.coordinates ? (
          <FlowerMap
            flowers={[flower]}
            focusFlowerId={flower.id}
            justPlantedFlowerId={flower.id}
            onPressFlower={() => undefined}
            edgePadding={noPadding}
          />
        ) : (
          <View
            style={styles.noPlace}
            accessible
            accessibilityLabel="Your first flower, growing and locked"
          >
            <GrowingBudIcon size={72} />
          </View>
        )}
        {flower?.placeName && (
          <View style={styles.placeChip}>
            <MonoLabel color={colors.ink}>{flower.placeName}</MonoLabel>
          </View>
        )}
      </View>
      <View style={styles.points}>
        {points.map(
          (point, index) => (
            <View key={point} style={styles.point}>
              <View style={styles.number}>
                <MonoLabel size="small" color={colors.cream}>
                  {String(index + 1)}
                </MonoLabel>
              </View>
              <Text style={styles.pointText}>{point}</Text>
            </View>
          ),
        )}
      </View>
      <View style={styles.story}>
        <BloomStory />
      </View>
    </PaperScreen>
  );
};

export default PlantedScreen;

const styles = StyleSheet.create({
  mapCard: {
    height: 200,
    marginTop: spacing.lg,
    borderRadius: radii.sheet,
    overflow: "hidden",
    backgroundColor: colors.mapLand,
    ...paperShadow,
  },
  noPlace: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  placeChip: {
    position: "absolute",
    left: spacing.md,
    top: spacing.md,
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: radii.pill,
    backgroundColor: colors.frostedLabel,
  },
  title: {
    ...textStyles.screenTitle,
    fontSize: 32,
    marginTop: spacing.lg,
    color: colors.ink,
  },
  lede: {
    ...textStyles.body,
    marginTop: spacing.xs,
    color: colors.inkSoft,
  },
  points: {
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
  point: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: spacing.sm,
  },
  number: {
    width: 24,
    height: 24,
    marginTop: 2,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.ink,
  },
  pointText: {
    ...textStyles.body,
    flex: 1,
    color: colors.ink,
  },
  story: {
    marginTop: spacing.sm,
  },
});
