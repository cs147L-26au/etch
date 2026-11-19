import { Tabs } from "expo-router/js-tabs";

import TabBar from "@/ui/TabBar";

const TabsLayout = () => (
  <Tabs tabBar={(props) => <TabBar {...props} />} screenOptions={{ headerShown: false }}>
    <Tabs.Screen name="index" options={{ title: "Home" }} />
    <Tabs.Screen name="flowers" options={{ title: "Sketches" }} />
    <Tabs.Screen name="bouquets" options={{ title: "Bouquets" }} />
  </Tabs>
);

export default TabsLayout;
