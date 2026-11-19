import { useLocalSearchParams } from "expo-router";

import { toSeedId } from "@/domain/types";
import PlantScreen from "@/features/plant/PlantScreen";

const PlantRoute = () => {
  const { seedId } = useLocalSearchParams<{ seedId?: string }>();

  return <PlantScreen seedId={seedId ? toSeedId(seedId) : null} />;
};

export default PlantRoute;
