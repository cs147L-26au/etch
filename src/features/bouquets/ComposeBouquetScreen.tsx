import { useRouter } from "expo-router";

import BackLink from "@/ui/BackLink";
import PlaceholderScreen from "@/ui/PlaceholderScreen";

/**
 * "Create a bouquet", "Edit bouquet", "Reschedule" and "Send" land here until
 * pick flowers, write a note, preview and send (3.2 to 3.7) are built.
 */
const ComposeBouquetScreen = () => {
  const router = useRouter();

  return (
    <PlaceholderScreen
      header={<BackLink label="Bouquets" onPress={() => router.back()} />}
      title="Make a bouquet"
      message="Picking flowers, writing a note and sending come next."
    />
  );
};

export default ComposeBouquetScreen;
