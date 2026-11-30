import { Pressable, StyleSheet, Text, View } from "react-native";

import CrimpEdge, { noteEdge } from "@/ui/CrimpEdge";
import MonoLabel from "@/ui/MonoLabel";
import { colors, maxScale, paperShadow, textStyles } from "@/theme";

type NoteTagProps = {
  /** "Good job this week! You drew 4 pieces." */
  teaser: string;
  /** Who signed it: "Etch" (weekly presents) or "you" (a bouquet you made). */
  signer?: string;
  onPress: () => void;
};

/**
 * Etch's note, hanging under the bouquet on a string from the bow (3.12).
 * Tapping it unfolds the full note (3.12b).
 */
const NoteTag = ({ teaser, signer = "Etch", onPress }: NoteTagProps) => (
  <Pressable
    onPress={onPress}
    accessibilityRole="button"
    accessibilityLabel={`Note from ${signer}: ${teaser}`}
    accessibilityHint="Opens the note"
    style={({ pressed }) => [styles.root, pressed && styles.pressed]}
  >
    <CrimpEdge color={colors.noteTag} {...noteEdge} />
    <View style={styles.paper}>
      <Text maxFontSizeMultiplier={maxScale.title} style={styles.teaser}>
        {teaser}
      </Text>
      <MonoLabel size="small" style={styles.sign}>
        {`— ${signer}, tap to read`}
      </MonoLabel>
    </View>
  </Pressable>
);

export default NoteTag;

const styles = StyleSheet.create({
  root: {
    ...paperShadow,
    shadowOpacity: 0.14,
    width: 280,
    maxWidth: "100%",
    transform: [{ rotate: "-1.5deg" }],
  },
  paper: {
    paddingTop: 12,
    paddingBottom: 14,
    paddingHorizontal: 16,
    backgroundColor: colors.noteTag,
  },
  pressed: {
    opacity: 0.8,
  },
  teaser: {
    ...textStyles.body,
    color: colors.ink,
  },
  sign: {
    marginTop: 8,
  },
});
