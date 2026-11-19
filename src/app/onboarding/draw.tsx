import { useLocalSearchParams } from "expo-router";

import { toSeedId } from "@/domain/types";
import DrawItScreen from "@/features/onboarding/DrawItScreen";

const DrawRoute = () => {
  const { seedId } = useLocalSearchParams<{ seedId: string }>();

  return <DrawItScreen seedId={toSeedId(seedId)} />;
};

export default DrawRoute;
