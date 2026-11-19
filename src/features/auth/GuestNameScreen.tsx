import { useRouter } from "expo-router";

import { useAuth } from "@/state/AuthProvider";
import BackLink from "@/ui/BackLink";

import NameStep from "./components/NameStep";

/** A.1b: a guest picks a name, then Etch makes the guest account. */
const GuestNameScreen = () => {
  const router = useRouter();
  const { startAsGuest } = useAuth();

  return (
    <NameStep
      guest
      header={<BackLink label="Back" onPress={() => router.back()} />}
      footnote="Create an account anytime in Settings"
      onSubmit={startAsGuest}
    />
  );
};

export default GuestNameScreen;
