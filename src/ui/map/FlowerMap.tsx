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
  /** The blue dot. Off when the user turned off "Save sketch locations". */
  showsUserLocation?: boolean;
};

type PlacedFlower = { flower: Flower; coordinate: Coordinates };

// Marker size follows the zoom: about 56 pt at street level, smaller when zoomed out,
// larger when zoomed in, within limits so pins stay tappable and do not cover the map.
const markerSize = { atReferenceZoom: 56, referenceZoom: 14, growthPerZoom: 0.4, min: 24, max: 96, step: 4 };

const markerSizeFor = (region: Region) => {
  const zoom = Math.log2(360 / region.longitudeDelta);
  const size =
    markerSize.atReferenceZoom * 2 ** ((zoom - markerSize.referenceZoom) * markerSize.growthPerZoom);
  const clamped = Math.min(markerSize.max, Math.max(markerSize.min, size));

  // Steps, so markers redraw a few times during a pinch instead of on every frame.
  return Math.round(clamped / markerSize.step) * markerSize.step;
};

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
  showsUserLocation = true,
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

  const [size, setSize] = useState(() => markerSizeFor(initialRegion));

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
      showsUserLocation={showsUserLocation}
      showsPointsOfInterests={false}
      toolbarEnabled={false}
      mapPadding={{ top: edgePadding.top, bottom: edgePadding.bottom, left: 0, right: 0 }}
      accessibilityLabel="Map of your flowers"
      onRegionChange={(region) => setSize(markerSizeFor(region))}
    >
      {placed.map(({ flower, coordinate }) => (
        <FlowerMarker
          // A new marker for each size. Apple Maps keeps a marker's first frame size, so a
          // marker that grows in place drifts right and down off its coordinate.
          key={`${flower.id}-${size}`}
          flower={flower}
          coordinate={coordinate}
          size={size}
          justPlanted={flower.id === justPlantedFlowerId}
          onPress={() => onPressFlower(flower)}
        />
      ))}
    </MapView>
  );
};

export default FlowerMap;
