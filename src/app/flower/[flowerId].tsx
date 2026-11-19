import { useLocalSearchParams } from "expo-router";

import { toFlowerId } from "@/domain/types";
import FlowerDetailScreen from "@/features/flowers/FlowerDetailScreen";

const FlowerDetailRoute = () => {
  const { flowerId } = useLocalSearchParams<{ flowerId: string }>();

  return <FlowerDetailScreen flowerId={toFlowerId(flowerId)} />;
};

export default FlowerDetailRoute;
