import { type ReactNode, useState } from "react";
import { LayoutAnimation, Pressable, StyleSheet, View } from "react-native";

import type { Photo } from "@/domain/types";
import { colors, radii } from "@/theme";

import MonoLabel from "./MonoLabel";
import StoredPhoto from "./StoredPhoto";
import useReduceMotion from "./useReduceMotion";

/** Local art in place of a stored photo, for samples (the tour). It should fill its box. */
export type LocalArt = { width: number; height: number; art: ReactNode };

/** A stored photo, or local art. */
export type PairImage = Photo | LocalArt;

const isLocalArt = (image: PairImage): image is LocalArt => "art" in image;

type PhotoPairProps = {
  artwork: PairImage;
  inspo: PairImage;
  placeName: string | null;
  /** Small label on the big photo, for example "today at 4:26 pm". */
  caption: string;
};

/**
 * The artwork big, with the inspo photo as an inset. Tap anywhere on the card
 * to swap them (2.10). The card follows the big photo's orientation.
 */
const PhotoPair = ({ artwork, inspo, placeName, caption }: PhotoPairProps) => {
  const [placeBig, setPlaceBig] = useState(false);
  const reduceMotion = useReduceMotion();
  const main = placeBig ? inspo : artwork;
  const inset = placeBig ? artwork : inspo;
  const landscape = main.width > main.height;

  const swap = () => {
    if (!reduceMotion) {
      LayoutAnimation.easeInEaseOut();
    }

    setPlaceBig((current) => !current);
  };

  const bigLabel = placeBig ? `The place${placeName ? `: ${placeName}` : ""}` : "The artwork";

  // The whole card is one button: a tap on the big photo or the inset swaps them.
  return (
    <Pressable
      onPress={swap}
      accessibilityRole="button"
      accessibilityLabel={bigLabel}
      accessibilityHint={placeBig ? "Shows the artwork big" : "Shows the place big"}
      style={[styles.card, landscape ? styles.landscape : styles.portrait]}
    >
      {isLocalArt(main) ? <View style={styles.main}>{main.art}</View> : <StoredPhoto photo={main} style={styles.main} />}
      <View style={styles.caption}>
        <MonoLabel size="small" color={colors.ink}>
          {caption}
        </MonoLabel>
      </View>
      <View style={[styles.inset, inset.width > inset.height ? styles.insetLandscape : styles.insetPortrait]}>
        {isLocalArt(inset) ? (
          <View style={styles.insetImage}>{inset.art}</View>
        ) : (
          <StoredPhoto photo={inset} style={styles.insetImage} />
        )}
      </View>
    </Pressable>
  );
};

export default PhotoPair;

const styles = StyleSheet.create({
  card: {
    alignSelf: "center",
    padding: 8,
    backgroundColor: colors.card,
    shadowColor: colors.shadow,
    shadowOpacity: 0.3,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 16 },
    elevation: 8,
  },
  portrait: {
    width: 262,
    height: 350,
    transform: [{ rotate: "-1.5deg" }],
  },
  landscape: {
    width: 342,
    height: 256,
    transform: [{ rotate: "-1deg" }],
  },
  main: {
    flex: 1,
    width: "100%",
  },
  caption: {
    position: "absolute",
    left: 16,
    bottom: 16,
    paddingVertical: 4,
    paddingHorizontal: 9,
    borderRadius: radii.pill,
    backgroundColor: colors.frostedLabel,
  },
  inset: {
    position: "absolute",
    left: 18,
    top: 18,
    borderWidth: 3,
    borderColor: colors.card,
    borderRadius: radii.inset,
    overflow: "hidden",
    backgroundColor: colors.mapLand,
  },
  insetPortrait: {
    width: 88,
    height: 116,
  },
  insetLandscape: {
    width: 112,
    height: 84,
  },
  insetImage: {
    width: "100%",
    height: "100%",
  },
});
