import { useLocalSearchParams } from "expo-router";

import { toFlowerId } from "@/domain/types";
import FlowersScreen from "@/features/flowers/FlowersScreen";

const FlowersRoute = () => {
  const { plantedFlowerId, focusFlowerId } = useLocalSearchParams<{
    plantedFlowerId?: string;
    focusFlowerId?: string;
  }>();

  return (
    <FlowersScreen
      plantedFlowerId={plantedFlowerId ? toFlowerId(plantedFlowerId) : null}
      focusFlowerId={focusFlowerId ? toFlowerId(focusFlowerId) : null}
    />
  );
};

export default FlowersRoute;
