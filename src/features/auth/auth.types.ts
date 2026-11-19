export type PrepType = "JAMB" | "POST_UTME";

export interface User {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  displayId: string;
  role: string;
  schoolId: string | null;
  prepType: PrepType | string | null;
  academicProfile: Record<string, unknown> | null;
  permissions: string[];
  hasSelectedDepartment: boolean;
  hasSelectedCourses: boolean;
  mock_enabled: boolean;
  mock_registered: boolean;
  aiCredits: number;
  hasSubscribedBefore: boolean;
}

/** The three ways the backend accepts a login (see POST /api/login). */
export type LoginMethod = "cbtid" | "email" | "phone";

export type LoginCredentials =
  | { email: string; password: string }
  | { phone: string }
  | { displayId: string };

export type SignupTrack = "student_jamb" | "student_post_utme";

/** What the sign-up form collects. */
export interface SignupForm {
  track: SignupTrack;
  /** JAMB only: "1" Science, "2" Commerce, "3" Art. */
  department?: string;
  /** Post-UTME only, e.g. "UNILAG". */
  targetUniversity?: string;
  fullName: string;
  email: string;
  phone: string;
}

/** Body for POST /api/signup, matching the web app. */
export interface SignupPayload {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  role: "student";
  department?: string;
  displayId: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export interface RefreshResponse {
  accessToken: string;
  refreshToken?: string;
}

export interface SignupResult {
  user: User;
  /** The CBT ID the student logs in with. */
  displayId: string;
}
