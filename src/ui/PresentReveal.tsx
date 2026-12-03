import { Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import Svg, { Path } from "react-native-svg";

import type { SpeciesId } from "@/domain/types";
import { colors, spacing, textStyles } from "@/theme";

import MonoLabel from "./MonoLabel";
import NoteCard from "./NoteCard";
import NoteTag from "./NoteTag";
import TapHint from "./TapHint";
import WrappedBouquet, { bouquetDesignWidth, bouquetLayout } from "./WrappedBouquet";

type PresentRevealProps = {
  /** "This week's bouquet, Nov 22" */
  label: string;
  species: SpeciesId[];
  noteTeaser: string;
  /** "From Etch, Nov 22" */
  noteHeading: string;
  noteBody: string;
  /** Who signed the note. Default "Etch". */
  noteSigner?: string;
  noteOpen: boolean;
  onOpenNote: () => void;
  onFoldNote: () => void;
  onSeeFlowers: () => void;
  /** False: a bouquet with no note. No string, no tag. Default true. */
  hasNote?: boolean;
};

// Room between the bouquet and the note, where the string hangs.
const stringDrop = 36;
// Height of everything else on the screen (header, label, string, note), so the
// bouquet shrinks on short phones and the note stays in view.
const chromeHeight = 300;

/**
 * The opened weekly present (3.12): the wrapped bouquet, with Etch's note hanging
 * from the ribbon on a string. Tap the bouquet to see the sketches; tap the note to
 * unfold it (3.12b), over the faded bouquet.
 */
const PresentReveal = ({
  label,
  species,
  noteTeaser,
  noteSigner = "Etch",
  noteHeading,
  noteBody,
  noteOpen,
  onOpenNote,
  onFoldNote,
  onSeeFlowers,
  hasNote = true,
}: PresentRevealProps) => {
  const { width, height } = useWindowDimensions();
  const layout = bouquetLayout(species.length);
  const fitHeight = ((height - chromeHeight) * bouquetDesignWidth) / layout.height;
  const bouquetWidth = Math.min(width, bouquetDesignWidth, fitHeight);
  const scale = bouquetWidth / bouquetDesignWidth;
  const bouquetHeight = layout.height * scale;
  // The bouquet is centered, so its x = 195 is the screen's center.
  const tipX = width / 2 + (layout.tailTip.x - bouquetDesignWidth / 2) * scale;
  const tipY = layout.tailTip.y * scale;
  const center = width / 2;
  const stringEnd = bouquetHeight + stringDrop + 6;

  return (
    <View style={styles.root}>
      <MonoLabel style={styles.label}>{label}</MonoLabel>

      <View style={[styles.stage, noteOpen && styles.faded]} pointerEvents={noteOpen ? "none" : "auto"}>
        {/* The string, from the tip of the ribbon's tail down to the note. */}
        {hasNote && (
        <Svg width={width} height={stringEnd} style={styles.string} pointerEvents="none">
          <Path
            d={`M${tipX} ${tipY} C ${tipX + 10} ${tipY + 24}, ${center + 30} ${stringEnd - 24}, ${center + 20} ${stringEnd}`}
            fill="none"
            stroke={colors.inkMuted}
            strokeWidth={1.2}
            strokeDasharray="3 3"
          />
        </Svg>
        )}

        <Pressable
          onPress={onSeeFlowers}
          accessibilityRole="button"
          accessibilityLabel="View the sketches in this bouquet"
          style={({ pressed }) => pressed && styles.pressed}
        >
          <WrappedBouquet species={species} width={bouquetWidth} />
        </Pressable>
        {!noteOpen && (
          <View style={styles.hint} pointerEvents="none">
            <TapHint label="Tap to view sketches" />
          </View>
        )}

        {hasNote && (
          <View style={styles.tag}>
            <NoteTag teaser={noteTeaser} signer={noteSigner} onPress={onOpenNote} />
          </View>
        )}
      </View>

      {hasNote && noteOpen && (
        <View style={styles.note}>
          <NoteCard heading={noteHeading} body={noteBody} signer={noteSigner} onFold={onFoldNote} />
          <Text style={styles.foldHint}>Tap the note to fold it back</Text>
        </View>
      )}
    </View>
  );
};

export default PresentReveal;

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  label: {
    alignSelf: "center",
    marginTop: spacing.xs,
  },
  stage: {
    alignItems: "center",
    marginTop: spacing.lg,
  },
  faded: {
    opacity: 0.25,
  },
  pressed: {
    opacity: 0.9,
  },
  string: {
    position: "absolute",
    left: 0,
    top: 0,
  },
  hint: {
    position: "absolute",
    top: -spacing.xs,
    left: 0,
    right: 0,
    alignItems: "center",
  },
  tag: {
    marginTop: stringDrop,
    paddingHorizontal: spacing.screenGutter,
  },
  note: {
    position: "absolute",
    left: 34,
    right: 34,
    top: 60,
  },
  foldHint: {
    ...textStyles.caption,
    marginTop: spacing.md,
    textAlign: "center",
    color: colors.inkMuted,
  },
});
