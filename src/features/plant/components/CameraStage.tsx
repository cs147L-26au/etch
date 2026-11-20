import { CameraView, type PermissionResponse } from "expo-camera";
import type { RefObject } from "react";
import { StyleSheet, Text, View } from "react-native";

import PillButton from "@/ui/PillButton";
import { colors, spacing, textStyles } from "@/theme";

type CameraStageProps = {
  cameraRef: RefObject<CameraView | null>;
  permission: PermissionResponse | null;
  /** Opens the camera explainer, which then shows the system prompt. */
  onTurnOn: () => void;
};

/** The live camera inside the active slot, or the permission request. */
const CameraStage = ({ cameraRef, permission, onTurnOn }: CameraStageProps) => {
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
          ? "Camera is off. Turn it on to snap your drawing, or choose a photo from your library."
          : "Camera access is off. Turn it on in Settings, or choose a photo from your library."}
      </Text>
      {permission.canAskAgain && (
        <PillButton label="Turn on camera" variant="light" size="compact" onPress={onTurnOn} />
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
