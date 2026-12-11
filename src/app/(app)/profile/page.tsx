import type { Metadata } from "next";
import { ProfileScreen } from "@/components/community/profile";
import { getCurrentUser } from "@/lib/data";

export const metadata: Metadata = { title: "Profile & settings" };

export default async function Page() {
  const user = await getCurrentUser();
  return <ProfileScreen user={user} />;
}
