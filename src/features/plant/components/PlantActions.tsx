import { Pressable, StyleSheet, View } from "react-native";

import { ChevronRightIcon, PhotoLibraryIcon } from "@/ui/icons";
import PillButton from "@/ui/PillButton";
import { colors, minTouchTarget } from "@/theme";

type CaptureControlsProps = {
  mode: "capture";
  shutterLabel: string;
  capturing: boolean;
  onShutter: () => void;
  onPickFromLibrary: () => void;
};

type PlantControlsProps = {
  mode: "plant";
  planting: boolean;
  onRetakeBoth: () => void;
  onPlant: () => void;
};

type PlantActionsProps = CaptureControlsProps | PlantControlsProps;

/** The bottom controls: shutter + library while shooting, then "Retake both" + "Plant sketch". */
const PlantActions = (props: PlantActionsProps) => {
  if (props.mode === "plant") {
    return (
      <View style={styles.row}>
        <PillButton
          label="Retake both"
          variant="outlineLight"
          onPress={props.onRetakeBoth}
          disabled={props.planting}
          style={styles.retakeBoth}
        />
        <PillButton
          label="Plant sketch"
          variant="light"
          onPress={props.onPlant}
          busy={props.planting}
          icon={<ChevronRightIcon color={colors.ink} />}
          iconPosition="end"
          style={styles.plant}
        />
      </View>
    );
  }

  return (
    <View style={styles.captureRow}>
      <Pressable
        onPress={props.onPickFromLibrary}
        accessibilityRole="button"
        accessibilityLabel="Choose from library"
        style={styles.library}
      >
        <PhotoLibraryIcon />
      </Pressable>
      <Pressable
        onPress={props.onShutter}
        disabled={props.capturing}
        accessibilityRole="button"
        accessibilityLabel={props.shutterLabel}
        accessibilityState={{ busy: props.capturing }}
        style={({ pressed }) => [styles.shutter, (pressed || props.capturing) && styles.shutterPressed]}
      >
        <View style={styles.shutterInner} />
      </Pressable>
      <View style={styles.library} />
    </View>
  );
};

export default PlantActions;

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    gap: 12,
  },
  retakeBoth: {
    flex: 42,
  },
  plant: {
    flex: 58,
  },
  captureRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  library: {
    width: 52,
    height: 52,
    minWidth: minTouchTarget,
    borderRadius: 26,
    alignItems: "center",
    justifyContent: "center",
  },
  shutter: {
    width: 76,
    height: 76,
    borderRadius: 38,
    borderWidth: 4,
    borderColor: colors.onCamera,
    padding: 5,
  },
  shutterPressed: {
    opacity: 0.7,
  },
  shutterInner: {
    flex: 1,
    borderRadius: 30,
    backgroundColor: colors.onCamera,
  },
});
