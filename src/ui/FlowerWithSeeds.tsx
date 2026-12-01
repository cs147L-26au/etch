import { StyleSheet, View } from "react-native";
import Svg, { Ellipse } from "react-native-svg";

import type { SpeciesId } from "@/domain/types";
import { colors } from "@/theme";

import SpeciesArt from "./SpeciesArt";

type FlowerWithSeedsProps = {
  speciesId: SpeciesId;
  /** Height of the flower in points; the seeds spill out around it. */
  size: number;
  tilt?: number;
};

// A few seeds spilled around the flower, in a 184 x 120 box drawn for a 110 pt flower:
// x, y, rotation. Scaled with the flower.
const designFlower = 110;
const designBox = { width: 184, height: 120 };
const seeds = [
  { x: 18, y: 75, r: -30 },
  { x: 34, y: 91, r: 20 },
  { x: 150, y: 81, r: 40 },
  { x: 166, y: 63, r: -10 },
  { x: 142, y: 99, r: 70 },
];

/** A seed's flower with a few of its seeds spilled around it (seed packets, the draw screen). */
const FlowerWithSeeds = ({ speciesId, size, tilt = -6 }: FlowerWithSeedsProps) => {
  const scale = size / designFlower;
  const width = designBox.width * scale;
  const height = designBox.height * scale;

  return (
    <View
      style={[styles.root, { width, height }]}
      accessible={false}
      importantForAccessibility="no-hide-descendants"
    >
      <Svg width={width} height={height} viewBox={`0 0 ${designBox.width} ${designBox.height}`} style={StyleSheet.absoluteFill}>
        {seeds.map((seed, index) => (
          <Ellipse
            key={index}
            cx={seed.x}
            cy={seed.y}
            rx={5}
            ry={3}
            fill={colors.seed}
            transform={`rotate(${seed.r} ${seed.x} ${seed.y})`}
          />
        ))}
      </Svg>
      <SpeciesArt speciesId={speciesId} size={size} tilt={tilt} />
    </View>
  );
};

export default FlowerWithSeeds;

const styles = StyleSheet.create({
  root: {
    alignItems: "center",
    justifyContent: "center",
  },
});
