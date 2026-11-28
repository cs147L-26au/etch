import { useIsFocused, useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Animated, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { localDateOf, toLocalDate } from "@/domain/dates";
import { isGrowing } from "@/domain/flowerLifecycle";
import type { Flower, FlowerId } from "@/domain/types";
import { useNow } from "@/state/ClockProvider";
import { useFlowers } from "@/state/FlowersProvider";
import { useTodaySeedPacket } from "@/state/SeedPacketProvider";
import { formatDayHeading } from "@/ui/format";
import GlowBackground from "@/ui/GlowBackground";
import { PlusIcon } from "@/ui/icons";
import PillButton from "@/ui/PillButton";
import SegmentedControl from "@/ui/SegmentedControl";
import StatusMessage from "@/ui/StatusMessage";
import useReduceMotion from "@/ui/useReduceMotion";
import { colors, maxScale, spacing, textStyles } from "@/theme";

import FlowerMap from "@/ui/map/FlowerMap";

import EmptyFlowers from "./components/EmptyFlowers";
import FlowerList from "./components/FlowerList";
import GrowingFlowerSheet from "./components/GrowingFlowerSheet";
import LocationOffCard from "./components/LocationOffCard";
import PlacesOffBanner from "./components/PlacesOffBanner";
import OverlayCard from "./components/OverlayCard";
import PlantedToast from "./components/PlantedToast";
import { bloomTiming } from "./growth";
import useFlowerSections from "./useFlowerSections";
import useMapLocation from "./useMapLocation";

type FlowersView = "map" | "list";

type FlowersScreenProps = {
  /** Set right after planting: shows the 2.7 toast and the "Just planted" tag. */
  plantedFlowerId: FlowerId | null;
  /** Set by "Show on map" on the detail screen. */
  focusFlowerId: FlowerId | null;
};

const viewOptions: { value: FlowersView; label: string }[] = [
  { value: "map", label: "Map" },
  { value: "list", label: "List" },
];

// The header's height before it is measured: the title row only.
const headerHeightBeforeLayout = 72;
// Room the "Plant sketch" button takes at the bottom of the screen, with its margin.
const plantButtonSpace = 80;

/** The "Sketches" tab: the user's flowers on a map or in a list (2.7 to 2.9). */
const FlowersScreen = ({ plantedFlowerId, focusFlowerId }: FlowersScreenProps) => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { flowers, loading, error, reload } = useFlowers();
  const { today, seeds } = useTodaySeedPacket();
  // Ticks each minute, so the sheet's progress and "ready" state follow the clock.
  const now = useNow();
  const [view, setView] = useState<FlowersView>("map");
  // The header floats over the content. Its measured height (with the safe area, and the
  // toast or banner when they show) is where the content starts, so there is no gap.
  const [headerHeight, setHeaderHeight] = useState<number | null>(null);
  const reduceMotion = useReduceMotion();
  // Eases the list to its new top when the header changes height (toast or banner).
  const listShift = useRef(new Animated.Value(0)).current;
  const [toastFor, setToastFor] = useState<FlowerId | null>(plantedFlowerId);
  // The sheet keeps its last flower after closing, so its text stays put while it fades out.
  const [growingSheetFlower, setGrowingSheetFlower] = useState<Flower | null>(null);
  const [growingSheetOpen, setGrowingSheetOpen] = useState(false);
  const sections = useFlowerSections(flowers, today);
  const isEmpty = !loading && !error && flowers.length === 0;
  const focused = useIsFocused();
  const mapLocation = useMapLocation(focused && view === "map");
  // "Save sketch locations" off in Settings is the user's choice: a line under the title, the map stays usable.
  // The system permission off: a card, because the map cannot show where the user is.
  const showPlacesBanner = view === "map" && mapLocation.placesOff;
  const permissionOff = !mapLocation.placesOff && mapLocation.permission.status === "denied";
  // On the map, the location card comes first. It keeps "Plant sketch" so the user can still plant.
  const showEmptyCard = isEmpty && (view === "list" || !permissionOff);

  useEffect(() => {
    setToastFor(plantedFlowerId);
  }, [plantedFlowerId]);

  // After planting, show the new flower where it is: on the map if it has a place,
  // otherwise in the list (location was off, so it has no pin).
  const plantedHasPlace = flowers.some(
    (flower) => flower.id === plantedFlowerId && flower.coordinates !== null,
  );

  useEffect(() => {
    if (focusFlowerId) {
      setView("map");
    } else if (plantedFlowerId) {
      setView(plantedHasPlace ? "map" : "list");
    }
  }, [focusFlowerId, plantedFlowerId, plantedHasPlace]);

  // Clear the route param too. Otherwise the toast shows again each time this screen
  // remounts (for example after a reload), because the tab keeps its last params.
  const hideToast = useCallback(() => {
    setToastFor(null);
    router.setParams({ plantedFlowerId: undefined });
  }, [router]);

  // "Plant sketch" uses today's first seed that has no flower yet.
  const nextSeedId = useMemo(() => {
    const planted = new Set(flowers.map((flower) => flower.seedId));

    return seeds.find((seed) => !planted.has(seed.id))?.id ?? null;
  }, [flowers, seeds]);

  const openFlower = (flower: Flower) =>
    router.push({ pathname: "/flower/[flowerId]", params: { flowerId: flower.id } });

  const openGrowingSheet = (flower: Flower) => {
    setGrowingSheetFlower(flower);
    setGrowingSheetOpen(true);
  };

  // A growing flower is locked on the map and in the list: it shows when it blooms instead.
  const onPressFlower = (flower: Flower) =>
    isGrowing(flower) ? openGrowingSheet(flower) : openFlower(flower);

  const topInset = headerHeight ?? insets.top + headerHeightBeforeLayout;
  // The tab bar sits below this screen (not over it), so the screen's bottom edge
  // is already the top of the tab bar on every device. The list leaves room for
  // the "Plant sketch" button; the map keeps no bottom padding so Apple's logo
  // and Legal link sit in the bottom-left corner.
  const listBottomInset = plantButtonSpace;
  const overlayInset = { top: topInset, bottom: plantButtonSpace };
  const plantFlower = () =>
    router.push(nextSeedId ? { pathname: "/plant", params: { seedId: nextSeedId } } : "/plant");

  const renderContent = () => {
    if (loading && flowers.length === 0) {
      return <StatusMessage kind="loading" message="Loading your flowers" />;
    }

    if (error) {
      return <StatusMessage kind="error" message={error} onRetry={reload} />;
    }

    if (view === "list") {
      if (isEmpty) {
        return (
          <OverlayCard contentInset={overlayInset}>
            <EmptyFlowers onPlant={plantFlower} />
          </OverlayCard>
        );
      }

      return (
        <FlowerList
          sections={sections}
          onPressFlower={onPressFlower}
          contentInset={{ top: topInset, bottom: listBottomInset }}
        />
      );
    }

    return (
      <>
        <FlowerMap
          flowers={flowers}
          focusFlowerId={focusFlowerId ?? plantedFlowerId}
          justPlantedFlowerId={plantedFlowerId}
          onPressFlower={onPressFlower}
          edgePadding={{ top: topInset, bottom: 0 }}
          userCoordinate={mapLocation.userCoordinate}
          showsUserLocation={!mapLocation.placesOff}
        />
        {permissionOff ? (
          <OverlayCard contentInset={overlayInset}>
            <LocationOffCard
              canAskAgain={mapLocation.permission.canAskAgain}
              // Shows the system prompt. iOS allows it only once, so after a "Don't Allow" this opens Settings.
              onUpdateSettings={() => void mapLocation.permission.request()}
              onShowList={() => setView("list")}
            />
          </OverlayCard>
        ) : (
          showEmptyCard && (
            <OverlayCard contentInset={overlayInset}>
              <EmptyFlowers onPlant={plantFlower} />
            </OverlayCard>
          )
        )}
      </>
    );
  };

  const sheetTiming = growingSheetFlower ? bloomTiming(growingSheetFlower, now) : null;

  const openPresent = () => {
    setGrowingSheetOpen(false);

    if (sheetTiming) {
      router.push({
        pathname: "/present/[arrivesOn]",
        params: { arrivesOn: toLocalDate(sheetTiming.unlocksAt) },
      });
    }
  };

  return (
    <View style={styles.root}>
      <GlowBackground />
      <Animated.View
        style={[styles.content, view === "list" && { transform: [{ translateY: listShift }] }]}
      >
        {renderContent()}
      </Animated.View>

      <View
        style={[styles.header, { paddingTop: insets.top + spacing.xs }]}
        pointerEvents="box-none"
        onLayout={(event) => {
          const next = event.nativeEvent.layout.height;

          // The toast or banner came or went, so the list's top padding changes at once.
          // Offset the list by the difference, then slide it to its new place. Only the
          // list moves: animating every layout change (LayoutAnimation) crashes the map.
          if (headerHeight !== null && next !== headerHeight && !reduceMotion) {
            listShift.setValue(headerHeight - next);
            Animated.timing(listShift, { toValue: 0, duration: 250, useNativeDriver: true }).start();
          }

          setHeaderHeight(next);
        }}
      >
        <View style={styles.titleRow}>
          <Text maxFontSizeMultiplier={maxScale.display} accessibilityRole="header" style={styles.title}>
            Sketches
          </Text>
          <SegmentedControl
            options={viewOptions}
            value={view}
            onChange={setView}
            accessibilityLabel="View"
          />
        </View>
        {toastFor ? (
          <View style={styles.toast}>
            <PlantedToast onHidden={hideToast} />
          </View>
        ) : (
          showPlacesBanner && (
            <View style={styles.banner}>
              <PlacesOffBanner onTurnOn={() => void mapLocation.setSavePlaces(true)} />
            </View>
          )
        )}
      </View>

      {!showEmptyCard && (
        <View style={styles.plant}>
          <PillButton
            label="Plant sketch"
            icon={<PlusIcon color={colors.cream} />}
            onPress={plantFlower}
            accessibilityHint="Opens the camera"
          />
        </View>
      )}

      <GrowingFlowerSheet
        visible={growingSheetOpen}
        placeName={growingSheetFlower?.placeName ?? "This flower"}
        plantedLabel={
          growingSheetFlower
            ? `Planted ${formatDayHeading(localDateOf(growingSheetFlower.plantedAt), today).toLowerCase()}`
            : ""
        }
        unlockLabel={sheetTiming?.label ?? ""}
        lockedSince={sheetTiming?.lockedSince ?? now}
        unlocksAt={sheetTiming?.unlocksAt ?? now}
        presentReady={sheetTiming?.arrived ?? false}
        onOpenPresent={openPresent}
        onDismiss={() => setGrowingSheetOpen(false)}
      />
    </View>
  );
};

export default FlowersScreen;

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  content: {
    flex: 1,
  },
  header: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    paddingHorizontal: spacing.screenGutter,
    paddingBottom: spacing.sm,
    backgroundColor: colors.frostedPaper,
  },
  // At large text sizes the Map / List switch wraps under the title instead of
  // running off the screen. The header measures itself, so the list follows.
  titleRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    alignItems: "center",
    columnGap: spacing.sm,
    rowGap: spacing.xs,
  },
  title: {
    ...textStyles.screenTitle,
    color: colors.ink,
  },
  toast: {
    marginTop: spacing.sm,
  },
  banner: {
    marginTop: spacing.xxs,
  },
  plant: {
    position: "absolute",
    right: 20,
    bottom: spacing.md,
  },
});
