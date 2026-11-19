import { Stack } from "expo-router";

import { colors } from "@/theme";

const OnboardingLayout = () => (
  <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.paper } }}>
    <Stack.Screen name="index" />
    <Stack.Screen name="seed" />
    <Stack.Screen name="draw" />
    <Stack.Screen name="snap" options={{ contentStyle: { backgroundColor: colors.camera } }} />
    <Stack.Screen name="planted" options={{ gestureEnabled: false }} />
    <Stack.Screen name="share" />
  </Stack>
);

export default OnboardingLayout;
