import { StyleSheet, Text, View } from "react-native";

import { PinIcon } from "@/ui/icons";
import PillButton from "@/ui/PillButton";
import { colors, paperShadow, radii, spacing, textStyles } from "@/theme";

type LocationOffCardProps = {
  /** False after a "Don't Allow" on iOS: the button then opens the Settings app. */
  canAskAgain: boolean;
  onTurnOn: () => void;
  onDismiss: () => void;
};

/** On the map when location is off: a way back after a "Don't Allow". */
const LocationOffCard = ({ canAskAgain, onTurnOn, onDismiss }: LocationOffCardProps) => (
  <View style={styles.root}>
    <View style={styles.titleRow}>
      <PinIcon color={colors.ink} />
      <Text accessibilityRole="header" style={styles.title}>
        Location is off
      </Text>
    </View>
    <Text style={styles.body}>
      {canAskAgain
        ? "Turn it on to see where you are and to pin new flowers where you draw them."
        : "Turn it on in Settings to see where you are and to pin new flowers where you draw them."}
    </Text>
    <View style={styles.actions}>
      <PillButton label="Not now" variant="outline" size="compact" onPress={onDismiss} style={styles.action} />
      <PillButton
        label={canAskAgain ? "Turn on" : "Open Settings"}
        size="compact"
        onPress={onTurnOn}
        accessibilityHint={canAskAgain ? "Asks for your location" : "Opens the Settings app"}
        style={styles.action}
      />
    </View>
  </View>
);

export default LocationOffCard;

const styles = StyleSheet.create({
  root: {
    padding: spacing.md,
    borderRadius: radii.sheet,
    backgroundColor: colors.card,
    ...paperShadow,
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
    marginTop: spacing.xxs,
    color: colors.inkSoft,
  },
  actions: {
    flexDirection: "row",
    gap: 10,
    marginTop: spacing.sm,
  },
  action: {
    flex: 1,
  },
});
