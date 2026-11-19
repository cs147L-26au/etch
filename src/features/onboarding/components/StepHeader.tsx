import { StyleSheet, View } from "react-native";

import MonoLabel from "@/ui/MonoLabel";
import { colors, spacing } from "@/theme";

export const tourStepCount = 5;

type StepHeaderProps = {
  /** 1 to 5. */
  step: number;
  name: string;
};

/** "Step 1 of 5" with the step name and a progress line (O.2 to O.7). */
const StepHeader = ({ step, name }: StepHeaderProps) => (
  <View
    accessible
    accessibilityRole="progressbar"
    accessibilityLabel={`Step ${step} of ${tourStepCount}: ${name}`}
    accessibilityValue={{ min: 0, max: tourStepCount, now: step }}
  >
    <View style={styles.labels}>
      <MonoLabel size="small">{`Step ${step} of ${tourStepCount}`}</MonoLabel>
      <MonoLabel size="small" color={colors.ink}>
        {name}
      </MonoLabel>
    </View>
    <View style={styles.bars}>
      {Array.from({ length: tourStepCount }, (_, index) => (
        <View key={index} style={[styles.bar, index < step && styles.barDone]} />
      ))}
    </View>
  </View>
);

export default StepHeader;

const styles = StyleSheet.create({
  labels: {
    flexDirection: "row",
    gap: spacing.sm,
  },
  bars: {
    flexDirection: "row",
    gap: 6,
    marginTop: 10,
  },
  bar: {
    flex: 1,
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.hairlineFaint,
  },
  barDone: {
    backgroundColor: colors.ink,
  },
});
