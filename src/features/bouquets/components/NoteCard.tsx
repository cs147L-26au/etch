import { useEffect, useRef } from "react";
import { Animated, Easing, Pressable, StyleSheet, Text } from "react-native";

import CrimpEdge, { noteEdge } from "@/ui/CrimpEdge";
import MonoLabel from "@/ui/MonoLabel";
import useReduceMotion from "@/ui/useReduceMotion";
import { colors, maxScale, paperShadow, spacing, textStyles } from "@/theme";

type NoteCardProps = {
  /** "From Etch, Nov 22" */
  heading: string;
  body: string;
  /** Who signed it. Default "Etch". */
  signer?: string;
  onFold: () => void;
};

/** The note Etch wrote for the user, unfolded over the bouquet (3.12b). Tap to fold it back. */
const NoteCard = ({ heading, body, signer = "Etch", onFold }: NoteCardProps) => {
  const reduceMotion = useReduceMotion();
  const unfold = useRef(new Animated.Value(reduceMotion ? 1 : 0)).current;

  useEffect(() => {
    if (reduceMotion) {
      unfold.setValue(1);

      return;
    }

    Animated.timing(unfold, {
      toValue: 1,
      duration: 600,
      easing: Easing.bezier(0.2, 0.8, 0.2, 1),
      useNativeDriver: true,
    }).start();
  }, [reduceMotion, unfold]);

  const motion = {
    opacity: unfold,
    transform: [
      { translateY: unfold.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) },
      { rotate: unfold.interpolate({ inputRange: [0, 1], outputRange: ["3deg", "0deg"] }) },
      { scale: unfold.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1] }) },
    ],
  };

  return (
    <Animated.View style={[styles.root, motion]}>
      <Pressable
        onPress={onFold}
        accessibilityRole="button"
        accessibilityLabel={`${heading}. ${body} Signed, ${signer}.`}
        accessibilityHint="Folds the note back"
      >
        <CrimpEdge color={colors.card} {...noteEdge} />
        <Animated.View style={styles.paper}>
          <MonoLabel size="small">{heading}</MonoLabel>
          <Text maxFontSizeMultiplier={maxScale.title} style={styles.body}>
            {body}
          </Text>
          <Text style={styles.sign}>{`— ${signer}`}</Text>
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
};

export default NoteCard;

const styles = StyleSheet.create({
  root: {
    ...paperShadow,
    shadowOpacity: 0.28,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 20 },
  },
  paper: {
    minHeight: 420,
    paddingTop: 30,
    paddingHorizontal: 28,
    paddingBottom: 28,
    backgroundColor: colors.card,
  },
  body: {
    ...textStyles.title,
    marginTop: 22,
    lineHeight: 37,
    color: colors.ink,
  },
  sign: {
    ...textStyles.body,
    marginTop: "auto",
    paddingTop: spacing.lg,
    color: colors.inkSoft,
  },
});
