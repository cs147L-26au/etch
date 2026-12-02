import { useEffect, useState } from "react";
import { StyleSheet, View } from "react-native";

import useReducedMotion from "@/ui/useReduceMotion";

import BouquetGifStage, { type GifFrame } from "./BouquetGifStage";
import type { GifContent } from "./GifMaker";
import { holdMs, steps } from "./gifTimeline";

type GifPreviewProps = {
  content: GifContent;
};

const finished: GifFrame = { reveal: 1, note: 1 };

/**
 * The bouquet GIF as the friend sees it in their chat: the same frames and
 * timing GifMaker encodes, played on a loop. With Reduce Motion on, the
 * finished frame only.
 */
const GifPreview = ({ content }: GifPreviewProps) => {
  const reduceMotion = useReducedMotion();
  // steps.length is the hold on the finished frame.
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (reduceMotion) {
      return;
    }

    const delay = index < steps.length ? steps[index].delayMs : holdMs;
    const timer = setTimeout(() => setIndex((index + 1) % (steps.length + 1)), delay);

    return () => clearTimeout(timer);
  }, [index, reduceMotion]);

  const frame = reduceMotion || index >= steps.length ? finished : steps[index];

  return (
    <View style={styles.frame} accessible accessibilityRole="image" accessibilityLabel={`Bouquet GIF: ${content.title}`}>
      <View importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
        <BouquetGifStage frame={frame} {...content} />
      </View>
    </View>
  );
};

export default GifPreview;

const styles = StyleSheet.create({
  frame: {
    alignSelf: "center",
    borderRadius: 14,
    overflow: "hidden",
  },
});
