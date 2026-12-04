import type { User } from "@/features/auth";
import type { PrepType } from "@/features/auth/auth.types";
import { session } from "@/features/auth/session";
import { api } from "@/lib/api";

import type {
  AcademicProfile,
  AcademicProfileInput,
  AcademicProfileResponse,
  Course,
  Department,
} from "./onboarding.types";

/** Lists come back as `{ departments: [...] }`, `{ data: [...] }` or a bare array. */
function unwrapList<T>(body: unknown, key: string): T[] {
  if (Array.isArray(body)) return body as T[];
  if (body && typeof body === "object") {
    const record = body as Record<string, unknown>;
    const list = record[key] ?? record.data;
    if (Array.isArray(list)) return list as T[];
  }
  return [];
}

export const onboardingService = {
  async setPrepType(user: User, prepType: PrepType): Promise<User> {
    await api.patch("/api/user/prep-type", { prepType });
    return { ...user, prepType };
  },

  async getDepartments(): Promise<Department[]> {
    const body = await api.get<unknown>("/api/departments");
    return unwrapList<Department>(body, "departments");
  },

  async getCourses(departmentId: number): Promise<Course[]> {
    const body = await api.get<unknown>(
      `/api/departments/${departmentId}/courses`,
    );
    return unwrapList<Course>(body, "courses");
  },

  async saveCourses(
    user: User,
    departmentId: number,
    courseIds: number[],
  ): Promise<User> {
    await api.post("/api/user-courses", {
      userId: user.id,
      departmentId,
      courseIds,
    });
    return { ...user, hasSelectedDepartment: true, hasSelectedCourses: true };
  },

  /**
   * Saves the Post-UTME profile. The server returns a new access token
   * (its claims include the profile), so swap it in before anything else.
   */
  async saveAcademicProfile(
    user: User,
    input: AcademicProfileInput,
  ): Promise<{ user: User; profile: AcademicProfile }> {
    const response = await api.post<AcademicProfileResponse>(
      "/api/user/academic-profile",
      input,
    );

    if (response.accessToken) {
      await session.setAccessToken(response.accessToken);
    }

    const profile: AcademicProfile = response.profile ?? input;
    const nextUser: User = {
      ...user,
      ...response.user,
      academicProfile: { ...(response.user?.academicProfile ?? profile) },
    };
    return { user: nextUser, profile };
  },
};
