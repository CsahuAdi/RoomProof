import type { Metadata } from "next";
import { ComingSoon } from "@/components/shell/coming-soon";

export const metadata: Metadata = { title: "Saved & shortlist" };

export default function Page() {
  return <ComingSoon title="Saved & shortlist" description="Your saved places, notes and shortlist stages will live here. Hearts you tap on Discover are already being kept on this device." />;
}
