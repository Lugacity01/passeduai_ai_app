import type { User } from "@/features/auth";

export type AppRoute =
  | "/home"
  | "/onboarding/prep"
  | "/onboarding/subjects"
  | "/onboarding/academic-profile"
  | "/web-only";

/** Roles that have their own dashboards on the web and none in the app. */
const WEB_ONLY_ROLES = ["super_admin", "admin", "teacher", "parent"];

/**
 * Where a signed-in user belongs. Mirrors the web app's post-login
 * redirect so both send a student to the same step.
 */
export function getNextRoute(user: User): AppRoute {
  if (WEB_ONLY_ROLES.includes(user.role)) return "/web-only";

  // Students added by a school are set up by the school.
  if (user.schoolId) return "/home";

  if (user.prepType === "POST_UTME") {
    return user.academicProfile ? "/home" : "/onboarding/academic-profile";
  }

  if (user.prepType) {
    return user.hasSelectedDepartment && user.hasSelectedCourses
      ? "/home"
      : "/onboarding/subjects";
  }

  return user.hasSelectedDepartment || user.hasSelectedCourses
    ? "/home"
    : "/onboarding/prep";
}
