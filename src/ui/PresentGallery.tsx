import { useRef, useState } from "react";
import {
  FlatList,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";

import type { Flower, LocalDate, SpeciesId } from "@/domain/types";
import { colors, minTouchTarget, paperShadow, spacing } from "@/theme";

import { formatWhen } from "./format";
import { ChevronLeftIcon, ChevronRightIcon } from "./icons";
import PhotoPair, { type PairImage } from "./PhotoPair";
import SpeciesArt from "./SpeciesArt";

/** One page of the gallery: a sketch's artwork and the place, with its flower. */
export type GalleryItem = {
  id: string;
  speciesId: SpeciesId;
  artwork: PairImage;
  inspo: PairImage;
  placeName: string | null;
  /** "today at 4:26 pm" */
  caption: string;
};

type PresentGalleryProps =
  | { flowers: Flower[]; today: LocalDate }
  /** Samples, for the tour. */
  | { items: GalleryItem[] };

const itemsFrom = (props: PresentGalleryProps): GalleryItem[] =>
  "items" in props
    ? props.items
    : props.flowers.map((flower) => ({
        id: flower.id,
        speciesId: flower.speciesId,
        artwork: flower.artwork,
        inspo: flower.inspo,
        placeName: flower.placeName,
        caption: formatWhen(flower.plantedAt, props.today),
      }));

/** The bloomed sketches of one present, one per page, with arrows and species dots (3.13). */
const PresentGallery = (props: PresentGalleryProps) => {
  const flowers = itemsFrom(props);
  const { width } = useWindowDimensions();
  const list = useRef<FlatList<GalleryItem>>(null);
  const [index, setIndex] = useState(0);

  const goTo = (next: number) => {
    const clamped = Math.max(0, Math.min(flowers.length - 1, next));

    list.current?.scrollToIndex({ index: clamped, animated: true });
    setIndex(clamped);
  };

  const onScrollEnd = (event: NativeSyntheticEvent<NativeScrollEvent>) =>
    setIndex(Math.round(event.nativeEvent.contentOffset.x / width));

  return (
    <View>
      <FlatList
        ref={list}
        data={flowers}
        keyExtractor={(flower) => flower.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={onScrollEnd}
        getItemLayout={(_, itemIndex) => ({ length: width, offset: width * itemIndex, index: itemIndex })}
        renderItem={({ item }) => (
          <View style={[styles.page, { width }]}>
            <PhotoPair
              artwork={item.artwork}
              inspo={item.inspo}
              placeName={item.placeName}
              caption={item.caption}
            />
          </View>
        )}
      />

      <View style={styles.controls}>
        <Pressable
          onPress={() => goTo(index - 1)}
          disabled={index === 0}
          accessibilityRole="button"
          accessibilityLabel="Previous sketch"
          accessibilityState={{ disabled: index === 0 }}
          style={[styles.arrow, index === 0 && styles.arrowDisabled]}
        >
          <ChevronLeftIcon />
        </Pressable>
        <View
          style={styles.dots}
          accessible
          accessibilityLabel={`Sketch ${index + 1} of ${flowers.length}`}
        >
          {flowers.map((flower, dotIndex) => (
            <SpeciesArt
              key={flower.id}
              speciesId={flower.speciesId}
              size={dotIndex === index ? 30 : 24}
              style={dotIndex === index ? undefined : styles.dotIdle}
            />
          ))}
        </View>
        <Pressable
          onPress={() => goTo(index + 1)}
          disabled={index === flowers.length - 1}
          accessibilityRole="button"
          accessibilityLabel="Next sketch"
          accessibilityState={{ disabled: index === flowers.length - 1 }}
          style={[styles.arrow, index === flowers.length - 1 && styles.arrowDisabled]}
        >
          <ChevronRightIcon />
        </Pressable>
      </View>
    </View>
  );
};

export default PresentGallery;

const styles = StyleSheet.create({
  page: {
    height: 400,
    alignItems: "center",
    justifyContent: "center",
  },
  controls: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.screenGutter,
    // Clear room under the tilted card and its shadow.
    marginTop: spacing.xl + spacing.sm,
  },
  arrow: {
    ...paperShadow,
    shadowOpacity: 0.1,
    width: minTouchTarget + 8,
    height: minTouchTarget + 8,
    borderRadius: (minTouchTarget + 8) / 2,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.card,
  },
  arrowDisabled: {
    opacity: 0.4,
  },
  dots: {
    flex: 1,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
  },
  dotIdle: {
    opacity: 0.4,
  },
});
