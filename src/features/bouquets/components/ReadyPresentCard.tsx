import { StyleSheet, Text, View } from "react-native";

import MonoLabel from "@/ui/MonoLabel";
import PillButton from "@/ui/PillButton";
import { colors, maxScale, paperShadow, textStyles } from "@/theme";

type ReadyPresentCardProps = {
  /** "Nov 29" */
  arrivedLabel: string;
  count: number;
  onOpen: () => void;
};

/** A weekly present that has arrived and waits to be opened (H.1, bottom card). */
const ReadyPresentCard = ({ arrivedLabel, count, onOpen }: ReadyPresentCardProps) => (
  <View style={styles.root}>
    <View style={styles.text}>
      <MonoLabel size="small">{`Weekly bouquet, ${arrivedLabel}`}</MonoLabel>
      <Text maxFontSizeMultiplier={maxScale.title} style={styles.title}>
        Your present is ready
      </Text>
      <Text style={styles.message}>{`${count} ${count === 1 ? "sketch" : "sketches"} inside`}</Text>
    </View>
    <PillButton
      label="Open"
      size="compact"
      onPress={onOpen}
      accessibilityHint="Unlocks the sketches in this present"
    />
  </View>
);

export default ReadyPresentCard;

const styles = StyleSheet.create({
  root: {
    ...paperShadow,
    shadowOpacity: 0.1,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    padding: 18,
    backgroundColor: colors.card,
  },
  text: {
    flex: 1,
  },
  title: {
    ...textStyles.heading,
    marginTop: 5,
    color: colors.ink,
  },
  message: {
    ...textStyles.caption,
    marginTop: 2,
    color: colors.inkMuted,
  },
});
