import { Pressable, StyleSheet, View } from "react-native";

import BackLink from "@/ui/BackLink";
import MonoLabel from "@/ui/MonoLabel";
import { colors, minTouchTarget, spacing } from "@/theme";

type ComposeHeaderProps = {
  backLabel: string;
  onBack: () => void;
  onCancel: () => void;
  /** 1 to 4. Leave out on screens without a step (Send later). */
  step?: number;
  /** "Flowers", "Note", "Preview", "Send" */
  stepName?: string;
};

const steps = 4;

/** Back and Cancel, then "1 of 4" over a progress bar (3.2 to 3.6). Screen readers hear the step name. */
const ComposeHeader = ({ backLabel, onBack, onCancel, step, stepName }: ComposeHeaderProps) => (
  <View>
    <View style={styles.bar}>
      <BackLink label={backLabel} onPress={onBack} />
      <Pressable
        onPress={onCancel}
        accessibilityRole="button"
        accessibilityLabel="Cancel"
        hitSlop={8}
        style={styles.cancel}
      >
        <MonoLabel color={colors.ink}>Cancel</MonoLabel>
      </Pressable>
    </View>
    {step !== undefined && (
      <View style={styles.progress} accessible accessibilityLabel={`Step ${step} of ${steps}: ${stepName}`}>
        <MonoLabel size="small">{`${step} of ${steps}`}</MonoLabel>
        <View style={styles.segments}>
          {Array.from({ length: steps }, (_, index) => (
            <View key={index} style={[styles.segment, index < step && styles.segmentDone]} />
          ))}
        </View>
      </View>
    )}
  </View>
);

export default ComposeHeader;

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: minTouchTarget,
  },
  cancel: {
    minHeight: minTouchTarget,
    justifyContent: "center",
  },
  progress: {
    marginTop: spacing.xs,
  },
  segments: {
    flexDirection: "row",
    gap: 6,
    marginTop: 10,
  },
  segment: {
    flex: 1,
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.hairlineFaint,
  },
  segmentDone: {
    backgroundColor: colors.ink,
  },
});
