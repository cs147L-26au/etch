import { useEffect, useMemo, useRef, useState } from "react";
import { StyleSheet } from "react-native";
import MapView, { type Region } from "react-native-maps";

import type { Coordinates, Flower, FlowerId } from "@/domain/types";

import FlowerMarker from "./FlowerMarker";

type FlowerMapProps = {
  flowers: Flower[];
  focusFlowerId: FlowerId | null;
  justPlantedFlowerId: FlowerId | null;
  onPressFlower: (flower: Flower) => void;
  /** Space taken by overlays at the top and bottom, so pins stay visible. */
  edgePadding: { top: number; bottom: number };
  /** Where the user is. The map centers here when no flower has a place yet. */
  userCoordinate?: Coordinates | null;
};

type PlacedFlower = { flower: Flower; coordinate: Coordinates };

// Stanford campus, where the team and testers are. Used when no flower has a
// place yet and the app does not know where the user is.
const fallbackRegion: Region = {
  latitude: 37.4275,
  longitude: -122.1697,
  latitudeDelta: 0.04,
  longitudeDelta: 0.04,
};

const regionAround = (coordinate: Coordinates): Region => ({
  ...coordinate,
  latitudeDelta: 0.02,
  longitudeDelta: 0.02,
});

/** The Sketches map (2.7, 2.8). Flowers without a place are left out. */
const FlowerMap = ({
  flowers,
  focusFlowerId,
  justPlantedFlowerId,
  onPressFlower,
  edgePadding,
  userCoordinate = null,
}: FlowerMapProps) => {
  const mapRef = useRef<MapView>(null);

  const placed = useMemo(
    () =>
      flowers.flatMap((flower): PlacedFlower[] =>
        flower.coordinates ? [{ flower, coordinate: flower.coordinates }] : [],
      ),
    [flowers],
  );

  // Only the first render uses the initial region; later focus changes animate.
  const [initialRegion] = useState(() => {
    const first = placed.find((item) => item.flower.id === focusFlowerId) ?? placed[0];

    if (first) {
      return regionAround(first.coordinate);
    }

    return userCoordinate ? regionAround(userCoordinate) : fallbackRegion;
  });

  // The user's position often arrives after the map. With no flowers to show, go there.
  const hasPlacedFlowers = placed.length > 0;
  const userLatitude = userCoordinate?.latitude;
  const userLongitude = userCoordinate?.longitude;

  useEffect(() => {
    if (!hasPlacedFlowers && userLatitude !== undefined && userLongitude !== undefined) {
      mapRef.current?.animateToRegion(
        regionAround({ latitude: userLatitude, longitude: userLongitude }),
        450,
      );
    }
  }, [hasPlacedFlowers, userLatitude, userLongitude]);

  useEffect(() => {
    const target = placed.find((item) => item.flower.id === focusFlowerId);

    if (target) {
      mapRef.current?.animateToRegion(regionAround(target.coordinate), 450);
    }
  }, [focusFlowerId, placed]);

  return (
    <MapView
      ref={mapRef}
      style={StyleSheet.absoluteFill}
      initialRegion={initialRegion}
      mapType="mutedStandard"
      userInterfaceStyle="light"
      showsUserLocation
      showsPointsOfInterests={false}
      toolbarEnabled={false}
      mapPadding={{ top: edgePadding.top, bottom: edgePadding.bottom, left: 0, right: 0 }}
      accessibilityLabel="Map of your flowers"
    >
      {placed.map(({ flower, coordinate }) => (
        <FlowerMarker
          key={flower.id}
          flower={flower}
          coordinate={coordinate}
          justPlanted={flower.id === justPlantedFlowerId}
          onPress={() => onPressFlower(flower)}
        />
      ))}
    </MapView>
  );
};

export default FlowerMap;
