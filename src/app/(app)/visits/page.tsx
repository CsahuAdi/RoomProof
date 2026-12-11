import type { Metadata } from "next";
import { MySpaceScreen } from "@/components/my-space/my-space";
import { getMySpaceData } from "@/lib/data";

export const metadata: Metadata = { title: "Visits" };

export default async function VisitsPage() {
  const { items, asOf } = await getMySpaceData();
  return <MySpaceScreen items={items} asOf={asOf} screen="visits" />;
}
