import { useRouter } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import type { FlowerId } from "@/domain/types";
import { useFlower } from "@/state/FlowersProvider";
import { ChevronRightIcon, GrowingBudIcon, LockIcon } from "@/ui/icons";
import FlowerMap from "@/ui/map/FlowerMap";
import MonoLabel from "@/ui/MonoLabel";
import PaperScreen from "@/ui/PaperScreen";
import PillButton from "@/ui/PillButton";
import { colors, maxScale, paperShadow, radii, spacing, textStyles } from "@/theme";

import StepHeader from "./components/StepHeader";

type PlantedScreenProps = {
  flowerId: FlowerId;
};

const noPadding = { top: 0, bottom: 0 };

/** O.6: the first flower, as a bud on the map. */
const PlantedScreen = ({ flowerId }: PlantedScreenProps) => {
  const router = useRouter();
  const { flower } = useFlower(flowerId);

  return (
    <PaperScreen
      footer={
        <PillButton
          label="Next"
          onPress={() => router.push("/onboarding/share")}
          icon={<ChevronRightIcon color={colors.cream} />}
          iconPosition="end"
        />
      }
    >
      <StepHeader step={4} name="Plant" />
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
      <Text maxFontSizeMultiplier={maxScale.display} accessibilityRole="header" style={styles.title}>
        Your first flower is planted
      </Text>
      <View style={styles.budRow}>
        <LockIcon color={colors.inkMuted} />
        <Text maxFontSizeMultiplier={maxScale.title} style={styles.heading}>It starts as a bud</Text>
      </View>
      <Text style={styles.body}>
        It stays locked until it arrives in your weekly present. Open the present and it blooms,
        ready to gift.
      </Text>
    </PaperScreen>
  );
};

export default PlantedScreen;

const styles = StyleSheet.create({
  mapCard: {
    height: 280,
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
  budRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    marginTop: spacing.md,
  },
  heading: {
    ...textStyles.heading,
    color: colors.ink,
  },
  body: {
    ...textStyles.body,
    marginTop: spacing.xs,
    color: colors.inkSoft,
  },
});
