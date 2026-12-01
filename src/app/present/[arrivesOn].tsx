import { useLocalSearchParams } from "expo-router";

import WeeklyPresentScreen from "@/features/bouquets/WeeklyPresentScreen";

const WeeklyPresentRoute = () => {
  const { arrivesOn } = useLocalSearchParams<{ arrivesOn: string }>();

  return <WeeklyPresentScreen arrivesOn={arrivesOn} />;
};

export default WeeklyPresentRoute;
