// Expo inlines EXPO_PUBLIC_* variables at build time, so each one must be
// referenced as a literal `process.env.NAME` expression.
const apiUrl = process.env.EXPO_PUBLIC_API_URL;

if (!apiUrl) {
  throw new Error(
    "EXPO_PUBLIC_API_URL is not set. Copy .env.example to .env and restart Expo.",
  );
}

export const env = {
  apiUrl: apiUrl.replace(/\/+$/, ""),
  /** "mock" (default) uses sample exams; "live" calls the exam endpoints. */
  examSource: process.env.EXPO_PUBLIC_EXAM_SOURCE === "live" ? "live" : "mock",
} as const;
