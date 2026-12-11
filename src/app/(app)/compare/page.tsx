import type { Metadata } from "next";
import { CompareView } from "@/components/compare/compare-view";
import { getCompareData } from "@/lib/data";

export const metadata: Metadata = { title: "Compare places" };

export default async function ComparePage() {
  const { items, asOf } = await getCompareData();
  return <CompareView items={items} asOf={asOf} />;
}
