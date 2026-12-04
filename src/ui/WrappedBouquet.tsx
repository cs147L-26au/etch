import { type ReactNode, useEffect, useRef } from "react";
import { Image as ExpoImage } from "expo-image";
import { Animated, Easing, Image, StyleSheet, View } from "react-native";
import Svg, { Defs, LinearGradient, Path, Polygon, Stop } from "react-native-svg";

import type { SpeciesId } from "@/domain/types";
import { wrappedBouquetMinimum } from "@/domain/weeklyPresents";
import { colors } from "@/theme";

import { ribbonArt, speciesArt } from "./art";
import useReduceMotion from "./useReduceMotion";

type WrappedBouquetProps = {
  /** The week's flowers, one per slot, most prominent first. Up to 6 show. */
  species: SpeciesId[];
  /** Width on screen. The art is drawn at 390 pt wide and scaled to fit. */
  width: number;
  /** No bobbing: for small copies, like the list thumbnails. */
  still?: boolean;
  /** Cut the ribbon's tails off under the knot, for a compact thumbnail. */
  cropTails?: boolean;
  /**
   * How far the flowers have bloomed in, 0 (empty paper) to 1 (all of them), one
   * after another, most prominent first. For the GIF frames; leave it out on screen.
   */
  reveal?: number;
  /** Drawn over the bouquet in its own coordinates. */
  children?: ReactNode;
};

// The design's width (3.12). Everything is drawn in this 390 pt space, then scaled.
export const bouquetDesignWidth = 390;
// A wrapped bouquet with `cropTails` stops just under the knot.
const croppedHeight = 500;

// The satin bow (assets/bouquet/ribbon.png) is 160 x 120 pt. Its knot is 87 pt from
// its left and 33 pt from its top; its right tail ends 49 pt right of the knot, 83 pt below.
const ribbonSize = { width: 160, height: 120.3 };
const knotInRibbon = { x: 87, y: 33 };
const tailTipFromKnot = { x: 49, y: 83 };

/**
 * The bouquet's height and where its ribbon is tied, for `count` flowers. A wrapped
 * bouquet is tied at the bottom of its sleeve; loose flowers higher up their stems.
 */
export const bouquetLayout = (count: number) => {
  // Fewer than three flowers come loose (no paper), tied two thirds of the way up the stems.
  const loose = count > 0 && count < wrappedBouquetMinimum;
  const knot = loose ? { x: 195, y: 285 } : { x: 195, y: 457 };

  return {
    loose,
    /** Top of the flowers or the back sleeve (y = 0) down to the stems' ends or the tails' tips. */
    height: loose ? 440 : 548,
    ribbon: { left: knot.x - knotInRibbon.x, top: knot.y - knotInRibbon.y, ...ribbonSize },
    /** The tip of the ribbon's right tail, where Etch's note hangs from. */
    tailTip: { x: knot.x + tailTipFromKnot.x, y: knot.y + tailTipFromKnot.y },
  };
};

type Slot = { left: number; top: number; width: number; height: number; rotate: number };

// Where flowers sit in the sleeve, most prominent first (so a small week still looks full).
const slots: Slot[] = [
  { left: 142, top: 7, width: 108, height: 109, rotate: 4 },
  { left: 200, top: 82, width: 140, height: 135, rotate: 10 },
  { left: 50, top: 47, width: 124, height: 129, rotate: -16 },
  { left: 232, top: 17, width: 112, height: 103, rotate: 8 },
  { left: 76, top: 105, width: 160, height: 129, rotate: -6 },
  { left: 184, top: 134, width: 96, height: 136, rotate: 14 },
];
// Back to front, so the lower flowers overlap the higher ones as in the design.
const drawOrder = [3, 2, 0, 1, 4, 5];

// One or two flowers come loose, no paper: each on its own stem, tied at the bow.
const looseSlots: Record<1 | 2, Slot[]> = {
  1: [{ left: 120, top: 70, width: 150, height: 145, rotate: 0 }],
  2: [
    { left: 62, top: 86, width: 136, height: 131, rotate: -10 },
    { left: 192, top: 50, width: 136, height: 131, rotate: 8 },
  ],
};
// The stems meet at the bow's knot (195, 285), two thirds of the way up, then run on below it.
const looseStems: Record<1 | 2, string> = {
  1: "M195 205 C 197 245, 193 270, 195 285 C 196 340, 194 400, 195 432",
  2: "M134 205 C 150 240, 184 272, 193 285 C 192 340, 188 395, 186 430 M258 170 C 244 225, 204 272, 197 285 C 199 340, 203 395, 205 430",
};

const bobMs = 3500;

/** One flower with a soft glow under it, bobbing gently (paused with Reduce Motion). */
type BouquetFlowerProps = {
  speciesId: SpeciesId;
  slot: Slot;
  delay: number;
  still: boolean;
  /** 0 (not there yet) to 1 (in place). */
  appear: number;
};

const BouquetFlower = ({ speciesId, slot, delay, still, appear }: BouquetFlowerProps) => {
  const reduceMotion = useReduceMotion() || still;
  const bob = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (reduceMotion) {
      bob.setValue(0);

      return;
    }

    const ease = Easing.inOut(Easing.sin);
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(bob, { toValue: 1, duration: bobMs, easing: ease, useNativeDriver: true }),
        Animated.timing(bob, { toValue: 0, duration: bobMs, easing: ease, useNativeDriver: true }),
      ]),
    );
    const timer = setTimeout(() => loop.start(), delay);

    return () => {
      clearTimeout(timer);
      loop.stop();
    };
  }, [bob, delay, reduceMotion]);

  const translateY = bob.interpolate({ inputRange: [0, 1], outputRange: [0, -7] });
  // Explicit sizes: an image left to fill its box grew to the PNG's own size.
  const size = { width: slot.width, height: slot.height };

  return (
    <Animated.View
      style={[
        styles.flower,
        size,
        {
          left: slot.left,
          top: slot.top,
          opacity: appear,
          transform: [
            { rotate: `${slot.rotate}deg` },
            { translateY },
            { translateY: (1 - appear) * 24 },
            { scale: 0.7 + 0.3 * appear },
          ],
        },
      ]}
    >
      {/* expo-image: React Native's Image sometimes drew these larger than their box on iOS, cut off. */}
      <ExpoImage source={speciesArt[speciesId]} contentFit="contain" blurRadius={14} style={[styles.art, size, styles.glow]} />
      <ExpoImage source={speciesArt[speciesId]} contentFit="contain" style={[styles.art, size]} />
    </Animated.View>
  );
};

/**
 * The weekly bouquet (3.12): the week's flowers in two frosted paper sleeves, tied
 * with a satin ribbon bow. One or two flowers come loose instead: just their
 * stems, tied with the bow. Drawn in the design's 390 pt space, then scaled.
 */
const WrappedBouquet = ({
  species,
  width,
  still = false,
  cropTails = false,
  reveal = 1,
  children,
}: WrappedBouquetProps) => {
  const scale = width / bouquetDesignWidth;
  const layout = bouquetLayout(species.length);
  const designHeight = cropTails ? Math.min(croppedHeight, layout.height) : layout.height;
  const height = designHeight * scale;
  const shown = species.slice(0, slots.length);
  const loose = layout.loose ? (shown.length as 1 | 2) : null;
  const flowers = loose
    ? looseSlots[loose].map((slot, index) => ({ slot, speciesId: shown[index], index }))
    : drawOrder
        .filter((slotIndex) => slotIndex < shown.length)
        .map((slotIndex) => ({ slot: slots[slotIndex], speciesId: shown[slotIndex], index: slotIndex }));
  // Each flower comes in once the one before it is in place.
  const appear = (index: number) => Math.min(1, Math.max(0, reveal * (shown.length + 1) - index));
  const flowersLabel = `${shown.length} ${shown.length === 1 ? "flower" : "flowers"}`;

  return (
    <View style={[{ width, height }, cropTails && styles.crop]}>
      <View
        style={[
          styles.canvas,
          {
            left: (width - bouquetDesignWidth) / 2,
            top: (layout.height * scale - layout.height) / 2,
            height: layout.height,
            transform: [{ scale }],
          },
        ]}
      >
        {/* The art is one image for screen readers; `children` (the tag) stays its own control. */}
        <View
          accessible
          accessibilityRole="image"
          accessibilityLabel={loose ? `${flowersLabel} tied with a ribbon` : `A wrapped bouquet of ${flowersLabel}`}
          pointerEvents="none"
          style={StyleSheet.absoluteFill}
        >
          {/* Back sleeve */}
          {!loose && (
            <Svg width={322} height={470} style={[styles.layer, { left: 34, top: 0 }]}>
              <Defs>
                <LinearGradient id="back" x1="0" y1="0.35" x2="1" y2="0.65">
                  <Stop offset="0" stopColor={colors.sleeve} stopOpacity={0.82} />
                  <Stop offset="0.38" stopColor={colors.sleeveShade} stopOpacity={0.7} />
                  <Stop offset="0.52" stopColor={colors.sleeve} stopOpacity={0.9} />
                  <Stop offset="0.78" stopColor={colors.sleeveShade} stopOpacity={0.66} />
                  <Stop offset="1" stopColor={colors.sleeve} stopOpacity={0.8} />
                </LinearGradient>
              </Defs>
              <Polygon
                points="0,66 39,19 84,47 129,0 174,33 219,5 264,42 322,14 203,470 119,470"
                fill="url(#back)"
              />
            </Svg>
          )}

          {/* Stems, only for loose flowers: the paper hides a wrapped bouquet's. */}
          {loose && (
            <Svg width={bouquetDesignWidth} height={layout.height} style={styles.layer}>
              <Path d={looseStems[loose]} fill="none" stroke={colors.stem} strokeWidth={2.2} strokeLinecap="round" />
            </Svg>
          )}

          {flowers.map(({ slot, speciesId, index }) => (
            <BouquetFlower
              key={index}
              speciesId={speciesId}
              slot={slot}
              delay={index * 650}
              still={still}
              appear={appear(index)}
            />
          ))}

          {/* Front sleeve, with its fold lines */}
          {!loose && (
            <Svg width={286} height={320} style={[styles.layer, { left: 52, top: 180 }]}>
              <Defs>
                <LinearGradient id="front" x1="0" y1="0.4" x2="1" y2="0.6">
                  <Stop offset="0" stopColor={colors.sleeve} stopOpacity={0.9} />
                  <Stop offset="0.3" stopColor={colors.sleeveShade} stopOpacity={0.78} />
                  <Stop offset="0.46" stopColor={colors.sleeve} stopOpacity={0.95} />
                  <Stop offset="0.64" stopColor={colors.sleeveShade} stopOpacity={0.74} />
                  <Stop offset="0.82" stopColor={colors.sleeve} stopOpacity={0.9} />
                  <Stop offset="1" stopColor={colors.sleeveShade} stopOpacity={0.8} />
                </LinearGradient>
              </Defs>
              <Polygon
                points="0,0 40,22 86,6 143,29 200,6 246,22 286,0 163,320 123,320"
                fill="url(#front)"
              />
              <Path
                d="M40 20 L130 312 M86 6 L136 312 M143 26 L143 312 M200 6 L150 312 M246 20 L156 312"
                fill="none"
                stroke={colors.sleeve}
                strokeWidth={1.2}
              />
              <Path d="M60 14 L133 312 M226 14 L153 312" fill="none" stroke={colors.sleeveFold} strokeWidth={1} />
            </Svg>
          )}

          {/* Satin ribbon bow */}
          <Image source={ribbonArt} resizeMode="contain" style={[styles.layer, layout.ribbon]} />
        </View>

        {children}
      </View>
    </View>
  );
};

export default WrappedBouquet;

const styles = StyleSheet.create({
  canvas: {
    position: "absolute",
    width: bouquetDesignWidth,
  },
  layer: {
    position: "absolute",
  },
  flower: {
    position: "absolute",
  },
  art: {
    position: "absolute",
    left: 0,
    top: 0,
  },
  crop: {
    overflow: "hidden",
  },
  glow: {
    opacity: 0.45,
  },
});
