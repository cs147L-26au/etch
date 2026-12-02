import { File, Paths } from "expo-file-system";
import { type ComponentRef, useEffect, useRef, useState } from "react";
import { Modal, StyleSheet, Text, View } from "react-native";
import { captureRef } from "react-native-view-shot";

import type { SpeciesId } from "@/domain/types";
import { colors, maxScale, spacing, textStyles } from "@/theme";

import BouquetGifStage, { type GifFrame, stageSize } from "./BouquetGifStage";
import { createGifWriter, decodeFrame } from "./encodeGif";

// 360 x 504 px: sharp in a message bubble, and about 1 MB.
const gifWidth = 360;
const gifHeight = Math.round((gifWidth * stageSize.height) / stageSize.width);

type Step = GifFrame & { delayMs: number };

const ramp = (count: number, make: (t: number) => Step) =>
  Array.from({ length: count }, (_, index) => make((index + 1) / count));

// About 1.8 seconds of motion, then the finished bouquet holds for 3 seconds and loops.
const steps: Step[] = [
  { reveal: 0, note: 0, delayMs: 500 },
  ...ramp(12, (t) => ({ reveal: t, note: 0, delayMs: 90 })),
  ...ramp(5, (t) => ({ reveal: 1, note: 1 - (1 - t) ** 2, delayMs: 70 })),
];
const holdMs = 3000;

export type GifContent = {
  species: SpeciesId[];
  title: string;
  recipient: string | null;
  note: string;
  signer: string;
};

type GifMakerProps = {
  /** What to draw. Null hides the maker. A new object makes a new GIF. */
  content: GifContent | null;
  onDone: (uri: string) => void;
  onError: (message: string) => void;
};

/** Waits until React has drawn the last state change on screen. */
const nextPaint = () =>
  new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));

/** Lets the "Making your bouquet" screen update between slow steps. */
const breathe = () => new Promise<void>((resolve) => setTimeout(resolve, 0));

/**
 * Makes the bouquet GIF: plays the animation on screen one frame at a time,
 * snapshots each frame, and encodes them into a looping GIF in the cache folder.
 * Runs in Expo Go: the snapshot is react-native-view-shot, the encoding plain JS.
 */
const GifMaker = ({ content, onDone, onError }: GifMakerProps) => {
  const stage = useRef<ComponentRef<typeof View>>(null);
  const [frame, setFrame] = useState<GifFrame>({ reveal: 1, note: 1 });
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!content) {
      return;
    }

    let canceled = false;

    const snapshot = async () => {
      await nextPaint();
      const uri = await captureRef(stage, { format: "jpg", quality: 0.92, result: "tmpfile", width: gifWidth, height: gifHeight });
      const file = new File(uri);
      const bytes = await file.bytes();

      file.delete();

      return decodeFrame(bytes, gifWidth, gifHeight);
    };

    const make = async () => {
      try {
        setProgress(0);
        // The finished frame first: it has every color, so the palette comes from it.
        setFrame({ reveal: 1, note: 1 });
        // Give the flower images a moment to load before the first snapshot.
        await new Promise((resolve) => setTimeout(resolve, 250));
        const last = await snapshot();
        const writer = createGifWriter(last);

        for (const [index, step] of steps.entries()) {
          if (canceled) {
            return;
          }

          setFrame(step);
          const pixels = await snapshot();

          writer.add(pixels, step.delayMs);
          setProgress((index + 1) / (steps.length + 1));
          await breathe();
        }

        writer.add(last, holdMs);
        const gif = new File(Paths.cache, `bouquet-${Date.now()}.gif`);

        gif.create({ overwrite: true });
        gif.write(writer.finish());

        if (!canceled) {
          onDone(gif.uri);
        }
      } catch {
        if (!canceled) {
          onError("The bouquet GIF didn’t come out. Try again.");
        }
      }
    };

    void make();

    return () => {
      canceled = true;
    };
    // Only a new `content` starts a new GIF; the callbacks may change on every render.
  }, [content]);

  return (
    <Modal visible={content !== null} transparent animationType="fade" statusBarTranslucent>
      <View style={styles.backdrop}>
        <View style={styles.frame} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
          {content && <BouquetGifStage ref={stage} frame={frame} {...content} />}
        </View>
        <Text
          maxFontSizeMultiplier={maxScale.title}
          accessibilityRole="progressbar"
          accessibilityLiveRegion="polite"
          accessibilityValue={{ min: 0, max: 100, now: Math.round(progress * 100) }}
          style={styles.label}
        >
          Making your bouquet
        </Text>
        <View style={styles.track}>
          <View style={[styles.bar, { width: `${Math.round(progress * 100)}%` }]} />
        </View>
      </View>
    </Modal>
  );
};

export default GifMaker;

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: spacing.screenGutter,
    backgroundColor: colors.scrim,
  },
  frame: {
    borderRadius: 14,
    overflow: "hidden",
  },
  label: {
    ...textStyles.body,
    marginTop: spacing.lg,
    color: colors.cream,
  },
  track: {
    width: stageSize.width,
    height: 4,
    marginTop: spacing.sm,
    borderRadius: 2,
    overflow: "hidden",
    backgroundColor: colors.onCameraFaint,
  },
  bar: {
    height: 4,
    backgroundColor: colors.cream,
  },
});
