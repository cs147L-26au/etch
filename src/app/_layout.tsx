import { useFonts } from "expo-font";
import { type Href, Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { type ReactNode, useEffect } from "react";
import { StyleSheet, View } from "react-native";

import { backendConfigError } from "@/data";
import AuthProvider, { useAuth } from "@/state/AuthProvider";
import ClockProvider from "@/state/ClockProvider";
import FlowersProvider from "@/state/FlowersProvider";
import PlaceSavingProvider from "@/state/PlaceSavingProvider";
import SeedPacketProvider from "@/state/SeedPacketProvider";
import StatusMessage from "@/ui/StatusMessage";
import { colors, fontAssets } from "@/theme";

// Deep links (for example /flower/<id>) still get the tabs underneath, so Back works.
export const unstable_settings = {
  anchor: "(tabs)",
};

void SplashScreen.preventAutoHideAsync();

/** Loads user data once the user has a profile. */
const DataProviders = ({ children }: { children: ReactNode }) => {
  const { account, profile } = useAuth();
  const userId = account && profile ? account.userId : null;

  return (
    <FlowersProvider userId={userId}>
      <SeedPacketProvider userId={userId}>{children}</SeedPacketProvider>
    </FlowersProvider>
  );
};

// The first screen for each account status. A guard that turns false sends the
// user here. Without it, Expo Router picks the first allowed route file in name
// order, which opened "email" before "welcome".
const entryScreens: Record<"signedOut" | "needsName" | "touring" | "ready", Href> = {
  signedOut: "/welcome",
  needsName: "/name",
  touring: "/onboarding",
  ready: "/",
};

/**
 * The account status picks which screens exist. When a guard turns false,
 * Expo Router leaves those screens and opens the first screen that is allowed.
 */
const RootStack = ({ fontsReady }: { fontsReady: boolean }) => {
  const { status, error, retry } = useAuth();
  const ready = fontsReady && status !== "loading";

  useEffect(() => {
    if (ready) {
      void SplashScreen.hideAsync();
    }
  }, [ready]);

  if (!ready) {
    return null;
  }

  if (status === "error") {
    return (
      <View style={styles.error}>
        <StatusMessage kind="error" message={error ?? "Something went wrong."} onRetry={retry} />
      </View>
    );
  }

  const entry = entryScreens[status];

  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.paper },
        }}
      >
        <Stack.Protected guard={status === "signedOut"} redirectTo={entry}>
          <Stack.Screen name="welcome" />
          <Stack.Screen name="email" />
        </Stack.Protected>
        <Stack.Protected guard={status === "needsName"} redirectTo={entry}>
          <Stack.Screen name="name" />
        </Stack.Protected>
        <Stack.Protected guard={status === "touring"} redirectTo={entry}>
          <Stack.Screen name="onboarding" />
        </Stack.Protected>
        <Stack.Protected guard={status === "ready"} redirectTo={entry}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="draw" />
          <Stack.Screen
            name="plant"
            options={{
              presentation: "fullScreenModal",
              contentStyle: { backgroundColor: colors.camera },
            }}
          />
          <Stack.Screen name="flower/[flowerId]" />
          <Stack.Screen name="present/[arrivesOn]" options={{ presentation: "fullScreenModal" }} />
          <Stack.Screen name="bouquet/[bouquetId]" />
          <Stack.Screen name="gift/[bouquetId]" options={{ presentation: "fullScreenModal" }} />
          <Stack.Screen name="compose" options={{ presentation: "fullScreenModal" }} />
          <Stack.Screen name="settings" />
          <Stack.Screen name="change-password" />
        </Stack.Protected>
      </Stack>
    </>
  );
};

/** Shown instead of the app when .env is missing, so the team sees one clear message. */
const SetupNeeded = ({ fontsReady, message }: { fontsReady: boolean; message: string }) => {
  useEffect(() => {
    if (fontsReady) {
      void SplashScreen.hideAsync();
    }
  }, [fontsReady]);

  return (
    <View style={styles.error}>
      <StatusMessage kind="error" message={message} />
    </View>
  );
};

const RootLayout = () => {
  const [fontsLoaded, fontError] = useFonts(fontAssets);
  const fontsReady = fontsLoaded || fontError !== null;

  if (backendConfigError) {
    return <SetupNeeded fontsReady={fontsReady} message={backendConfigError} />;
  }

  return (
    <ClockProvider>
      <AuthProvider>
        <PlaceSavingProvider>
          <DataProviders>
            <RootStack fontsReady={fontsReady} />
          </DataProviders>
        </PlaceSavingProvider>
      </AuthProvider>
    </ClockProvider>
  );
};

export default RootLayout;

const styles = StyleSheet.create({
  error: {
    flex: 1,
    justifyContent: "center",
    backgroundColor: colors.paper,
  },
});
