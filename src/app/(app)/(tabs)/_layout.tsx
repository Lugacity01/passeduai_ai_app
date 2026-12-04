import { Redirect } from "expo-router";
import { Tabs } from "expo-router/js-tabs";
import { StatusBar } from "expo-status-bar";

import { TabBar } from "@/components/navigation/TabBar";
import { useAuth } from "@/features/auth";
import { getNextRoute } from "@/features/onboarding/routing";
import { colors } from "@/theme";

export default function TabsLayout() {
  const { user } = useAuth();
  if (!user) return null;

  // A stale session can land here before setup is finished.
  const nextRoute = getNextRoute(user);
  if (nextRoute !== "/home") return <Redirect href={nextRoute} />;

  return (
    <>
      {/* Tab screens are light; screens pushed on top set their own. */}
      <StatusBar style="dark" />
      <Tabs
        tabBar={(props) => <TabBar {...props} />}
        screenOptions={{
          headerShown: false,
          sceneStyle: { backgroundColor: colors.ink[50] },
        }}
      >
        <Tabs.Screen name="home" options={{ title: "Home" }} />
        <Tabs.Screen name="practice" options={{ title: "Practice" }} />
        <Tabs.Screen name="tutor" options={{ title: "Tutor" }} />
        <Tabs.Screen name="progress" options={{ title: "Progress" }} />
        <Tabs.Screen name="profile" options={{ title: "Profile" }} />
      </Tabs>
    </>
  );
}
