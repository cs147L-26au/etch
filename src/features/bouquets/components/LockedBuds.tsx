import { StyleSheet, View } from "react-native";

import { GrowingBudIcon } from "@/ui/icons";
import { colors } from "@/theme";

type LockedBudsProps = {
  count: number;
  size?: number;
};

/** One locked bud per sketch in a present that has not opened yet. */
const LockedBuds = ({ count, size = 46 }: LockedBudsProps) => (
  <View
    accessible
    accessibilityLabel={`${count} locked ${count === 1 ? "sketch" : "sketches"}`}
    style={styles.root}
  >
    {Array.from({ length: count }, (_, index) => (
      <View
        key={index}
        style={[styles.bud, { width: size, height: size, borderRadius: size / 2 }]}
      >
        <GrowingBudIcon size={size * 0.62} />
      </View>
    ))}
  </View>
);

export default LockedBuds;

const styles = StyleSheet.create({
  root: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  bud: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.hairline,
  },
});
