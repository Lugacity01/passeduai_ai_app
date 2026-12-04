import { router } from "expo-router";
import { useCallback } from "react";

import { useAuth, type User } from "@/features/auth";

import { getNextRoute } from "./routing";

/** Saves the updated user, then moves on to wherever they belong next. */
export function useAdvance() {
  const { updateUser } = useAuth();

  return useCallback(
    async (next: User) => {
      await updateUser(next);
      router.replace(getNextRoute(next));
    },
    [updateUser],
  );
}
