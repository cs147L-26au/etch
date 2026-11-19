import { useMemo } from "react";
import Svg, { Polygon } from "react-native-svg";

type CrimpEdgeProps = {
  color: string;
  /** Height of the teeth in points. */
  depth?: number;
  /** Number of teeth across the width. */
  teeth?: number;
};

/**
 * The zigzag top edge of a seed packet or a paper sheet. React Native has no
 * clip-path, so the edge is drawn as an SVG polygon in the paper's color,
 * stretched to the full width.
 */
const CrimpEdge = ({ color, depth = 9, teeth = 50 }: CrimpEdgeProps) => {
  const points = useMemo(() => {
    const step = 100 / teeth;
    const coordinates = [`0,${depth}`];

    for (let index = 0; index < teeth; index += 1) {
      coordinates.push(`${(index + 0.5) * step},0`, `${(index + 1) * step},${depth}`);
    }

    return coordinates.join(" ");
  }, [depth, teeth]);

  return (
    <Svg
      width="100%"
      height={depth}
      viewBox={`0 0 100 ${depth}`}
      preserveAspectRatio="none"
      accessible={false}
    >
      <Polygon points={points} fill={color} />
    </Svg>
  );
};

export default CrimpEdge;
