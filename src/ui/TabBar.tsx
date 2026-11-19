import type { BottomTabBarProps } from "expo-router/js-tabs";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { colors, fonts } from "@/theme";

import { BouquetIcon, DashedRule, PencilIcon, SeedlingIcon } from "./icons";

type TabIcon = (color: string) => ReactNode;

// Keyed by route name in src/app/(tabs). Labels are UI copy.
const tabs: Record<string, { label: string; icon: TabIcon }> = {
  index: { label: "Home", icon: (color) => <SeedlingIcon color={color} /> },
  flowers: { label: "Sketches", icon: (color) => <PencilIcon color={color} /> },
  bouquets: { label: "Bouquets", icon: (color) => <BouquetIcon color={color} /> },
};

/** The paper tab bar from the design: dashed top rule, dashed mark under the active tab. */
const TabBar = ({ state, emitter, navigateToTab }: BottomTabBarProps) => {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.root, { paddingBottom: Math.max(insets.bottom, 12) }]}>
      {state.routes.map((route, index) => {
        const tab = tabs[route.name];
        const focused = state.index === index;
        const color = focused ? colors.ink : colors.inkMuted;

        if (!tab) {
          return null;
        }

        const onPress = () => {
          const event = emitter.emit({
            type: "tabPress",
            target: route.key,
            canPreventDefault: true,
          });

          if (!focused && !event.defaultPrevented) {
            navigateToTab(route.key);
          }
        };

        return (
          <Pressable
            key={route.key}
            onPress={onPress}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            accessibilityLabel={tab.label}
            style={styles.tab}
          >
            {tab.icon(color)}
            <Text maxFontSizeMultiplier={1.3} style={[styles.label, { color }]}>
              {tab.label}
            </Text>
            <View style={styles.marker}>{focused && <DashedRule />}</View>
          </Pressable>
        );
      })}
    </View>
  );
};

export default TabBar;

const styles = StyleSheet.create({
  root: {
    flexDirection: "row",
    paddingTop: 10,
    paddingHorizontal: 12,
    backgroundColor: colors.frostedPaper,
    borderTopWidth: 1.5,
    borderStyle: "dashed",
    borderColor: colors.hairline,
  },
  tab: {
    flex: 1,
    minHeight: 56,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  label: {
    fontFamily: fonts.mono,
    fontSize: 10,
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  marker: {
    height: 6,
  },
});
