import type { IconName } from "@/components/ui";

import type { SignupTrack } from "./auth.types";

/**
 * Admission year baked into Post-UTME IDs. The web app hard-codes the same
 * value; keep the two in sync (and ideally move this to the backend).
 */
export const ADMISSION_YEAR = "2026";

export const TRACKS: {
  value: SignupTrack;
  title: string;
  description: string;
  icon: IconName;
}[] = [
  {
    value: "student_jamb",
    title: "JAMB / UTME",
    description: "Practise CBT exams for your UTME subjects",
    icon: "document-text",
  },
  {
    value: "student_post_utme",
    title: "Post-UTME",
    description: "Prepare for your university's screening test",
    icon: "business",
  },
];

export const DEPARTMENTS = [
  { value: "1", label: "Science" },
  { value: "2", label: "Commerce" },
  { value: "3", label: "Art" },
] as const;

export const UNIVERSITIES = [
  { value: "UNILAG", name: "University of Lagos" },
  { value: "UI", name: "University of Ibadan" },
  { value: "OAU", name: "Obafemi Awolowo University" },
  { value: "UNILORIN", name: "University of Ilorin" },
  { value: "ILR", name: "University of Ilorin (ILR)" },
] as const;

export const LEGAL_URLS = {
  terms: "https://www.passeduai.com/terms",
  privacy: "https://www.passeduai.com/privacy-policy",
} as const;

export const SUPPORT = {
  email: "passeduai@gmail.com",
  phoneDisplay: "+234 703 313 9992",
  phoneDial: "+2347033139992",
} as const;
