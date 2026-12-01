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
  frostedLabel: "rgba(255,255,255,0.88)",
  // Average colors of the design's two background glow photos.
  glowBlue: "#7187A3",
  glowSage: "#B4B898",
  /** The "you are here" dot, matched to Apple Maps' own (drawn over flowers on iOS). */
  userLocation: "#0A84FF",
  // The weekly bouquet (3.12): frosted paper sleeves, stems, the ribbon.
  sleeve: "#FFFFFF",
  sleeveShade: "#E6ECF2",
  sleeveFold: "rgba(90,100,120,0.12)",
  stem: "#9DB2A8",
  ribbon: "#E6EAF0",
  ribbonKnot: "#D9DEE6",
  noteTag: "rgba(255,255,255,0.84)",
  transparent: "transparent",
  /** Seeds scattered in the opened packet (the draw screen). */
  seed: "#8B6B47",
  // The tour's example places (vector art, O.7).
  sceneSky: "#D7E4EE",
  sceneWater: "#A9C6D8",
  sceneGrass: "#BCCBA4",
  sceneBark: "#8C6E52",
  sceneBarkLine: "#6E543E",
  sceneFence: "#F4F0E8",
  /** The "From Etch" chip on a received bouquet (3.10). */
  etchChip: "#E3EAF0",
  onEtchChip: "#2F4656",
} as const;

export default colors;
