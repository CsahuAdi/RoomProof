import type { Metadata } from "next";
import { PostToBoard } from "@/components/community/post-form";
import { getBoardData } from "@/lib/data";

export const metadata: Metadata = { title: "Post to board" };

export default async function Page() {
  const { asOf } = await getBoardData();
  return <PostToBoard asOf={asOf} />;
}
