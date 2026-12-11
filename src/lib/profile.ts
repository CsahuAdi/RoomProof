import type { User } from "@/lib/types";

/** Year of study, as shown on board posts ("Senior · 4th yr" from 4th year on). */
export const YEARS = ["1st yr", "2nd yr", "3rd yr", "4th yr", "5th yr"] as const;
export type Year = (typeof YEARS)[number];

export const NAME_MAX = 40;
export const COURSE_MAX = 60;

export interface ProfileInput {
  firstName: string;
  lastName: string;
  year: string;
  course: string;
}

export type ProfileErrors = Partial<Record<keyof ProfileInput, string>>;

const NAME = /^[\p{L}][\p{L}\p{M} .'-]*$/u;

export function cleanProfile(input: ProfileInput): ProfileInput {
  const tidy = (v: unknown) => String(v ?? "").trim().replace(/\s+/g, " ");
  return { firstName: tidy(input.firstName), lastName: tidy(input.lastName), year: tidy(input.year), course: tidy(input.course) };
}

/** Expects `cleanProfile` output. */
export function validateProfile(input: ProfileInput): ProfileErrors {
  const errors: ProfileErrors = {};
  if (!input.firstName) errors.firstName = "Enter your first name.";
  else if (input.firstName.length > NAME_MAX || !NAME.test(input.firstName)) errors.firstName = "Use letters only (spaces, hyphens and apostrophes are fine).";
  if (input.lastName && (input.lastName.length > NAME_MAX || !NAME.test(input.lastName))) {
    errors.lastName = "Use letters only (spaces, hyphens and apostrophes are fine).";
  }
  if (!(YEARS as readonly string[]).includes(input.year)) errors.year = "Choose your year.";
  if (input.course.length < 2) errors.course = "Enter your course, e.g. Computer Engg.";
  else if (input.course.length > COURSE_MAX) errors.course = `Keep it under ${COURSE_MAX} characters.`;
  return errors;
}

/** Seniors and classmates see year and course on posts and messages; new accounts start without them. */
export function profileComplete(user: Pick<User, "year" | "course">): boolean {
  return Boolean(user.year && user.course);
}
