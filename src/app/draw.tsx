import { useLocalSearchParams } from "expo-router";

import { toSeedId } from "@/domain/types";
import DrawScreen from "@/features/plant/DrawScreen";

const DrawRoute = () => {
  const { seedId } = useLocalSearchParams<{ seedId: string }>();

  return <DrawScreen seedId={toSeedId(seedId)} />;
};

export default DrawRoute;
