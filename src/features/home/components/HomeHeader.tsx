import { Pressable, StyleSheet, Text, View } from "react-native";

import Avatar from "@/ui/Avatar";
import { DashedSquiggle } from "@/ui/icons";
import MonoLabel from "@/ui/MonoLabel";
import { colors, minTouchTarget, textStyles } from "@/theme";

type HomeHeaderProps = {
  dateLabel: string;
  onOpenAbout: () => void;
  onOpenSettings: () => void;
};

const HomeHeader = ({ dateLabel, onOpenAbout, onOpenSettings }: HomeHeaderProps) => (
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
      >
        <Avatar size={minTouchTarget} />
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
});
