import { IBMPlexMono_400Regular } from "@expo-google-fonts/ibm-plex-mono/400Regular";
import { IBMPlexMono_500Medium } from "@expo-google-fonts/ibm-plex-mono/500Medium";
import { Newsreader_400Regular } from "@expo-google-fonts/newsreader/400Regular";
import { Newsreader_500Medium } from "@expo-google-fonts/newsreader/500Medium";

// Font files for useFonts(). Keys are the family names used in styles.
export const fontAssets = {
  Newsreader_400Regular,
  Newsreader_500Medium,
  IBMPlexMono_400Regular,
  IBMPlexMono_500Medium,
};

export const fonts = {
  serif: "Newsreader_400Regular",
  serifMedium: "Newsreader_500Medium",
  mono: "IBMPlexMono_400Regular",
  monoMedium: "IBMPlexMono_500Medium",
} as const;

// Text styles from the design. Mono labels are always uppercase with tracking.
export const textStyles = {
  wordmark: { fontFamily: fonts.serif, fontSize: 40, lineHeight: 42, letterSpacing: -0.5 },
  screenTitle: { fontFamily: fonts.serif, fontSize: 34, lineHeight: 38 },
  display: { fontFamily: fonts.serif, fontSize: 40, lineHeight: 40, letterSpacing: -0.5 },
  title: { fontFamily: fonts.serif, fontSize: 24, lineHeight: 26 },
  heading: { fontFamily: fonts.serif, fontSize: 22, lineHeight: 25 },
  body: { fontFamily: fonts.serif, fontSize: 16, lineHeight: 21 },
  bodySmall: { fontFamily: fonts.serif, fontSize: 15, lineHeight: 19 },
  caption: { fontFamily: fonts.serif, fontSize: 14, lineHeight: 18 },
  label: {
    fontFamily: fonts.mono,
    fontSize: 11,
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  labelSmall: {
    fontFamily: fonts.mono,
    fontSize: 9,
    letterSpacing: 1,
    textTransform: "uppercase",
  },
} as const;
