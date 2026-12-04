import type { Href } from "expo-router";

import type { User } from "@/features/auth";

/**
 * Onboarding screens double as edit screens. `from=profile` tells them to
 * go back when done instead of continuing the setup flow.
 */
export const EDIT_PARAM = { from: "profile" } as const;

export const editPrepHref: Href = {
  pathname: "/onboarding/prep",
  params: EDIT_PARAM,
};

/** JAMB students edit their subject list; Post-UTME their academic profile. */
export function editSubjectsHref(user: User): Href {
  return {
    pathname:
      user.prepType === "POST_UTME"
        ? "/onboarding/academic-profile"
        : "/onboarding/subjects",
    params: EDIT_PARAM,
  };
}
