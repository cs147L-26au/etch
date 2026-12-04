import { type ComponentRef, type Ref, useRef } from "react";
import { Image, StyleSheet, Text, View } from "react-native";

import { colors, fonts } from "@/theme";

import { stageSize } from "./BouquetGifStage";
import type { FlowerPhotoPair } from "./flowerPhotos";

type FlowerPhotoStageProps = {
  photos: FlowerPhotoPair;
  /** This flower's place in the bouquet, from 1. */
  position: number;
  count: number;
  /** "For Maya". Null for a bouquet with no one named. */
  recipient: string | null;
  /** Called once both photos have loaded (or failed), so the frame can be captured. */
  onReady: () => void;
  /** The view GifMaker snapshots. */
  ref?: Ref<ComponentRef<typeof View>>;
};

/**
 * A frame of the bouquet GIF after the bouquet: one flower's artwork (the drawing)
 * above its inspo photo (the place). Same size and header as BouquetGifStage.
 */
const FlowerPhotoStage = ({ photos, position, count, recipient, onReady, ref }: FlowerPhotoStageProps) => {
  // GifMaker gives each flower its own `key`, so this starts at 2 for every flower.
  const pending = useRef(2);

  const settle = () => {
    pending.current -= 1;

    if (pending.current === 0) {
      onReady();
    }
  };

  return (
    // `collapsable={false}` keeps the view on Android, so it can be captured.
    <View ref={ref} collapsable={false} style={styles.root}>
      <View style={styles.header}>
        <Text style={styles.recipient} numberOfLines={1}>
          {recipient ? `For ${recipient}` : "A bouquet for you"}
        </Text>
        <Text style={styles.wordmark}>etch</Text>
      </View>
      <Text style={styles.count}>{`Flower ${position} of ${count}`}</Text>

      <Text style={styles.label}>The drawing</Text>
      <Image source={{ uri: photos.artworkUri }} style={styles.photo} resizeMode="cover" onLoadEnd={settle} />

      <Text style={styles.label} numberOfLines={1}>
        {photos.placeName ? `What inspired it · ${photos.placeName}` : "What inspired it"}
      </Text>
      <Image source={{ uri: photos.inspoUri }} style={styles.photo} resizeMode="cover" onLoadEnd={settle} />
    </View>
  );
};

export default FlowerPhotoStage;

// Fixed sizes, like BouquetGifStage: the GIF is a picture and must not grow with
// the sender's text size setting.
const styles = StyleSheet.create({
  root: {
    width: stageSize.width,
    height: stageSize.height,
    overflow: "hidden",
    paddingHorizontal: 22,
    paddingTop: 20,
    backgroundColor: colors.cream,
  },
  header: {
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
    gap: 8,
  },
  recipient: {
    flexShrink: 1,
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.inkMuted,
  },
  wordmark: {
    fontFamily: fonts.serif,
    fontSize: 18,
    color: colors.inkMuted,
  },
  count: {
    marginTop: 2,
    fontFamily: fonts.serif,
    fontSize: 20,
    color: colors.ink,
  },
  label: {
    marginTop: 10,
    marginBottom: 5,
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    color: colors.inkMuted,
  },
  photo: {
    width: stageSize.width - 44,
    height: 142,
    borderRadius: 8,
    backgroundColor: colors.card,
  },
});
