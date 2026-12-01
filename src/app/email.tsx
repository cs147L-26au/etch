import { useLocalSearchParams } from "expo-router";

import EmailScreen from "@/features/auth/EmailScreen";

// ?mode=logIn opens the log-in form ("Have an account? Log in" on Welcome).
const EmailRoute = () => {
  const { mode } = useLocalSearchParams<{ mode?: string }>();

  return <EmailScreen initialMode={mode === "logIn" ? "logIn" : "create"} />;
};

export default EmailRoute;
