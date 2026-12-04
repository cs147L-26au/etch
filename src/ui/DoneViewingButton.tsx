import { StyleSheet, View } from "react-native";

import { spacing } from "@/theme";

import PillButton from "./PillButton";

type DoneViewingButtonProps = {
  onPress: () => void;
  /** "outline" when the screen already has a solid main button. Default "solid". */
  variant?: "solid" | "outline";
};

/**
 * "Done viewing bouquet": the way out of a bouquet's sketches (see BouquetFlowers).
 * Sits at the bottom of the screen.
 */
const DoneViewingButton = ({ onPress, variant = "solid" }: DoneViewingButtonProps) => (
  <View style={styles.root}>
    <PillButton
      label="Done viewing bouquet"
      variant={variant}
      onPress={onPress}
      accessibilityHint="Closes this bouquet"
    />
  </View>
);

export default DoneViewingButton;

const styles = StyleSheet.create({
  root: {
    marginTop: "auto",
    paddingTop: spacing.lg,
    paddingHorizontal: spacing.screenGutter,
  },
});
