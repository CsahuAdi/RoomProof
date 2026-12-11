import type { Metadata } from "next";
import { Suspense } from "react";
import { ProfileScreen } from "@/components/community/profile";
import { PageLoading } from "@/components/shell/page-loading";
import { getCurrentUser } from "@/lib/data";

export const metadata: Metadata = { title: "Profile & settings" };

async function Profile() {
  return <ProfileScreen user={await getCurrentUser()} />;
}

export default function Page() {
  return (
    <Suspense fallback={<PageLoading label="Loading your profile" />}>
      <Profile />
    </Suspense>
  );
}
