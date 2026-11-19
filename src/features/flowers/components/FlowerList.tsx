import { SectionList, StyleSheet, View } from "react-native";

import type { Flower, FlowerId } from "@/domain/types";
import MonoLabel from "@/ui/MonoLabel";
import { spacing } from "@/theme";

import type { FlowerSection } from "../useFlowerSections";

import FlowerListRow from "./FlowerListRow";

type FlowerListProps = {
  sections: FlowerSection[];
  categories: Map<FlowerId, string | null>;
  onPressFlower: (flower: Flower) => void;
  contentInset: { top: number; bottom: number };
};

/** The Sketches list, grouped by day (2.9). */
const FlowerList = ({ sections, categories, onPressFlower, contentInset }: FlowerListProps) => (
  <SectionList
    sections={sections}
    keyExtractor={(flower) => flower.id}
    stickySectionHeadersEnabled={false}
    contentContainerStyle={[
      styles.content,
      { paddingTop: contentInset.top, paddingBottom: contentInset.bottom },
    ]}
    renderSectionHeader={({ section }) => (
      <View style={styles.header}>
        <MonoLabel accessibilityRole="header">{section.title}</MonoLabel>
      </View>
    )}
    renderItem={({ item }) => (
      <FlowerListRow
        flower={item}
        categoryName={categories.get(item.id) ?? null}
        onPress={() => onPressFlower(item)}
      />
    )}
  />
);

export default FlowerList;

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: spacing.screenGutter,
  },
  header: {
    paddingTop: spacing.lg,
    paddingBottom: spacing.xxs,
  },
});
