import { QueryClient, focusManager } from "@tanstack/react-query";
import { AppState, Platform } from "react-native";

import { ApiError } from "@/lib/api";

// Refetch stale queries when the app returns to the foreground.
if (Platform.OS !== "web") {
  AppState.addEventListener("change", (status) => {
    focusManager.setFocused(status === "active");
  });
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      // Client errors (4xx) won't fix themselves; retry everything else twice.
      retry: (failureCount, error) =>
        !(error instanceof ApiError && error.status < 500) && failureCount < 2,
    },
    mutations: {
      retry: false,
    },
  },
});
