import { useLocalSearchParams } from "expo-router";

import { toSeedId } from "@/domain/types";
import DrawItScreen from "@/features/onboarding/DrawItScreen";

const DrawRoute = () => {
  // No seedId: planting without a seed.
  const { seedId } = useLocalSearchParams<{ seedId?: string }>();

  return <DrawItScreen seedId={seedId ? toSeedId(seedId) : null} />;
};

export default DrawRoute;
