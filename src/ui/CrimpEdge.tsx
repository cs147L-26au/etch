import { useMemo, useState } from "react";
import { View } from "react-native";
import Svg, { Polygon } from "react-native-svg";

type CrimpEdgeProps = {
  color: string;
  /** Height of the teeth in points. */
  depth?: number;
  /** Number of teeth across the width. */
  teeth?: number;
  /** Width of one tooth in points. Overrides `teeth`, so edges of any width look the same. */
  toothWidth?: number;
};

/**
 * The small, shallow torn edge of Etch's note (3.12b). Shared by the seed cards,
 * the note tag and the opened note, so they read as the same paper.
 */
export const noteEdge = { depth: 5, toothWidth: 13 } as const;

/**
 * The zigzag top edge of a seed packet or a paper sheet. React Native has no
 * clip-path, so the edge is drawn as an SVG polygon in the paper's color,
 * stretched to the full width.
 */
const CrimpEdge = ({ color, depth = 9, teeth: teethCount = 50, toothWidth }: CrimpEdgeProps) => {
  const [width, setWidth] = useState(0);
  const teeth = toothWidth && width > 0 ? Math.max(1, Math.round(width / toothWidth)) : teethCount;

  const points = useMemo(() => {
    const step = 100 / teeth;
    const coordinates = [`0,${depth}`];

    for (let index = 0; index < teeth; index += 1) {
      coordinates.push(`${(index + 0.5) * step},0`, `${(index + 1) * step},${depth}`);
    }

    return coordinates.join(" ");
  }, [depth, teeth]);

  return (
    <View onLayout={toothWidth ? (event) => setWidth(event.nativeEvent.layout.width) : undefined}>
      <Svg
        width="100%"
        height={depth}
        viewBox={`0 0 100 ${depth}`}
        preserveAspectRatio="none"
        accessible={false}
      >
        <Polygon points={points} fill={color} />
      </Svg>
    </View>
  );
};

export default CrimpEdge;
