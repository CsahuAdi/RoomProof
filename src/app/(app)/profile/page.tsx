import type { Metadata } from "next";
import { ComingSoon } from "@/components/shell/coming-soon";
import { Button } from "@/components/ui/button";
import { signOut } from "@/lib/auth-actions";

export const metadata: Metadata = { title: "Profile & settings" };

export default function Page() {
  return (
    <>
      <ComingSoon title="Profile & settings" description="Your student ID, campus, privacy and notification settings." />
      <form action={signOut} className="mx-auto max-w-xl px-4 pb-12">
        <Button type="submit" variant="ghost" className="px-0!">
          Sign out
        </Button>
      </form>
    </>
  );
}
