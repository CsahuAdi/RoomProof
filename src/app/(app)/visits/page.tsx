import type { Metadata } from "next";
import { ComingSoon } from "@/components/shell/coming-soon";

export const metadata: Metadata = { title: "Visits" };

export default function Page() {
  return <ComingSoon title="Visits" description="Plan visits, bring a friend and run the on-site inspection checklist." />;
}
