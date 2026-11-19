import { StyleSheet, Text, View } from "react-native";
import { Marker } from "react-native-maps";

import { isGrowing, speciesName } from "@/domain/flowerLifecycle";
import type { Coordinates, Flower } from "@/domain/types";
import { GrowingBudIcon } from "@/ui/icons";
import MonoLabel from "@/ui/MonoLabel";
import SpeciesArt from "@/ui/SpeciesArt";
import { colors, paperShadow, textStyles } from "@/theme";

type FlowerMarkerProps = {
  flower: Flower;
  coordinate: Coordinates;
  justPlanted: boolean;
  onPress: () => void;
};

const placeOf = (flower: Flower) => flower.placeName ?? "Unnamed place";

/** A flower on the map: its species art when bloomed, a locked bud while growing (2.8). */
const FlowerMarker = ({ flower, coordinate, justPlanted, onPress }: FlowerMarkerProps) => {
  const growing = isGrowing(flower);
  const label = growing
    ? `${justPlanted ? "Your new flower" : "Growing flower"}, ${placeOf(flower)}, locked`
    : `${speciesName(flower.speciesId)}, ${placeOf(flower)}`;

  return (
    <Marker
      coordinate={coordinate}
      onPress={onPress}
      anchor={{ x: 0.5, y: 1 }}
      tracksViewChanges={justPlanted}
      accessibilityLabel={label}
      accessibilityRole="button"
    >
      <View style={styles.root}>
        {justPlanted && (
          <View style={styles.tag}>
            <MonoLabel size="small">Just planted</MonoLabel>
            <Text style={styles.tagPlace}>{placeOf(flower)}</Text>
          </View>
        )}
        {growing ? <GrowingBudIcon size={40} /> : <SpeciesArt speciesId={flower.speciesId} size={58} />}
        <View style={styles.groundShadow} />
      </View>
    </Marker>
  );
};

export default FlowerMarker;

const styles = StyleSheet.create({
  root: {
    alignItems: "center",
    minWidth: 48,
    minHeight: 48,
    justifyContent: "flex-end",
  },
  tag: {
    ...paperShadow,
    marginBottom: 6,
    paddingVertical: 6,
    paddingHorizontal: 10,
    backgroundColor: colors.card,
    transform: [{ rotate: "-3deg" }],
  },
  tagPlace: {
    ...textStyles.caption,
    color: colors.ink,
  },
  groundShadow: {
    width: 10,
    height: 4,
    borderRadius: 5,
    backgroundColor: colors.hairline,
  },
});
