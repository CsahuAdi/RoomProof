import type { Metadata } from "next";
import { MySpaceScreen } from "@/components/my-space/my-space";
import { getMySpaceData } from "@/lib/data";

export const metadata: Metadata = { title: "Saved & shortlist" };

export default async function SavedPage() {
  const { items, asOf } = await getMySpaceData();
  return <MySpaceScreen items={items} asOf={asOf} screen="saved" />;
}
