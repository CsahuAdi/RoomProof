import type { Metadata } from "next";
import { ComingSoon } from "@/components/shell/coming-soon";

export const metadata: Metadata = { title: "Community board" };

export default function Page() {
  return <ComingSoon title="Community board" description="Rooms available, roommate requests and seniors leaving: posted by verified students." />;
}
