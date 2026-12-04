import type { User } from "@/features/auth";

export interface Department {
  id: number;
  name: string;
  description?: string | null;
}

export interface Course {
  id: number;
  name: string;
}

export type OlevelGrade =
  "A1" | "B2" | "B3" | "C4" | "C5" | "C6" | "D7" | "E8" | "F9";

/** Body for POST /api/user/academic-profile. */
export interface AcademicProfileInput {
  targetInstitution: string;
  targetCourse: string;
  jambScore: number;
  jambSubjects: string[];
  olevelResults: Record<string, OlevelGrade>;
}

export interface AcademicProfile extends AcademicProfileInput {
  userId?: string;
  projectedAggregate?: number;
  competitiveness?: string;
}

export interface AcademicProfileResponse {
  success: boolean;
  message?: string;
  profile?: AcademicProfile;
  user?: User;
  accessToken?: string;
}
