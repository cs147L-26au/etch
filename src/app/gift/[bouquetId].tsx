import { useLocalSearchParams } from "expo-router";

import { toBouquetId } from "@/domain/types";
import GiftScreen from "@/features/bouquets/GiftScreen";

const GiftRoute = () => {
  const { bouquetId, mode } = useLocalSearchParams<{ bouquetId: string; mode?: string }>();

  return <GiftScreen bouquetId={toBouquetId(bouquetId)} mode={mode === "home" || mode === "app" ? mode : "auto"} />;
};

export default GiftRoute;
