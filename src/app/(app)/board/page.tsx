import type { Metadata } from "next";
import { BoardView } from "@/components/community/board-view";
import { getBoardData } from "@/lib/data";

export const metadata: Metadata = { title: "Community board" };

export default async function Page() {
  const { posts, user, asOf } = await getBoardData();
  return <BoardView posts={posts} user={user} asOf={asOf} />;
}
