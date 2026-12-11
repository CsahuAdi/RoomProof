import type { Metadata } from "next";
import { PostToBoard } from "@/components/community/post-form";
import { getCampusListings } from "@/lib/data";

export const metadata: Metadata = { title: "Post to board" };

export default async function Page() {
  const { asOf } = await getCampusListings();
  return <PostToBoard asOf={asOf} />;
}
