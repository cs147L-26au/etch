import { useAuth } from "@/state/AuthProvider";
import HeaderAction from "@/ui/HeaderAction";

import NameStep from "./components/NameStep";

/** After a new email account: the user picks a name (the A.1b layout without the guest card). */
const NameScreen = () => {
  const { account, createProfile, logOut } = useAuth();

  return (
    <NameStep
      guest={false}
      header={
        <HeaderAction
          label="Use another account"
          onPress={() => void logOut()}
          accessibilityHint="Logs out and goes back to the welcome screen"
        />
      }
      footnote={account?.email ? `Signed in as ${account.email}` : undefined}
      onSubmit={createProfile}
    />
  );
};

export default NameScreen;
