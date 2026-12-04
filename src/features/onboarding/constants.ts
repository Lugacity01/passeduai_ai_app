import type { IconName } from "@/components/ui";
import type { PrepType } from "@/features/auth/auth.types";

import type { OlevelGrade } from "./onboarding.types";

export const PREP_OPTIONS: {
  value: PrepType;
  title: string;
  description: string;
  icon: IconName;
}[] = [
  {
    value: "JAMB",
    title: "JAMB / UTME",
    description: "Timed CBT practice for your four UTME subjects",
    icon: "document-text",
  },
  {
    value: "POST_UTME",
    title: "Post-UTME",
    description: "Screening prep for your target university and course",
    icon: "business",
  },
];

/** UTME always includes English, plus three more. */
export const JAMB_SUBJECT_COUNT = 4;
export const ENGLISH = "English";

export const JAMB_SUBJECTS = [
  "English",
  "Mathematics",
  "Physics",
  "Chemistry",
  "Biology",
  "Agricultural Science",
  "Geography",
  "Economics",
  "Commerce",
  "Accounting",
  "Government",
  "Literature in English",
  "CRS",
  "IRS",
  "History",
  "Fine Arts",
  "Music",
  "French",
  "Yoruba",
  "Igbo",
  "Hausa",
  "Computer Studies",
];

export const OLEVEL_SUBJECTS = [
  ...JAMB_SUBJECTS,
  "Further Mathematics",
  "Civic Education",
  "Technical Drawing",
  "Data Processing",
  "Marketing",
];

/** Five credits (English and Maths included) are the usual minimum. */
export const MIN_OLEVEL_SUBJECTS = 5;
export const MAX_OLEVEL_SUBJECTS = 9;

export const OLEVEL_GRADES: OlevelGrade[] = [
  "A1",
  "B2",
  "B3",
  "C4",
  "C5",
  "C6",
  "D7",
  "E8",
  "F9",
];

export const POPULAR_COURSES = [
  "Medicine and Surgery",
  "Law",
  "Computer Science",
  "Accounting",
  "Mechanical Engineering",
  "Economics",
  "Pharmacy",
  "Nursing",
];

/** Icons for the departments the backend returns, matched by name. */
export function departmentIcon(name: string): IconName {
  const lower = name.toLowerCase();
  if (lower.includes("science")) return "flask";
  if (lower.includes("commerc") || lower.includes("business"))
    return "briefcase";
  if (lower.includes("art") || lower.includes("human")) return "color-palette";
  return "library";
}
