import { StyleSheet, View } from "react-native";

import { isGrowing } from "@/domain/flowerLifecycle";
import type { Flower } from "@/domain/types";
import { speciesArtAnchor, type ArtAnchor } from "@/ui/art";
import { GrowingBudIcon } from "@/ui/icons";
import SpeciesArt from "@/ui/SpeciesArt";
import { colors, minTouchTarget } from "@/theme";

type FlowerArtProps = {
  flower: Flower;
  /** Height of the art in points. */
  size: number;
  /** Where the flower's spot is inside the parent: the art is drawn around this point. */
  anchorX: number;
  anchorY: number;
};

// The bud's stem ends at (10, 28) in its 24 x 29 viewBox (see GrowingBudIcon).
const budAnchor: ArtAnchor = { x: 10 / 24, y: 28 / 29, aspectRatio: 24 / 29, hasStem: true };
const groundShadowWidth = 10;
const groundShadowHeight = 4;
/** Room below a stem for the lower half of its ground shadow. */
export const groundPad = groundShadowHeight / 2;

export const anchorFor = (flower: Flower): ArtAnchor =>
  isGrowing(flower) ? budAnchor : speciesArtAnchor[flower.speciesId];

/**
 * The tap area of a flower's art, relative to its spot, at least 44 x 44 pt.
 * Also the box the art is drawn in on iOS (see FlowerMap).
 */
export const hitBoxFor = (anchor: ArtAnchor, size: number) => {
  const artWidth = size * anchor.aspectRatio;
  const left = -anchor.x * artWidth;
  const top = -anchor.y * size;
  const bottom = top + size + (anchor.hasStem ? groundPad : 0);
  const padX = Math.max(0, (minTouchTarget - artWidth) / 2);
  const padY = Math.max(0, (minTouchTarget - (bottom - top)) / 2);

  return {
    left: left - padX,
    right: left + artWidth + padX,
    top: top - padY,
    bottom: bottom + padY,
  };
};

/**
 * A flower's map art: the species art when bloomed, a locked bud while growing (2.8).
 * A bloom is centered on its spot; a stem (the sprig, the bud) stands on it, with a
 * small ground shadow there.
 */
const FlowerArt = ({ flower, size, anchorX, anchorY }: FlowerArtProps) => {
  const anchor = anchorFor(flower);
  const artWidth = size * anchor.aspectRatio;

  return (
    <>
      {anchor.hasStem && (
        <View
          style={[
            styles.groundShadow,
            { left: anchorX - groundShadowWidth / 2, top: anchorY - groundShadowHeight / 2 },
          ]}
        />
      )}
      <View style={[styles.art, { left: anchorX - anchor.x * artWidth, top: anchorY - anchor.y * size }]}>
        {isGrowing(flower) ? (
          <GrowingBudIcon size={size} />
        ) : (
          <SpeciesArt speciesId={flower.speciesId} size={size} style={{ width: artWidth, height: size }} />
        )}
      </View>
    </>
  );
};

export default FlowerArt;

const styles = StyleSheet.create({
  art: {
    position: "absolute",
  },
  groundShadow: {
    position: "absolute",
    width: groundShadowWidth,
    height: groundShadowHeight,
    borderRadius: groundShadowHeight / 2,
    backgroundColor: colors.hairline,
  },
});
