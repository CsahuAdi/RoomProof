"use server";

import { updateTag } from "next/cache";
import { TAGS, getActionUser, updateProfile } from "@/lib/data";
import { cleanProfile, validateProfile, type ProfileErrors, type ProfileInput } from "@/lib/profile";

export type ProfileResult = { ok: true } | { ok: false; errors: ProfileErrors; message?: string };

export async function saveProfile(input: ProfileInput): Promise<ProfileResult> {
  const user = await getActionUser();
  if (!user) return { ok: false, errors: {}, message: "Your session ended. Sign in again to continue." };
  const clean = cleanProfile(input);
  const errors = validateProfile(clean);
  if (Object.keys(errors).length > 0) return { ok: false, errors };

  await updateProfile(user.id, clean);
  // Board posts show the author's name and year.
  updateTag(TAGS.board(user.campusId));
  return { ok: true };
}
