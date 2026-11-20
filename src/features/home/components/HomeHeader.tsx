import { Pressable, StyleSheet, Text, View } from "react-native";

import { DashedSquiggle } from "@/ui/icons";
import MonoLabel from "@/ui/MonoLabel";
import { colors, minTouchTarget, textStyles } from "@/theme";

type HomeHeaderProps = {
  dateLabel: string;
  /** The first letter of the user's name. */
  initial: string;
  onOpenAbout: () => void;
  onOpenSettings: () => void;
};

const HomeHeader = ({ dateLabel, initial, onOpenAbout, onOpenSettings }: HomeHeaderProps) => (
  <View style={styles.root}>
    <Pressable
      onPress={onOpenAbout}
      accessibilityRole="button"
      accessibilityLabel="etch"
      accessibilityHint="Opens why etch"
      hitSlop={8}
    >
      <Text style={styles.wordmark}>etch</Text>
      <DashedSquiggle />
    </Pressable>
    <View style={styles.trailing}>
      <MonoLabel>{dateLabel}</MonoLabel>
      <Pressable
        onPress={onOpenSettings}
        accessibilityRole="button"
        accessibilityLabel="Settings"
        style={styles.settings}
      >
        <Text style={styles.initial}>{initial}</Text>
      </Pressable>
    </View>
  </View>
);

export default HomeHeader;

const styles = StyleSheet.create({
  root: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  wordmark: {
    ...textStyles.wordmark,
    color: colors.ink,
  },
  trailing: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  settings: {
    width: minTouchTarget,
    height: minTouchTarget,
    borderRadius: minTouchTarget / 2,
    borderWidth: 1.5,
    borderColor: colors.ink,
    alignItems: "center",
    justifyContent: "center",
  },
  initial: {
    ...textStyles.body,
    fontSize: 19,
    color: colors.ink,
  },
});
