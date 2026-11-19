import { StyleSheet, Text, View } from "react-native";

import { PinIcon } from "@/ui/icons";
import PillButton from "@/ui/PillButton";
import { colors, radii, spacing, textStyles } from "@/theme";

type LocationExplainerProps = {
  onAllow: () => void;
  onNotNow: () => void;
};

/** O.5: says why Etch wants the location, before the system prompt appears. */
const LocationExplainer = ({ onAllow, onNotNow }: LocationExplainerProps) => (
  <View style={styles.root}>
    <View style={styles.titleRow}>
      <PinIcon color={colors.ink} />
      <Text accessibilityRole="header" style={styles.title}>
        Pin it where you drew it?
      </Text>
    </View>
    <Text style={styles.body}>
      Etch saves your location with your inspo pic so your flower lands on your map. Only while
      you're using the app.
    </Text>
    <View style={styles.actions}>
      <PillButton label="Not now" variant="outline" onPress={onNotNow} style={styles.action} />
      <PillButton label="Allow location" onPress={onAllow} style={styles.action} />
    </View>
  </View>
);

export default LocationExplainer;

const styles = StyleSheet.create({
  root: {
    padding: 18,
    borderRadius: radii.sheet,
    backgroundColor: colors.cream,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
  },
  title: {
    ...textStyles.heading,
    color: colors.ink,
  },
  body: {
    ...textStyles.bodySmall,
    marginTop: spacing.xs,
    color: colors.inkSoft,
  },
  actions: {
    flexDirection: "row",
    gap: 10,
    marginTop: spacing.md,
  },
  action: {
    flex: 1,
  },
});
