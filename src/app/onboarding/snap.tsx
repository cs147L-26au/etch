import { useLocalSearchParams, useRouter } from "expo-router";

import { toSeedId } from "@/domain/types";
import useFinishTour from "@/features/onboarding/useFinishTour";
import PlantScreen from "@/features/plant/PlantScreen";

// O.4 and O.5: the normal camera screen, as tour step 3.
const SnapRoute = () => {
  const router = useRouter();
  const { seedId } = useLocalSearchParams<{ seedId?: string }>();
  const { finish } = useFinishTour();

  return (
    <PlantScreen
      seedId={seedId ? toSeedId(seedId) : null}
      tour={{ stepLabel: "Step 3 of 5", onSkip: () => void finish() }}
      onPlanted={(flowerId) =>
        router.replace({ pathname: "/onboarding/planted", params: { flowerId } })
      }
    />
  );
};

export default SnapRoute;
