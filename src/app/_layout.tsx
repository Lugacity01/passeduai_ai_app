import "../global.css";
import "@/lib/nativewind-interop";

import { QueryClientProvider } from "@tanstack/react-query";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

import { LoadingView } from "@/components/ui";
import { AuthProvider, useAuth } from "@/features/auth";
import { queryClient } from "@/lib/query-client";
import { appFonts } from "@/theme/fonts";

function RootNavigator() {
  const { isLoading, isAuthenticated } = useAuth();

  if (isLoading) {
    return <LoadingView />;
  }

  // When a guard turns false, the router falls back to the first available
  // screen: "index", which redirects to /home or /welcome.
  return (
    <>
      <Stack
        screenOptions={{ headerShown: false, animation: "slide_from_right" }}
      >
        <Stack.Screen name="index" options={{ animation: "none" }} />

        <Stack.Protected guard={isAuthenticated}>
          <Stack.Screen name="(app)" options={{ animation: "fade" }} />
        </Stack.Protected>

        <Stack.Protected guard={!isAuthenticated}>
          <Stack.Screen name="welcome" options={{ animation: "fade" }} />
          <Stack.Screen name="login" />
          <Stack.Screen name="signup" />
          <Stack.Screen name="forgot-password" />
          <Stack.Screen
            name="signup-success"
            options={{ animation: "fade", gestureEnabled: false }}
          />
        </Stack.Protected>
      </Stack>
      {/* Signed-out screens sit on the dark brand gradient. */}
      <StatusBar style={isAuthenticated ? "dark" : "light"} />
    </>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(appFonts);

  // Fall back to system fonts rather than hang if loading fails.
  if (!fontsLoaded && !fontError) return null;

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <RootNavigator />
      </AuthProvider>
    </QueryClientProvider>
  );
}
