import type { ReactNode } from "react";
import { Modal, Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { colors, spacing } from "@/theme";

import CrimpEdge from "./CrimpEdge";

type BottomSheetProps = {
  visible: boolean;
  onDismiss: () => void;
  children: ReactNode;
  /** Read by screen readers when the sheet opens. */
  accessibilityLabel: string;
};

/** A paper sheet that slides up over a dim scrim (2.11 delete confirm). */
const BottomSheet = ({ visible, onDismiss, children, accessibilityLabel }: BottomSheetProps) => {
  const insets = useSafeAreaInsets();

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onDismiss}>
      <View style={styles.root}>
        <Pressable
          style={styles.scrim}
          onPress={onDismiss}
          accessibilityRole="button"
          accessibilityLabel="Close"
        />
        <View accessibilityViewIsModal accessibilityLabel={accessibilityLabel}>
          <CrimpEdge color={colors.card} depth={5} teeth={25} />
          <View style={[styles.sheet, { paddingBottom: insets.bottom + spacing.lg }]}>
            <View style={styles.handle} />
            {children}
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default BottomSheet;

const styles = StyleSheet.create({
  root: {
    flex: 1,
    justifyContent: "flex-end",
  },
  scrim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.scrim,
  },
  sheet: {
    backgroundColor: colors.card,
    paddingTop: spacing.lg,
    paddingHorizontal: spacing.screenGutter,
  },
  handle: {
    alignSelf: "center",
    width: 40,
    height: 4,
    borderRadius: 2,
    marginBottom: 20,
    backgroundColor: colors.hairline,
  },
});
