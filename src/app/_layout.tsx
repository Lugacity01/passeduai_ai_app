import "../global.css";
import "@/lib/nativewind-interop";

import { QueryClientProvider } from "@tanstack/react-query";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useCallback, useState } from "react";
import { View } from "react-native";

import { AnimatedSplash } from "@/components/splash/AnimatedSplash";
import { AuthProvider, useAuth } from "@/features/auth";
import { queryClient } from "@/lib/query-client";
import { appFonts } from "@/theme/fonts";

// Keep the native splash up until the animated one has drawn its first frame.
SplashScreen.preventAutoHideAsync().catch(() => {});

function RootNavigator() {
  const { isLoading, isAuthenticated } = useAuth();
  const [splashDone, setSplashDone] = useState(false);
  const finishSplash = useCallback(() => setSplashDone(true), []);

  // The app mounts underneath the splash as soon as the session is known,
  // so the iris opens onto the real first screen.
  return (
    <View className="flex-1 bg-primary-950">
      {isLoading ? null : (
        // When a guard turns false, the router falls back to the first
        // available screen: "index", which redirects to /home or /welcome.
        <Stack
          screenOptions={{ headerShown: false, animation: "slide_from_right" }}
        >
          <Stack.Screen name="index" options={{ animation: "none" }} />

          <Stack.Protected guard={isAuthenticated}>
            <Stack.Screen name="(app)" options={{ animation: "fade" }} />
          </Stack.Protected>

          <Stack.Protected guard={!isAuthenticated}>
            <Stack.Screen name="welcome" options={{ animation: "none" }} />
            <Stack.Screen name="login" />
            <Stack.Screen name="signup" />
            <Stack.Screen name="forgot-password" />
            <Stack.Screen
              name="signup-success"
              options={{ animation: "fade", gestureEnabled: false }}
            />
          </Stack.Protected>
        </Stack>
      )}

      {splashDone ? null : (
        <AnimatedSplash ready={!isLoading} onFinish={finishSplash} />
      )}

      {/* The splash and signed-out screens sit on the dark brand gradient. */}
      <StatusBar style={isAuthenticated && splashDone ? "dark" : "light"} />
    </View>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts(appFonts);

  // The native splash stays visible while fonts load. Fall back to system
  // fonts rather than hang if loading fails.
  if (!fontsLoaded && !fontError) return null;

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <RootNavigator />
      </AuthProvider>
    </QueryClientProvider>
  );
}
