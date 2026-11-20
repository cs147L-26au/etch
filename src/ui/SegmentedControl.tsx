import { Pressable, StyleSheet, Text, View } from "react-native";

import { colors, maxScale, radii, textStyles } from "@/theme";

type Option<T extends string> = {
  value: T;
  label: string;
};

type SegmentedControlProps<T extends string> = {
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
  accessibilityLabel: string;
};

/** The Map / List switch (2.8, 2.9). */
const SegmentedControl = <T extends string>({
  options,
  value,
  onChange,
  accessibilityLabel,
}: SegmentedControlProps<T>) => (
  <View accessibilityRole="tablist" accessibilityLabel={accessibilityLabel} style={styles.root}>
    {options.map((option) => {
      const selected = option.value === value;

      return (
        <Pressable
          key={option.value}
          onPress={() => onChange(option.value)}
          accessibilityRole="tab"
          accessibilityState={{ selected }}
          accessibilityLabel={option.label}
          hitSlop={4}
          style={[styles.segment, selected && styles.selected]}
        >
          <Text
            maxFontSizeMultiplier={maxScale.control}
            numberOfLines={1}
            style={[styles.label, selected && styles.selectedLabel]}
          >
            {option.label}
          </Text>
        </Pressable>
      );
    })}
  </View>
);

export default SegmentedControl;

const styles = StyleSheet.create({
  root: {
    flexDirection: "row",
    padding: 3,
    borderRadius: radii.pill,
    backgroundColor: colors.card,
    borderWidth: 1.2,
    borderColor: colors.ink,
  },
  segment: {
    minHeight: 38,
    justifyContent: "center",
    paddingHorizontal: 16,
    borderRadius: radii.pill,
  },
  selected: {
    backgroundColor: colors.ink,
  },
  label: {
    ...textStyles.control,
    color: colors.ink,
  },
  selectedLabel: {
    color: colors.cream,
  },
});
