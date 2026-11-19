import { useLocalSearchParams } from "expo-router";

import { toFlowerId } from "@/domain/types";
import PlantedScreen from "@/features/onboarding/PlantedScreen";

const PlantedRoute = () => {
  const { flowerId } = useLocalSearchParams<{ flowerId: string }>();

  return <PlantedScreen flowerId={toFlowerId(flowerId)} />;
};

export default PlantedRoute;
