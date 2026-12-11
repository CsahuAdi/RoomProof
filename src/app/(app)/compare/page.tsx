import type { Metadata } from "next";
import { ComingSoon } from "@/components/shell/coming-soon";

export const metadata: Metadata = { title: "Compare places" };

export default function Page() {
  return <ComingSoon title="Compare places" description="See true monthly cost, deposits, walk time, curfew and food side by side for the places you ticked." />;
}
