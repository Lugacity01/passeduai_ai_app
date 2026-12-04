import { useQueryClient } from "@tanstack/react-query";
import { router, useLocalSearchParams } from "expo-router";
import { useCallback } from "react";

import { useAuth, type User } from "@/features/auth";

import { getNextRoute } from "./routing";

/**
 * True when an onboarding screen was opened from Profile to change a
 * setting (`?from=profile`) rather than as part of first-time setup.
 */
export function useEditMode() {
  const { from } = useLocalSearchParams<{ from?: string }>();
  return from === "profile";
}

/**
 * Saves the updated user, then moves on: back to where an edit started,
 * or to the next setup step (which may be Home).
 */
export function useAdvance() {
  const { updateUser } = useAuth();
  const queryClient = useQueryClient();
  const editing = useEditMode();

  return useCallback(
    async (next: User) => {
      await updateUser(next);
      await queryClient.invalidateQueries({ queryKey: ["user-courses"] });

      const nextRoute = getNextRoute(next);
      if (editing && nextRoute === "/home" && router.canGoBack()) {
        router.back();
      } else {
        router.replace(nextRoute);
      }
    },
    [updateUser, queryClient, editing],
  );
}
