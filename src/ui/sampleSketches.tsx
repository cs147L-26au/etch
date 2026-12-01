import Svg, { Circle, Path, Rect } from "react-native-svg";

import { colors } from "@/theme";

import type { GalleryItem } from "./PresentGallery";

// Sample sketches for the welcome screen (A.1) and the tour's sample bouquet (O.7): three sketches, each a pen drawing and the place
// that inspired it, as vector art. Shown in the real bouquet gallery (PhotoPair).

const ink = { fill: "none", stroke: colors.ink, strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;
// Fill the photo box, cropping the edges like a photo would.
const fill = { width: "100%", height: "100%", preserveAspectRatio: "xMidYMid slice" } as const;

const paper = <Rect width={190} height={240} fill={colors.cream} />;

export const sampleSketches: GalleryItem[] = [
  {
    id: "sample-lake",
    speciesId: "watercolor-sprig",
    placeName: "Stow Lake",
    caption: "Stow Lake",
    artwork: {
      width: 3,
      height: 4,
      art: (
        <Svg {...fill} viewBox="0 0 190 240">
          {paper}
          <Path {...ink} d="M28 150 C 48 140, 64 160, 84 150 S 120 140, 140 150 S 160 160, 166 154" />
          <Path {...ink} d="M36 176 C 56 166, 72 186, 92 176 S 128 166, 150 176" />
          <Path {...ink} d="M52 200 C 72 192, 88 208, 108 200 S 134 194, 146 200" />
          <Path {...ink} d="M132 146 C 130 112, 134 90, 128 66 M142 148 C 146 118, 144 98, 152 78 M122 150 C 116 126, 112 112, 110 98" />
          <Path {...ink} d="M128 66 C 124 56, 130 48, 134 58 M152 78 C 154 68, 162 66, 158 76" />
        </Svg>
      ),
    },
    inspo: {
      width: 3,
      height: 4,
      art: (
        <Svg {...fill} viewBox="0 0 76 96">
          <Rect width={76} height={54} fill={colors.sceneSky} />
          <Rect y={54} width={76} height={42} fill={colors.sceneWater} />
          <Path d="M0 54 C 18 46, 40 50, 76 44 L 76 56 L 0 56 Z" fill={colors.sceneGrass} />
          <Path d="M54 92 L 56 58 M60 92 L 64 62 M48 92 L 46 66" stroke={colors.sceneGrass} strokeWidth={2} />
        </Svg>
      ),
    },
  },
  {
    id: "sample-oak",
    speciesId: "pressed-larkspur",
    placeName: "Oak tree",
    caption: "Oak tree",
    artwork: {
      width: 3,
      height: 4,
      art: (
        <Svg {...fill} viewBox="0 0 190 240">
          {paper}
          <Path {...ink} d="M50 40 C 56 90, 44 140, 54 200 M80 36 C 74 92, 88 150, 78 206 M112 40 C 118 96, 104 140, 114 204 M142 44 C 136 100, 150 150, 140 200" />
          <Path {...ink} d="M58 80 L 74 86 M90 120 L 106 114 M122 160 L 136 168 M62 150 L 72 158 M96 70 L 108 66" />
        </Svg>
      ),
    },
    inspo: {
      width: 3,
      height: 4,
      art: (
        <Svg {...fill} viewBox="0 0 76 96">
          <Rect width={76} height={96} fill={colors.sceneSky} />
          <Circle cx={38} cy={28} r={26} fill={colors.sceneGrass} />
          <Rect x={28} y={40} width={20} height={56} fill={colors.sceneBark} />
          <Path d="M33 46 L 33 92 M40 44 L 41 94 M45 50 L 44 90" stroke={colors.sceneBarkLine} strokeWidth={1.5} />
        </Svg>
      ),
    },
  },
  {
    id: "sample-fence",
    speciesId: "geranium",
    placeName: "Garden fence",
    caption: "Garden fence",
    artwork: {
      width: 3,
      height: 4,
      art: (
        <Svg {...fill} viewBox="0 0 190 240">
          {paper}
          {[30, 66, 102, 138].map((x) => (
            <Path key={x} {...ink} d={`M${x} 196 L ${x} 86 L ${x + 12} 70 L ${x + 24} 86 L ${x + 24} 196 Z`} />
          ))}
          <Path {...ink} d="M22 116 L 170 116 M22 170 L 170 170" />
        </Svg>
      ),
    },
    inspo: {
      width: 3,
      height: 4,
      art: (
        <Svg {...fill} viewBox="0 0 76 96">
          <Rect width={76} height={60} fill={colors.sceneSky} />
          <Rect y={60} width={76} height={36} fill={colors.sceneGrass} />
          {[6, 24, 42, 60].map((x) => (
            <Path key={x} d={`M${x} 84 L ${x} 46 L ${x + 5} 40 L ${x + 10} 46 L ${x + 10} 84 Z`} fill={colors.sceneFence} />
          ))}
          <Rect y={56} width={76} height={4} fill={colors.sceneFence} />
        </Svg>
      ),
    },
  },
];
