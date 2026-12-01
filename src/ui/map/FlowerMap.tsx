import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Platform, StyleSheet, View } from "react-native";
import MapView, { type Point, type Region } from "react-native-maps";

import type { Coordinates, Flower, FlowerId } from "@/domain/types";

import FlowerMarker from "./FlowerMarker";
import FlowerPin from "./FlowerPin";
import UserLocationDot from "./UserLocationDot";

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

// iOS draws the flowers over the map instead of as native markers: Apple Maps with the
// New Architecture places custom markers off their coordinate, more so when zoomed out
// (react-native-maps issue #5918). Android markers are placed correctly.
const drawsOverMap = Platform.OS === "ios";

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

  // Oldest first, so the newest flower is drawn last: on top where flowers overlap.
  const placed = useMemo(
    () =>
      [...flowers]
        .sort((a, b) => a.plantedAt.localeCompare(b.plantedAt))
        .flatMap((flower): PlacedFlower[] =>
          flower.coordinates ? [{ flower, coordinate: flower.coordinates }] : [],
        ),
    [flowers],
  );

  // Only the first render uses the initial region; later focus changes animate.
  const [initialRegion] = useState(() => {
    const first = placed.find((item) => item.flower.id === focusFlowerId) ?? placed.at(-1);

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

  // iOS: each flower's coordinate as a screen point, read from the map itself, so the
  // art drawn over the map (FlowerPin) follows every pan, zoom and rotation.
  const [points, setPoints] = useState<Map<FlowerId, Point>>(new Map());
  const pointsRequest = useRef(0);
  // The live position from the map's own blue dot, and where it is on screen. The
  // flowers sit under a copy of the dot (UserLocationDot).
  const [liveUserCoordinate, setLiveUserCoordinate] = useState<Coordinates | null>(null);
  const [userPoint, setUserPoint] = useState<Point | null>(null);
  const dotCoordinate = showsUserLocation ? (liveUserCoordinate ?? userCoordinate) : null;

  const updatePoints = useCallback(async () => {
    const map = mapRef.current;

    if (!drawsOverMap || !map) {
      return;
    }

    const request = ++pointsRequest.current;

    try {
      const [entries, dot] = await Promise.all([
        Promise.all(
          placed.map(async ({ flower, coordinate }) => [flower.id, await map.pointForCoordinate(coordinate)] as const),
        ),
        dotCoordinate ? map.pointForCoordinate(dotCoordinate) : Promise.resolve(null),
      ]);

      // Answers can arrive out of order during a gesture: keep only the newest.
      if (request === pointsRequest.current) {
        setPoints(new Map(entries));
        setUserPoint(dot);
      }
    } catch {
      // The map is not ready yet or is unmounting. The next region change tries again.
    }
  }, [placed, dotCoordinate]);

  useEffect(() => {
    void updatePoints();
  }, [updatePoints]);

  const onRegionChange = (region: Region) => {
    setSize(markerSizeFor(region));
    void updatePoints();
  };

  return (
    <>
      <MapView
        ref={mapRef}
        style={StyleSheet.absoluteFill}
        initialRegion={initialRegion}
        mapType="mutedStandard"
        userInterfaceStyle="light"
        showsUserLocation={showsUserLocation}
        showsPointsOfInterests={false}
        toolbarEnabled={false}
        // A flat 2D map, north always up: pan and zoom only. No rotating, no 3D tilt.
        rotateEnabled={false}
        pitchEnabled={false}
        showsBuildings={false}
        showsCompass={false}
        mapPadding={{ top: edgePadding.top, bottom: edgePadding.bottom, left: 0, right: 0 }}
        accessibilityLabel="Map of your flowers"
        onMapReady={() => void updatePoints()}
        onLayout={() => void updatePoints()}
        onRegionChange={onRegionChange}
        onRegionChangeComplete={onRegionChange}
        onUserLocationChange={(event) => {
          const coordinate = event.nativeEvent.coordinate;

          if (drawsOverMap && coordinate) {
            setLiveUserCoordinate({ latitude: coordinate.latitude, longitude: coordinate.longitude });
          }
        }}
      >
        {!drawsOverMap &&
          placed.map(({ flower, coordinate }, index) => (
            <FlowerMarker
              zIndex={index}
              // The frame stays one size while zooming (see FlowerMarker), so the marker is not
              // recreated. A new look (bud to bloom) gets a new frame, so a new marker.
              key={`${flower.id}-${flower.bloomedAt === null ? "bud" : "bloom"}`}
              flower={flower}
              coordinate={coordinate}
              size={size}
              maxSize={markerSize.max}
              justPlanted={flower.id === justPlantedFlowerId}
              onPress={() => onPressFlower(flower)}
            />
          ))}
      </MapView>
      {drawsOverMap && (
        // Touches outside the flowers go through to the map.
        <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
          {placed.map(({ flower }) => {
            const point = points.get(flower.id);

            return (
              point && (
                <FlowerPin
                  key={flower.id}
                  flower={flower}
                  point={point}
                  size={size}
                  justPlanted={flower.id === justPlantedFlowerId}
                  onPress={() => onPressFlower(flower)}
                />
              )
            );
          })}
          {userPoint && <UserLocationDot point={userPoint} />}
        </View>
      )}
    </>
  );
};

export default FlowerMap;
