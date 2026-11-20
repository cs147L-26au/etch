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

// The bud's stem ends at (10, 28) in its 24 x 29 viewBox (see GrowingBudIcon).
const budAnchor: ArtAnchor = { x: 10 / 24, y: 28 / 29, aspectRatio: 24 / 29, hasStem: true };
// Android redraws a custom marker only while `tracksViewChanges` is on. After a resize,
// keep it on this long, then turn it off again for performance.
const redrawMs = 300;
const groundShadowWidth = 10;
const groundShadowHeight = 4;
// Room below the art for the lower half of the ground shadow, so it is not clipped.
const groundPad = groundShadowHeight / 2;

/**
 * Where the art sits in the marker's frame, and where its anchor point is. The frame is
 * at least 44 x 44 pt so small markers stay easy to tap.
 */
const layoutFor = (size: number, anchor: ArtAnchor) => {
  const artWidth = size * anchor.aspectRatio;
  const frameWidth = Math.max(artWidth, minTouchTarget);
  const frameHeight = Math.max(size + groundPad, minTouchTarget);
  const artLeft = (frameWidth - artWidth) / 2;
  const artTop = frameHeight - groundPad - size;
  const anchorX = artLeft + anchor.x * artWidth;
  const anchorY = artTop + anchor.y * size;

  return { artWidth, frameWidth, frameHeight, artLeft, artTop, anchorX, anchorY };
};

/**
 * A flower on the map: its species art when bloomed, a locked bud while growing (2.8).
 * A bloom is centered on the flower's coordinate; a stem stands on it.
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
      // Android and Google Maps use `anchor`; Apple Maps uses `centerOffset`. Both pin the same point.
      anchor={{ x: layout.anchorX / layout.frameWidth, y: layout.anchorY / layout.frameHeight }}
      centerOffset={{
        x: layout.frameWidth / 2 - layout.anchorX,
        y: layout.frameHeight / 2 - layout.anchorY,
      }}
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
                left: layout.anchorX - groundShadowWidth / 2,
                top: layout.anchorY - groundShadowHeight / 2,
              },
            ]}
          />
        )}
        <View style={[styles.art, { left: layout.artLeft, top: layout.artTop }]}>
          {growing ? (
            <GrowingBudIcon size={size} />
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
