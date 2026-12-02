import type { ComponentRef, Ref } from "react";
import { StyleSheet, Text, View } from "react-native";

import type { SpeciesId } from "@/domain/types";
import CrimpEdge, { noteEdge } from "@/ui/CrimpEdge";
import WrappedBouquet from "@/ui/WrappedBouquet";
import { colors, fonts, spacing } from "@/theme";

/** The GIF’s size on screen, in points. GifMaker captures it at 360 x 504 px. */
export const stageSize = { width: 300, height: 420 } as const;

export type GifFrame = {
  /** Flowers blooming in, 0 to 1. */
  reveal: number;
  /** The note sliding up, 0 to 1. */
  note: number;
};

type BouquetGifStageProps = {
  frame: GifFrame;
  species: SpeciesId[];
  title: string;
  /** "For Maya". Null for a bouquet with no one named. */
  recipient: string | null;
  note: string;
  signer: string;
  /** The view GifMaker snapshots. */
  ref?: Ref<ComponentRef<typeof View>>;
};

/**
 * One frame of the bouquet GIF a friend gets in Messages: the title, the wrapped
 * bouquet filling with flowers, then the note. Flat colors, so the GIF's 256-color
 * palette keeps it clean. Drawn on screen while it is captured, frame by frame.
 */
const BouquetGifStage = ({ frame, species, title, recipient, note, signer, ref }: BouquetGifStageProps) => {
  const hasNote = note.trim().length > 0;

  return (
    // `collapsable={false}` keeps the view on Android, so it can be captured.
    <View ref={ref} collapsable={false} style={styles.root}>
      <View style={styles.header}>
        <Text style={styles.recipient} numberOfLines={1}>
          {recipient ? `For ${recipient}` : "A bouquet for you"}
        </Text>
        <Text style={styles.wordmark}>etch</Text>
      </View>
      <Text style={styles.title} numberOfLines={2}>
        {title}
      </Text>

      <View style={styles.bouquet}>
        <WrappedBouquet species={species} width={210} still cropTails reveal={frame.reveal} />
      </View>

      <View
        style={[
          styles.note,
          !hasNote && styles.noteSmall,
          {
            opacity: frame.note,
            transform: [{ translateY: (1 - frame.note) * 70 }, { rotate: `${(1 - frame.note) * 4 - 1.5}deg` }],
          },
        ]}
      >
        <CrimpEdge color={colors.card} {...noteEdge} />
        <View style={styles.paper}>
          {hasNote && (
            <Text style={styles.noteText} numberOfLines={4}>
              {note.trim()}
            </Text>
          )}
          <Text style={styles.sign} numberOfLines={1}>{`— ${signer}`}</Text>
        </View>
      </View>
    </View>
  );
};

export default BouquetGifStage;

// Fixed sizes, not the app's text styles: the GIF is a picture, so it must not
// grow with the sender's text size setting.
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
    gap: spacing.sm,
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
  title: {
    marginTop: 4,
    fontFamily: fonts.serif,
    fontSize: 25,
    lineHeight: 29,
    color: colors.ink,
  },
  bouquet: {
    alignItems: "center",
    marginTop: 6,
  },
  note: {
    position: "absolute",
    left: 26,
    right: 26,
    bottom: 18,
    shadowColor: colors.shadow,
    shadowOpacity: 0.18,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  noteSmall: {
    left: 120,
  },
  paper: {
    paddingTop: 12,
    paddingHorizontal: 16,
    paddingBottom: 14,
    gap: 6,
    backgroundColor: colors.card,
  },
  noteText: {
    fontFamily: fonts.serif,
    fontSize: 17,
    lineHeight: 22,
    color: colors.ink,
  },
  sign: {
    fontFamily: fonts.serif,
    fontSize: 15,
    color: colors.inkSoft,
  },
});
