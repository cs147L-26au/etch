import { useRouter } from "expo-router";
import { useCallback } from "react";

/** Leaves the composer for the Created list (Cancel, Save draft, View in Bouquets). */
const useCloseCompose = () => {
  const router = useRouter();

  return useCallback(
    () => router.dismissTo({ pathname: "/bouquets", params: { tab: "created" } }),
    [router],
  );
};

export default useCloseCompose;
