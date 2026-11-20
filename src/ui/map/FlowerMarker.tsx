import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";
import { Marker } from "react-native-maps";

import { isGrowing, speciesName } from "@/domain/flowerLifecycle";
import type { Coordinates, Flower } from "@/domain/types";
import { speciesArtAnchor, type ArtAnchor } from "@/ui/art";
import { GrowingBudIcon } from "@/ui/icons";
import SpeciesArt from "@/ui/SpeciesArt";
import { colors, minTouchTarget } from "@/theme";

type FlowerMarkerProps = {
  flower: Flower;
  coordinate: Coordinates;
  /** Height of the art in points. FlowerMap sets it from the zoom level. */
  size: number;
  justPlanted: boolean;
  onPress: () => void;
};

// The center of the bud's petals, at (10, 8) in its 24 x 29 viewBox (see GrowingBudIcon).
const budAnchor: ArtAnchor = { x: 10 / 24, y: 8 / 29, aspectRatio: 24 / 29, hasStem: false };
// Android redraws a custom marker only while `tracksViewChanges` is on. After a resize,
// keep it on this long, then turn it off again for performance.
const redrawMs = 300;
const groundShadowWidth = 10;
const groundShadowHeight = 4;
// Room below the art for the lower half of the ground shadow, so it is not clipped.
const groundPad = groundShadowHeight / 2;

/**
 * Places the art so that its anchor point is the exact center of the marker's frame.
 * Both map providers put a marker's center on its coordinate by default, so the anchor
 * stays on the coordinate at every size, with no offset to update while zooming.
 * The frame is at least 44 x 44 pt so small markers stay easy to tap.
 */
const layoutFor = (size: number, anchor: ArtAnchor) => {
  const artWidth = size * anchor.aspectRatio;
  const anchorInArtX = anchor.x * artWidth;
  const anchorInArtY = anchor.y * size;
  const halfWidth = Math.max(anchorInArtX, artWidth - anchorInArtX, minTouchTarget / 2);
  const halfHeight = Math.max(
    anchorInArtY,
    size - anchorInArtY + (anchor.hasStem ? groundPad : 0),
    minTouchTarget / 2,
  );

  return {
    artWidth,
    frameWidth: halfWidth * 2,
    frameHeight: halfHeight * 2,
    artLeft: halfWidth - anchorInArtX,
    artTop: halfHeight - anchorInArtY,
  };
};

/**
 * A flower on the map: its species art when bloomed, a locked bud while growing (2.8).
 * A bloom or bud is centered on the flower's coordinate; a stem stands on it.
 */
const FlowerMarker = ({ flower, coordinate, size, justPlanted, onPress }: FlowerMarkerProps) => {
  const growing = isGrowing(flower);
  const anchor = growing ? budAnchor : speciesArtAnchor[flower.speciesId];
  const layout = layoutFor(size, anchor);
  const place = flower.placeName ? `, ${flower.placeName}` : "";
  const label = growing
    ? `${justPlanted ? "Your new flower" : "Growing flower"}${place}, locked`
    : `${speciesName(flower.speciesId)}${place}`;

  // Turn tracking back on during render when the look changes (React's "adjusting state
  // when a prop changes" pattern), then turn it off after a short delay.
  const look = `${size}-${growing}`;
  const [trackedLook, setTrackedLook] = useState(look);
  const [tracksViewChanges, setTracksViewChanges] = useState(true);

  if (look !== trackedLook) {
    setTrackedLook(look);
    setTracksViewChanges(true);
  }

  useEffect(() => {
    if (!tracksViewChanges) {
      return;
    }

    const timer = setTimeout(() => setTracksViewChanges(false), redrawMs);

    return () => clearTimeout(timer);
  }, [tracksViewChanges, trackedLook]);

  return (
    <Marker
      coordinate={coordinate}
      onPress={onPress}
      // The art's anchor point is the frame's center (see layoutFor). `anchor` is for
      // Android; Apple Maps centers the view on the coordinate without a `centerOffset`.
      anchor={{ x: 0.5, y: 0.5 }}
      tracksViewChanges={tracksViewChanges}
      accessibilityLabel={label}
      accessibilityRole="button"
    >
      <View style={{ width: layout.frameWidth, height: layout.frameHeight }}>
        {anchor.hasStem && (
          <View
            style={[
              styles.groundShadow,
              {
                left: layout.frameWidth / 2 - groundShadowWidth / 2,
                top: layout.frameHeight / 2 - groundShadowHeight / 2,
              },
            ]}
          />
        )}
        <View style={[styles.art, { left: layout.artLeft, top: layout.artTop }]}>
          {growing ? (
            <GrowingBudIcon size={size} stem={false} />
          ) : (
            <SpeciesArt
              speciesId={flower.speciesId}
              size={size}
              style={{ width: layout.artWidth, height: size }}
            />
          )}
        </View>
      </View>
    </Marker>
  );
};

export default FlowerMarker;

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
