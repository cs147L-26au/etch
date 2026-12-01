import { useEffect, useState } from "react";
import { View } from "react-native";
import { Marker } from "react-native-maps";

import { isGrowing, speciesName } from "@/domain/flowerLifecycle";
import type { Coordinates, Flower } from "@/domain/types";
import type { ArtAnchor } from "@/ui/art";
import { minTouchTarget } from "@/theme";

import FlowerArt, { anchorFor, groundPad } from "./FlowerArt";

type FlowerMarkerProps = {
  flower: Flower;
  coordinate: Coordinates;
  /** Height of the art in points. FlowerMap sets it from the zoom level. */
  size: number;
  /** The largest `size` FlowerMap uses. The frame is built for it and never changes. */
  maxSize: number;
  /** Stacking order: a higher one draws on top. FlowerMap gives newer flowers higher ones. */
  zIndex: number;
  justPlanted: boolean;
  onPress: () => void;
};

// Android redraws a custom marker only while `tracksViewChanges` is on. After a resize,
// keep it on this long, then turn it off again for performance.
const redrawMs = 300;

/**
 * One fixed frame, sized for the art at `maxSize`, with the flower's spot at its center;
 * `anchor={{ x: 0.5, y: 0.5 }}` puts that center on the coordinate. The frame holds the
 * whole art, because Android draws a marker as a picture of its frame.
 */
const frameFor = (maxSize: number, anchor: ArtAnchor) => {
  const artWidth = maxSize * anchor.aspectRatio;
  const anchorInArtX = anchor.x * artWidth;
  const anchorInArtY = anchor.y * maxSize;
  const halfWidth = Math.max(anchorInArtX, artWidth - anchorInArtX, minTouchTarget / 2);
  const halfHeight = Math.max(
    anchorInArtY,
    maxSize - anchorInArtY + (anchor.hasStem ? groundPad : 0),
    minTouchTarget / 2,
  );

  return { width: halfWidth * 2, height: halfHeight * 2 };
};

/**
 * A flower as a native map marker. Android only: on iOS, Apple Maps with the New
 * Architecture draws custom markers off their coordinate (react-native-maps issue
 * #5918), so FlowerMap places the art itself there.
 */
const FlowerMarker = ({ flower, coordinate, size, maxSize, zIndex, justPlanted, onPress }: FlowerMarkerProps) => {
  const growing = isGrowing(flower);
  const frame = frameFor(maxSize, anchorFor(flower));
  const place = flower.placeName ? `, ${flower.placeName}` : "";
  const label = growing
    ? `${justPlanted ? "Your new flower" : "Locked flower"}${place}`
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
      anchor={{ x: 0.5, y: 0.5 }}
      zIndex={zIndex}
      tracksViewChanges={tracksViewChanges}
      accessibilityLabel={label}
      accessibilityRole="button"
    >
      <View style={{ width: frame.width, height: frame.height }}>
        <FlowerArt flower={flower} size={size} anchorX={frame.width / 2} anchorY={frame.height / 2} />
      </View>
    </Marker>
  );
};

export default FlowerMarker;
