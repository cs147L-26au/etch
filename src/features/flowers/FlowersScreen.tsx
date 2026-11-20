import { useIsFocused, useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { localDateOf } from "@/domain/dates";
import { isGrowing } from "@/domain/flowerLifecycle";
import type { Flower, FlowerId } from "@/domain/types";
import { useFlowers } from "@/state/FlowersProvider";
import { useTodaySeedPacket } from "@/state/SeedPacketProvider";
import { formatDayHeading } from "@/ui/format";
import GlowBackground from "@/ui/GlowBackground";
import { LockIcon } from "@/ui/icons";
import PillButton from "@/ui/PillButton";
import SegmentedControl from "@/ui/SegmentedControl";
import StatusMessage from "@/ui/StatusMessage";
import { colors, spacing, textStyles } from "@/theme";

import FlowerMap from "@/ui/map/FlowerMap";

import EmptyFlowers from "./components/EmptyFlowers";
import FlowerList from "./components/FlowerList";
import GrowingFlowerSheet from "./components/GrowingFlowerSheet";
import LocationOffCard from "./components/LocationOffCard";
import OverlayCard from "./components/OverlayCard";
import PlantedToast from "./components/PlantedToast";
import { bloomTiming, growthProgress } from "./growth";
import useFlowerCategories from "./useFlowerCategories";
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

const headerHeight = 112;
// Room the "Plant sketch" button takes at the bottom of the screen, with its margin.
const plantButtonSpace = 80;

/** The "Sketches" tab: the user's flowers on a map or in a list (2.7 to 2.9). */
const FlowersScreen = ({ plantedFlowerId, focusFlowerId }: FlowersScreenProps) => {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { flowers, loading, error, reload } = useFlowers();
  const { today, seeds } = useTodaySeedPacket();
  const [view, setView] = useState<FlowersView>("map");
  const [toastFor, setToastFor] = useState<FlowerId | null>(plantedFlowerId);
  const [growingSheetFlower, setGrowingSheetFlower] = useState<Flower | null>(null);
  const sections = useFlowerSections(flowers, today);
  const categories = useFlowerCategories(flowers);
  const growingCount = flowers.filter(isGrowing).length;
  const isEmpty = !loading && !error && flowers.length === 0;
  const focused = useIsFocused();
  const mapLocation = useMapLocation(focused && view === "map");
  const locationOff = mapLocation.permission.status === "denied";
  // On the map, the location card comes first. It keeps "Plant sketch" so the user can still plant.
  const showEmptyCard = isEmpty && (view === "list" || !locationOff);

  useEffect(() => {
    setToastFor(plantedFlowerId);
  }, [plantedFlowerId]);

  useEffect(() => {
    if (focusFlowerId || plantedFlowerId) {
      setView("map");
    }
  }, [focusFlowerId, plantedFlowerId]);

  const hideToast = useCallback(() => setToastFor(null), []);

  // "Plant sketch" uses today's first seed that has no flower yet.
  const nextSeedId = useMemo(() => {
    const planted = new Set(flowers.map((flower) => flower.seedId));

    return seeds.find((seed) => !planted.has(seed.id))?.id ?? null;
  }, [flowers, seeds]);

  const openFlower = (flower: Flower) =>
    router.push({ pathname: "/flower/[flowerId]", params: { flowerId: flower.id } });

  const onPressMapFlower = (flower: Flower) =>
    isGrowing(flower) ? setGrowingSheetFlower(flower) : openFlower(flower);

  const topInset = insets.top + headerHeight;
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
          categories={categories}
          onPressFlower={openFlower}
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
          onPressFlower={onPressMapFlower}
          edgePadding={{ top: topInset, bottom: 0 }}
          userCoordinate={mapLocation.userCoordinate}
        />
        {locationOff ? (
          <OverlayCard contentInset={overlayInset}>
            <LocationOffCard
              canAskAgain={mapLocation.permission.canAskAgain}
              onTurnOn={() => void mapLocation.permission.request()}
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

  const sheetTiming = growingSheetFlower ? bloomTiming(growingSheetFlower, today) : null;

  return (
    <View style={styles.root}>
      <GlowBackground />
      <View style={styles.content}>{renderContent()}</View>

      <View style={[styles.header, { paddingTop: insets.top + spacing.xs }]} pointerEvents="box-none">
        <View style={styles.titleRow}>
          <Text accessibilityRole="header" style={styles.title}>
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
          growingCount > 0 && (
            <View style={styles.statusRow}>
              <LockIcon size={14} />
              <Text style={styles.status}>
                {`${growingCount} growing. They bloom in your weekly present.`}
              </Text>
            </View>
          )
        )}
      </View>

      {!showEmptyCard && (
        <View style={styles.plant}>
          <PillButton
            label="Plant sketch"
            onPress={plantFlower}
            accessibilityHint="Opens the camera"
          />
        </View>
      )}

      <GrowingFlowerSheet
        visible={growingSheetFlower !== null}
        placeName={growingSheetFlower?.placeName ?? "This flower"}
        plantedLabel={
          growingSheetFlower
            ? `Planted ${formatDayHeading(localDateOf(growingSheetFlower.plantedAt), today).toLowerCase()}`
            : ""
        }
        bloomWeekday={sheetTiming?.weekday ?? ""}
        progress={growingSheetFlower ? growthProgress(growingSheetFlower, today) : 0}
        onDismiss={() => setGrowingSheetFlower(null)}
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
  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: {
    ...textStyles.screenTitle,
    color: colors.ink,
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    marginTop: spacing.sm,
  },
  status: {
    ...textStyles.bodySmall,
    flexShrink: 1,
    color: colors.ink,
  },
  toast: {
    marginTop: spacing.sm,
  },
  plant: {
    position: "absolute",
    right: 20,
    bottom: spacing.md,
  },
});
