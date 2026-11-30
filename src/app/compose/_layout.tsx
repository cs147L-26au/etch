import { Stack, useGlobalSearchParams } from "expo-router";
import { useState } from "react";

import { toBouquetId } from "@/domain/types";
import ComposeProvider from "@/features/bouquets/compose/ComposeProvider";
import { colors } from "@/theme";

/** The compose steps (3.2 to 3.7) share one draft. `?bouquetId=` edits, sends or reschedules one. */
const ComposeLayout = () => {
  const params = useGlobalSearchParams<{ bouquetId?: string }>();
  // Read once: the draft belongs to the bouquet the composer opened with.
  const [bouquetId] = useState(() => (params.bouquetId ? toBouquetId(params.bouquetId) : null));

  return (
    <ComposeProvider bouquetId={bouquetId}>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.paper } }} />
    </ComposeProvider>
  );
};

export default ComposeLayout;
