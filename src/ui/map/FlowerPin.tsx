import { Pressable, StyleSheet } from "react-native";

import { isGrowing, speciesName } from "@/domain/flowerLifecycle";
import type { Flower } from "@/domain/types";

import FlowerArt, { anchorFor, hitBoxFor } from "./FlowerArt";

type FlowerPinProps = {
  flower: Flower;
  /** The flower's coordinate on screen, in the map's own points. */
  point: { x: number; y: number };
  /** Height of the art in points. */
  size: number;
  justPlanted: boolean;
  onPress: () => void;
};

/**
 * iOS: a flower drawn over the map at its coordinate's screen point, which FlowerMap
 * reads from the map each time it moves, zooms or rotates. Like a pin, it stays on its
 * spot (a stem's base, a bloom's center) and stays upright when the map turns.
 */
const FlowerPin = ({ flower, point, size, justPlanted, onPress }: FlowerPinProps) => {
  const box = hitBoxFor(anchorFor(flower), size);
  const place = flower.placeName ? `, ${flower.placeName}` : "";
  const label = isGrowing(flower)
    ? `${justPlanted ? "Your new flower" : "Locked flower"}${place}`
    : `${speciesName(flower.speciesId)}${place}`;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={[
        styles.root,
        {
          left: point.x + box.left,
          top: point.y + box.top,
          width: box.right - box.left,
          height: box.bottom - box.top,
        },
      ]}
    >
      <FlowerArt flower={flower} size={size} anchorX={-box.left} anchorY={-box.top} />
    </Pressable>
  );
};

export default FlowerPin;

const styles = StyleSheet.create({
  root: {
    position: "absolute",
  },
});
