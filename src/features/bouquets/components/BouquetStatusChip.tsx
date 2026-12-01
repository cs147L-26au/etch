import { StyleSheet, View } from "react-native";

import type { BouquetStatus } from "@/domain/bouquets";
import MonoLabel from "@/ui/MonoLabel";
import { colors, radii } from "@/theme";

type BouquetStatusChipProps = {
  status: BouquetStatus;
  /** "Scheduled, in 19 days". Defaults to the status name. */
  label?: string;
};

/** Scheduled (solid), Draft (dashed), Sent (outlined), as in 3.8. */
const BouquetStatusChip = ({ status, label }: BouquetStatusChipProps) => {
  const text = label ?? { draft: "Draft", scheduled: "Scheduled", sent: "Sent" }[status];

  return (
    <View style={[styles.chip, styles[status]]}>
      <MonoLabel size="small" color={status === "scheduled" ? colors.cream : status === "draft" ? colors.inkMuted : colors.ink}>
        {text}
      </MonoLabel>
    </View>
  );
};

export default BouquetStatusChip;

const styles = StyleSheet.create({
  chip: {
    alignSelf: "flex-start",
    minHeight: 24,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: radii.pill,
    justifyContent: "center",
  },
  scheduled: {
    backgroundColor: colors.ink,
  },
  draft: {
    borderWidth: 1.2,
    borderStyle: "dashed",
    borderColor: colors.inkMuted,
  },
  sent: {
    borderWidth: 1.2,
    borderColor: colors.ink,
  },
});
