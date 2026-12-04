import { useQuery } from "@tanstack/react-query";

import type { IconName } from "@/components/ui";
import type { User } from "@/features/auth";
import { api } from "@/lib/api";

import type { AcademicProfile, Course } from "../onboarding/onboarding.types";

export const userCoursesKey = (userId: string) => ["user-courses", userId];

/** GET /api/user-courses/:userId -> { success, courses: [{ id, name }] } */
async function getUserCourses(userId: string): Promise<Course[]> {
  const body = await api.get<unknown>(`/api/user-courses/${userId}`);
  if (Array.isArray(body)) return body as Course[];
  if (body && typeof body === "object") {
    const record = body as Record<string, unknown>;
    const list = record.courses ?? record.data;
    if (Array.isArray(list)) return list as Course[];
  }
  return [];
}

/**
 * The academic profile saved during Post-UTME onboarding. Ignored once the
 * student switches to JAMB, since it no longer describes what they study.
 */
export function getAcademicProfile(user: User): AcademicProfile | null {
  if (user.prepType !== "POST_UTME") return null;
  const profile = user.academicProfile as Partial<AcademicProfile> | null;
  return profile && typeof profile.targetInstitution === "string"
    ? (profile as AcademicProfile)
    : null;
}

export function prepLabel(user: User) {
  if (user.prepType === "POST_UTME") return "Post-UTME";
  if (user.prepType === "JAMB") return "JAMB / UTME";
  return "Not set";
}

export interface StudentSubjects {
  names: string[];
  courseIds: number[];
  isLoading: boolean;
  error: unknown;
  refetch: () => void;
}

/**
 * The subjects a student practises. JAMB students picked them during
 * onboarding (stored server-side); Post-UTME students listed their UTME
 * subjects in the academic profile.
 */
export function useStudentSubjects(user: User): StudentSubjects {
  const profile = getAcademicProfile(user);
  const usesCourses = !profile;

  const query = useQuery({
    queryKey: userCoursesKey(user.id),
    queryFn: () => getUserCourses(user.id),
    enabled: usesCourses,
  });

  if (!usesCourses) {
    return {
      names: profile.jambSubjects ?? [],
      courseIds: [],
      isLoading: false,
      error: null,
      refetch: () => {},
    };
  }

  const courses = query.data ?? [];
  return {
    names: courses.map((course) => course.name),
    courseIds: courses.map((course) => course.id),
    isLoading: query.isPending,
    error: query.error,
    refetch: () => void query.refetch(),
  };
}

const SUBJECT_ICONS: [RegExp, IconName][] = [
  [/literature/i, "library"],
  [/english/i, "book"],
  [/math/i, "calculator"],
  [/physics/i, "planet"],
  [/chemistry/i, "flask"],
  [/biology/i, "leaf"],
  [/agric/i, "nutrition"],
  [/geograph/i, "earth"],
  [/econom/i, "trending-up"],
  [/commerce|marketing/i, "storefront"],
  [/account/i, "cash"],
  [/government|civic/i, "flag"],
  [/history/i, "time"],
  [/crs|irs|religio|christian|islam/i, "heart"],
  [/computer|data/i, "laptop"],
  [/art|drawing/i, "color-palette"],
  [/music/i, "musical-notes"],
  [/french|yoruba|igbo|hausa/i, "chatbubbles"],
];

export function subjectIcon(name: string): IconName {
  return (
    SUBJECT_ICONS.find(([pattern]) => pattern.test(name))?.[1] ??
    "document-text"
  );
}

export function firstName(user: User) {
  return user.fullName.trim().split(/\s+/)[0] ?? "";
}

export function initials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function greeting(date = new Date()) {
  const hour = date.getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}
