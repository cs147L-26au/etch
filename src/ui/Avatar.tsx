import { Image, StyleSheet, View } from "react-native";

import { colors } from "@/theme";

import { avatarArt } from "./art";

type AvatarProps = {
  /** Outer size in points, ring included. */
  size: number;
};

const ringWidth = 1.5;

/**
 * The artist avatar in a black ring. Every user has the same one (Home header,
 * Settings). Decorative: the control or row around it carries the label.
 */
const Avatar = ({ size }: AvatarProps) => {
  // The picture sits inside the ring, so the ring stays visible on iOS and Android.
  const imageSize = size - ringWidth * 2;

  return (
    <View style={[styles.ring, { width: size, height: size, borderRadius: size / 2 }]}>
      <Image
        source={avatarArt.artist}
        style={[styles.image, { width: imageSize, height: imageSize, borderRadius: imageSize / 2 }]}
        accessible={false}
        accessibilityIgnoresInvertColors
      />
    </View>
  );
};

export default Avatar;

const styles = StyleSheet.create({
  ring: {
    borderWidth: ringWidth,
    borderColor: colors.ink,
    alignItems: "center",
    justifyContent: "center",
  },
  image: {
    backgroundColor: colors.card,
  },
});
