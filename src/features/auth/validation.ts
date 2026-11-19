import type { SignupTrack } from "./auth.types";
import { ADMISSION_YEAR } from "./constants";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Same rule as the web app: CBTNG/ADM/TCH/STU/PAR + digits, or a
// university registration number such as UNILAG/2026/12345.
const CBT_ID_PATTERN =
  /^(CBTNG|ADM|TCH|STU|PAR)\d{5,}$|^(UNILAG|UI|OAU|UNILORIN|ILR)\/2026\/\d{5,}$/;

/** Digits only, leading 0, at most 11 digits: 08012345678. */
export function normalizePhone(input: string) {
  let digits = input.replace(/\D/g, "");
  if (digits.length > 0 && !digits.startsWith("0")) digits = `0${digits}`;
  return digits.slice(0, 11);
}

export function normalizeCbtId(input: string) {
  return input.replace(/\s/g, "").toUpperCase();
}

export function validateEmail(email: string) {
  if (!email.trim()) return "Enter your email address.";
  if (!EMAIL_PATTERN.test(email.trim())) return "Enter a valid email address.";
  return null;
}

export function validatePhone(phone: string) {
  if (!phone) return "Enter your phone number.";
  if (phone.length !== 11) return "Phone number must be 11 digits.";
  return null;
}

export function validateCbtId(id: string) {
  if (!id) return "Enter your CBT ID.";
  if (!CBT_ID_PATTERN.test(id)) {
    return "That doesn't look like a CBT ID. Check the format below.";
  }
  return null;
}

export function validateFullName(name: string) {
  const trimmed = name.trim();
  if (!trimmed) return "Enter your full name.";
  if (trimmed.split(/\s+/).length < 2) return "Enter your first and last name.";
  return null;
}

/** Builds the login ID the web app generates at sign-up. */
export function buildDisplayId(
  phone: string,
  track: SignupTrack,
  targetUniversity?: string,
) {
  if (track === "student_post_utme" && targetUniversity) {
    return `${targetUniversity}/${ADMISSION_YEAR}/${phone.slice(-5)}`;
  }
  return `CBTNG${phone.slice(3)}`;
}
