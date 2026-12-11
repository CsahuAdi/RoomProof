import type { Metadata } from "next";
import { ComingSoon } from "@/components/shell/coming-soon";

export const metadata: Metadata = { title: "Profile & settings" };

export default function Page() {
  return <ComingSoon title="Profile & settings" description="Your student ID, campus, privacy and notification settings." />;
}
