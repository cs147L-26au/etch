import { StyleSheet, Text, View } from "react-native";

import { PinIcon } from "@/ui/icons";
import PillButton from "@/ui/PillButton";
import { colors, spacing, textStyles } from "@/theme";

type LocationOffCardProps = {
  /** False after a "Don't Allow" on iOS: the button then opens the Settings app. */
  canAskAgain: boolean;
  onTurnOn: () => void;
  onShowList: () => void;
};

/**
 * Card content for the map when location is off. The map needs location, but
 * planting does not: flowers without a place still show in the list.
 */
const LocationOffCard = ({ canAskAgain, onTurnOn, onShowList }: LocationOffCardProps) => (
  <>
    <View accessible={false} importantForAccessibility="no-hide-descendants" style={styles.icon}>
      <PinIcon size={32} color={colors.ink} />
    </View>
    <Text accessibilityRole="header" style={styles.title}>
      The map needs your location
    </Text>
    <Text style={styles.body}>
      {canAskAgain
        ? "Turn it on to pin each sketch where you draw it."
        : "Turn it on in Settings to pin each sketch where you draw it."}
    </Text>
    <Text style={styles.body}>You can still plant sketches without it. They show in your list.</Text>
    <View style={styles.actions}>
      <PillButton
        label={canAskAgain ? "Turn on location" : "Open Settings"}
        onPress={onTurnOn}
        accessibilityHint={canAskAgain ? "Asks for your location" : "Opens the Settings app"}
      />
      <PillButton label="See list" variant="outline" onPress={onShowList} />
    </View>
  </>
);

export default LocationOffCard;

const styles = StyleSheet.create({
  icon: {
    marginBottom: spacing.sm,
  },
  title: {
    ...textStyles.heading,
    color: colors.ink,
    textAlign: "center",
  },
  body: {
    ...textStyles.bodySmall,
    color: colors.inkSoft,
    textAlign: "center",
    marginTop: spacing.xs,
  },
  actions: {
    alignSelf: "stretch",
    gap: 10,
    marginTop: spacing.lg,
  },
});
