import { CameraView, type PermissionResponse } from "expo-camera";
import type { RefObject } from "react";
import { StyleSheet, Text, View } from "react-native";

import PillButton from "@/ui/PillButton";
import { colors, spacing, textStyles } from "@/theme";

type CameraStageProps = {
  cameraRef: RefObject<CameraView | null>;
  permission: PermissionResponse | null;
  onRequestPermission: () => void;
};

/** The live camera inside the active slot, or the permission request. */
const CameraStage = ({ cameraRef, permission, onRequestPermission }: CameraStageProps) => {
  if (permission?.granted) {
    return <CameraView ref={cameraRef} facing="back" style={StyleSheet.absoluteFill} />;
  }

  if (permission === null) {
    return null;
  }

  return (
    <View style={styles.permission}>
      <Text style={styles.message}>
        {permission.canAskAgain
          ? "Etch needs your camera to snap your drawing."
          : "Camera access is off. Turn it on in Settings, or choose a photo from your library."}
      </Text>
      {permission.canAskAgain && (
        <PillButton label="Allow camera" variant="light" size="compact" onPress={onRequestPermission} />
      )}
    </View>
  );
};

export default CameraStage;

const styles = StyleSheet.create({
  permission: {
    ...StyleSheet.absoluteFill,
    zIndex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    padding: spacing.lg,
    backgroundColor: colors.cameraSlotActive,
  },
  message: {
    ...textStyles.body,
    textAlign: "center",
    color: colors.onCamera,
  },
});
