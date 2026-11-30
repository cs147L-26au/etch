import { IBMPlexMono_400Regular } from "@expo-google-fonts/ibm-plex-mono/400Regular";
import { IBMPlexMono_500Medium } from "@expo-google-fonts/ibm-plex-mono/500Medium";
import { Inter_400Regular } from "@expo-google-fonts/inter/400Regular";
import { Inter_500Medium } from "@expo-google-fonts/inter/500Medium";
import { Newsreader_400Regular } from "@expo-google-fonts/newsreader/400Regular";
import { Newsreader_500Medium } from "@expo-google-fonts/newsreader/500Medium";

// Font files for useFonts(). Keys are the family names used in styles.
export const fontAssets = {
  Newsreader_400Regular,
  Newsreader_500Medium,
  IBMPlexMono_400Regular,
  IBMPlexMono_500Medium,
  Inter_400Regular,
  Inter_500Medium,
};

export const fonts = {
  serif: "Newsreader_400Regular",
  serifMedium: "Newsreader_500Medium",
  mono: "IBMPlexMono_400Regular",
  monoMedium: "IBMPlexMono_500Medium",
  /** Labels, buttons, tabs and chips (type option C, Nov 30). */
  sans: "Inter_400Regular",
  sansMedium: "Inter_500Medium",
} as const;

// Text styles. Two families (type option C): Newsreader serif for what people
// write and read (titles, prompts, notes), Inter for the interface (labels,
// buttons, tabs, chips), in sentence case. IBM Plex Mono stays loaded but unused,
// so going back is a change to these few styles only.
// Minimum sizes (heuristic evaluation and phone testing: "the text is small"):
// body 20 pt, prompts 19 pt, captions 17 pt, interface labels 13 pt or more.
// Every style scales with the system text size (Dynamic Type); see `maxScale`.
export const textStyles = {
  wordmark: { fontFamily: fonts.serif, fontSize: 40, lineHeight: 42, letterSpacing: -0.5 },
  screenTitle: { fontFamily: fonts.serif, fontSize: 38, lineHeight: 42 },
  display: { fontFamily: fonts.serif, fontSize: 40, lineHeight: 40, letterSpacing: -0.5 },
  title: { fontFamily: fonts.serif, fontSize: 30, lineHeight: 33 },
  heading: { fontFamily: fonts.serif, fontSize: 27, lineHeight: 31 },
  body: { fontFamily: fonts.serif, fontSize: 20, lineHeight: 27 },
  bodySmall: { fontFamily: fonts.serif, fontSize: 19, lineHeight: 25 },
  caption: { fontFamily: fonts.serif, fontSize: 17, lineHeight: 23 },
  label: {
    fontFamily: fonts.sansMedium,
    fontSize: 14,
  },
  labelSmall: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
  },
  /** Buttons, tabs and the Map / List switch: Inter Medium, 15 pt, sentence case. */
  control: {
    fontFamily: fonts.sansMedium,
    fontSize: 15,
  },
} as const;

/**
 * How far text may grow with the system text size (maxFontSizeMultiplier).
 * Body text has no cap. Display titles and one-line controls stop growing
 * where they would no longer fit their space, but always reach at least 1.5x.
 */
export const maxScale = {
  /** Screen titles and display type ("Sketches", "etch"): already large. */
  display: 1.5,
  /** Card and sheet titles ("Texture", "Delete this flower?"): 2x keeps words whole beside art. */
  title: 2,
  /** Buttons, chips, the Map / List switch: one line in a pill. */
  control: 1.8,
  /** Tab bar labels: the bar has a fixed height (tabBarHeight), as in iOS's own tab bars. */
  tab: 1.4,
  /** Mono labels above content ("SEED 1", "TODAY'S SEEDS"). */
  label: 2.2,
} as const;
