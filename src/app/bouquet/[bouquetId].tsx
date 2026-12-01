import { useLocalSearchParams } from "expo-router";

import { toBouquetId } from "@/domain/types";
import BouquetDetailScreen from "@/features/bouquets/BouquetDetailScreen";

const BouquetDetailRoute = () => {
  const { bouquetId } = useLocalSearchParams<{ bouquetId: string }>();

  return <BouquetDetailScreen bouquetId={toBouquetId(bouquetId)} />;
};

export default BouquetDetailRoute;
