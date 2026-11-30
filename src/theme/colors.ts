// Colors from the "Etch Visual Directions" design (Hi-fi page).
// Components use these tokens only. Do not hard-code colors elsewhere.
const colors = {
  paper: "#F7F7F5",
  card: "#FFFFFF",
  kraft: "#DCCBA9",
  ink: "#2A2723",
  inkMuted: "#5E574D",
  inkOnKraft: "#3E3830",
  /** Body text on paper (A and O screens). */
  inkSoft: "#3E3830",
  /** Unfilled steps and empty input lines. */
  inkFaint: "rgba(42,39,35,0.3)",
  cream: "#FBF8F2",
  mapLand: "#F1EEE7",
  mapPark: "#E2E7D8",
  mapWater: "#D9E3E8",
  camera: "#1B1916",
  cameraSlotActive: "#3A3631",
  cameraSlotWaiting: "#2A2723",
  /** Behind labels on photos. 0.75 keeps cream text above 4.5:1 even on a white photo. */
  cameraChip: "rgba(27,25,22,0.75)",
  onCamera: "#FBF8F2",
  onCameraMuted: "rgba(251,248,242,0.7)",
  onCameraFaint: "rgba(251,248,242,0.18)",
  budPetal: "#E3C9C6",
  budStem: "#7F95A3",
  row: "rgba(42,39,35,0.1)",
  hairline: "rgba(42,39,35,0.28)",
  hairlineFaint: "rgba(42,39,35,0.16)",
  dashedOnCard: "rgba(42,39,35,0.22)",
  frostedPaper: "rgba(247,247,245,0.86)",
  frostedCard: "rgba(255,255,255,0.78)",
  scrim: "rgba(42,39,35,0.36)",
  shadow: "rgb(60,45,30)",
  danger: "#B23A32",
  /** The translucent paper cone under a bouquet (3.8, 3.9). */
  coneShade: "#ECF1F6",
  coneEdge: "rgba(94,87,77,0.3)",
  coneFold: "rgba(94,87,77,0.18)",
  frostedLabel: "rgba(255,255,255,0.88)",
  // Average colors of the design's two background glow photos.
  glowBlue: "#7187A3",
  glowSage: "#B4B898",
  /** The "you are here" dot, matched to Apple Maps' own (drawn over flowers on iOS). */
  userLocation: "#0A84FF",
} as const;

export default colors;
