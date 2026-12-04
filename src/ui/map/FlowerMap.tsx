import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { type LayoutChangeEvent, Platform, StyleSheet, View } from "react-native";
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

// Flowers keep one size on screen at every zoom, like map pins: zooming in makes them
// smaller next to the map, zooming out makes them larger. Nothing redraws during a pinch.
const flowerSize = 56;

const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
// Web Mercator, the projection Apple Maps uses: north-south distance on screen.
const mercatorY = (latitude: number) => Math.log(Math.tan(Math.PI / 4 + toRadians(latitude) / 2));

/**
 * A coordinate's screen point, worked out from the map's current region. `center` is
 * where the region's center is on screen (it stays put while the map moves). The map
 * is flat and north-up (no rotation or tilt), so this matches the map exactly, and it
 * is instant: asking the map for each point is async and fell behind during a pinch.
 */
const screenPoint = (coordinate: Coordinates, region: Region, mapWidth: number, center: Point): Point => {
  const pointsPerRadian = mapWidth / toRadians(region.longitudeDelta);

  return {
    x: center.x + toRadians(coordinate.longitude - region.longitude) * pointsPerRadian,
    y: center.y - (mercatorY(coordinate.latitude) - mercatorY(region.latitude)) * pointsPerRadian,
  };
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

  // iOS: the art drawn over the map (FlowerPin) follows the map. Each flower's screen
  // point comes from the current region (screenPoint), updated on every frame of a gesture.
  const [region, setRegion] = useState<Region>(initialRegion);
  const latestRegion = useRef(region);
  const [mapWidth, setMapWidth] = useState(0);
  // Where the region's center is on screen. Asked from the map once it is ready and after
  // each gesture, because the top and bottom padding move it off the middle.
  const [center, setCenter] = useState<Point | null>(null);
  // The live position from the map's own blue dot. The flowers sit under a copy of it.
  const [liveUserCoordinate, setLiveUserCoordinate] = useState<Coordinates | null>(null);
  const dotCoordinate = showsUserLocation ? (liveUserCoordinate ?? userCoordinate) : null;

  const measureCenter = useCallback(async (current: Region, width: number) => {
    const map = mapRef.current;

    if (!drawsOverMap || !map) {
      return;
    }

    try {
      // The center, and a point a little east of it: the gap is the map's true scale.
      // Apple Maps can widen the first region to fit the screen before it reports one.
      const [middle, east] = await Promise.all([
        map.pointForCoordinate({ latitude: current.latitude, longitude: current.longitude }),
        map.pointForCoordinate({ latitude: current.latitude, longitude: current.longitude + 0.001 }),
      ]);

      setCenter(middle);

      const pointsPerDegree = (east.x - middle.x) / 0.001;

      // Skip if the map moved meanwhile: its newer region is already in state.
      if (width > 0 && pointsPerDegree > 0 && latestRegion.current === current) {
        const corrected = { ...current, longitudeDelta: width / pointsPerDegree };

        latestRegion.current = corrected;
        setRegion(corrected);
      }
    } catch {
      // The map is not ready yet or is unmounting. The next region change tries again.
    }
  }, []);

  // New top or bottom padding moves the region's center on screen.
  useEffect(() => {
    void measureCenter(latestRegion.current, mapWidth);
  }, [edgePadding.top, edgePadding.bottom, mapWidth, measureCenter]);

  const points = useMemo(() => {
    if (!center || mapWidth === 0) {
      return new Map<FlowerId, Point>();
    }

    return new Map(
      placed.map(({ flower, coordinate }) => [flower.id, screenPoint(coordinate, region, mapWidth, center)] as const),
    );
  }, [placed, region, mapWidth, center]);
  const userPoint =
    dotCoordinate && center && mapWidth > 0 ? screenPoint(dotCoordinate, region, mapWidth, center) : null;

  const onRegionChange = (next: Region) => {
    latestRegion.current = next;
    setRegion(next);
  };

  const onRegionChangeComplete = (next: Region) => {
    onRegionChange(next);
    void measureCenter(next, mapWidth);
  };

  // A new width re-measures through the effect above.
  const onLayout = (event: LayoutChangeEvent) => setMapWidth(event.nativeEvent.layout.width);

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
        onMapReady={() => void measureCenter(latestRegion.current, mapWidth)}
        onLayout={onLayout}
        onRegionChange={onRegionChange}
        onRegionChangeComplete={onRegionChangeComplete}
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
              // A new look (bud to bloom) gets a new frame, so a new marker.
              key={`${flower.id}-${flower.bloomedAt === null ? "bud" : "bloom"}`}
              flower={flower}
              coordinate={coordinate}
              size={flowerSize}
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
                  size={flowerSize}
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
