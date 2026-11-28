import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import type { Flower } from "@/domain/types";
import { ChevronRightIcon } from "@/ui/icons";
import MonoLabel from "@/ui/MonoLabel";
import StoredPhoto from "@/ui/StoredPhoto";
import { colors, maxScale, textStyles } from "@/theme";

type OpenedPresentRowProps = {
  /** "Nov 29" */
  arrivedLabel: string;
  flowers: Flower[];
  onPress: () => void;
};

/** An opened weekly present: its date and a strip of the artworks that bloomed. */
const OpenedPresentRow = ({ arrivedLabel, flowers, onPress }: OpenedPresentRowProps) => {
  const count = `${flowers.length} ${flowers.length === 1 ? "flower" : "flowers"}`;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Weekly present from ${arrivedLabel}, ${count}`}
      accessibilityHint="Opens the gallery"
      style={({ pressed }) => [styles.root, pressed && styles.pressed]}
    >
      <View style={styles.header}>
        <View style={styles.text}>
          <MonoLabel size="small">{`Bloomed ${arrivedLabel}`}</MonoLabel>
          <Text maxFontSizeMultiplier={maxScale.title} style={styles.title}>{count}</Text>
        </View>
        <ChevronRightIcon color={colors.inkMuted} />
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.strip}
        // The row is the button; the strip only scrolls.
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        {flowers.map((flower) => (
          <Pressable key={flower.id} onPress={onPress}>
            <StoredPhoto
              photo={flower.artwork}
              style={flower.artwork.width > flower.artwork.height ? styles.thumbWide : styles.thumb}
            />
          </Pressable>
        ))}
      </ScrollView>
    </Pressable>
  );
};

export default OpenedPresentRow;

const styles = StyleSheet.create({
  root: {
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderColor: colors.row,
  },
  pressed: {
    opacity: 0.7,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
  },
  text: {
    flex: 1,
  },
  title: {
    ...textStyles.heading,
    fontSize: 22,
    marginTop: 2,
    color: colors.ink,
  },
  strip: {
    gap: 10,
    paddingTop: 12,
  },
  thumb: {
    width: 72,
    height: 96,
    borderRadius: 4,
  },
  thumbWide: {
    width: 112,
    height: 84,
    borderRadius: 4,
  },
});
