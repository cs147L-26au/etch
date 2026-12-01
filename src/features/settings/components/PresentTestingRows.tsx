import { StyleSheet, Text } from "react-native";

import { formatShortDate, formatTime } from "@/ui/format";
import { colors, spacing, textStyles } from "@/theme";

import SettingsRow from "./SettingsRow";

type PresentTestingRowsProps = {
  now: Date;
  shifted: boolean;
  bloomedCount: number;
  onJumpToJustBefore: () => void;
  onJumpToPresent: () => void;
  onBackToRealTime: () => void;
  onRelockAll: () => void;
  busy: boolean;
  error: string | null;
};

/** Dev-only rows to test the weekly present lock without waiting for Sunday 9:00 am. */
const PresentTestingRows = ({
  now,
  shifted,
  bloomedCount,
  onJumpToJustBefore,
  onJumpToPresent,
  onBackToRealTime,
  onRelockAll,
  busy,
  error,
}: PresentTestingRowsProps) => (
  <>
    <Text style={styles.note}>
      {`App clock: ${formatShortDate(now)}, ${formatTime(now.toISOString())}${shifted ? " (shifted)" : ""}`}
    </Text>
    <SettingsRow
      label="Jump to 15 s before the bouquet opens"
      onPress={onJumpToJustBefore}
      accessibilityHint="Sets the app clock to 15 seconds before next Sunday at 9:00 am"
    />
    <SettingsRow
      label="Jump to when the bouquet opens"
      onPress={onJumpToPresent}
      accessibilityHint="Sets the app clock to next Sunday at 9:00 am"
    />
    {shifted && <SettingsRow label="Back to real time" onPress={onBackToRealTime} />}
    {bloomedCount > 0 && (
      <SettingsRow
        label={`Lock ${bloomedCount} bloomed ${bloomedCount === 1 ? "sketch" : "sketches"} again`}
        onPress={onRelockAll}
        disabled={busy}
      />
    )}
    {error && (
      <Text accessibilityRole="alert" style={styles.error}>
        {error}
      </Text>
    )}
  </>
);

export default PresentTestingRows;

const styles = StyleSheet.create({
  note: {
    ...textStyles.caption,
    marginBottom: spacing.xxs,
    color: colors.inkMuted,
  },
  error: {
    ...textStyles.caption,
    marginTop: spacing.xs,
    color: colors.danger,
  },
});
