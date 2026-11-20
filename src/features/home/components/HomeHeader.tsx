import { Pressable, StyleSheet, Text, View } from "react-native";

import Avatar from "@/ui/Avatar";
import { DashedSquiggle } from "@/ui/icons";
import MonoLabel from "@/ui/MonoLabel";
import { colors, maxScale, minTouchTarget, textStyles } from "@/theme";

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
      <Text maxFontSizeMultiplier={maxScale.display} style={styles.wordmark}>etch</Text>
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
  // At large text sizes the date and avatar wrap under the wordmark instead of touching it.
  root: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    alignItems: "flex-start",
    columnGap: 12,
    rowGap: 8,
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
