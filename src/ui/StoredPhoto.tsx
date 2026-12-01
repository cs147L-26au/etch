import { ActivityIndicator, Image, type ImageStyle, StyleSheet, Text, View, type StyleProp } from "react-native";

import type { Photo } from "@/domain/types";
import usePhotoSource from "@/state/usePhotoSource";
import { colors, textStyles } from "@/theme";

type StoredPhotoProps = {
  photo: Photo;
  style?: StyleProp<ImageStyle>;
  accessibilityLabel?: string;
};

/** A flower photo from storage, with loading and error states. */
const StoredPhoto = ({ photo, style, accessibilityLabel }: StoredPhotoProps) => {
  const { source, failed } = usePhotoSource(photo);

  if (!source) {
    return (
      <View
        style={[styles.placeholder, style]}
        accessible={accessibilityLabel !== undefined}
        accessibilityLabel={failed ? `${accessibilityLabel ?? "Photo"}: could not load` : accessibilityLabel}
      >
        {failed ? (
          <Text style={styles.failed}>Photo did not load</Text>
        ) : (
          <ActivityIndicator color={colors.inkMuted} />
        )}
      </View>
    );
  }

  return (
    <Image
      source={source}
      resizeMode="cover"
      accessible={accessibilityLabel !== undefined}
      accessibilityRole={accessibilityLabel ? "image" : undefined}
      accessibilityLabel={accessibilityLabel}
      style={style}
    />
  );
};

export default StoredPhoto;

const styles = StyleSheet.create({
  placeholder: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.mapLand,
  },
  failed: {
    ...textStyles.caption,
    color: colors.inkMuted,
    textAlign: "center",
  },
});
