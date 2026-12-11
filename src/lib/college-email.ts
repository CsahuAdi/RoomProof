/** Academic domains accepted for sign-in (Indian colleges mostly use .ac.in / .edu.in). */
const ACADEMIC_SUFFIXES = [".edu", ".ac.in", ".edu.in"];

const EMAIL = /^[^\s@]+@([a-z0-9-]+\.)+[a-z]{2,}$/i;

export function normaliseEmail(value: string): string {
  return value.trim().toLowerCase();
}

/** null when valid, otherwise the message to show under the field. */
export function collegeEmailError(email: string): string | null {
  if (!email) return "Enter your college email.";
  if (!EMAIL.test(email)) return "That doesn't look like an email address.";
  const domain = email.split("@")[1];
  if (!ACADEMIC_SUFFIXES.some((s) => domain.endsWith(s))) {
    return "Use your college email (ending in .edu, .ac.in or .edu.in).";
  }
  return null;
}
