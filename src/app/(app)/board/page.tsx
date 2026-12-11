import type { Metadata } from "next";
import { Suspense } from "react";
import { BoardView } from "@/components/community/board-view";
import { PageLoading } from "@/components/shell/page-loading";
import { getBoardData } from "@/lib/data";

export const metadata: Metadata = { title: "Community board" };

async function Board() {
  const { posts, user, asOf } = await getBoardData();
  return <BoardView posts={posts} user={user} asOf={asOf} />;
}

export default function Page() {
  return (
    <Suspense fallback={<PageLoading label="Loading the board" />}>
      <Board />
    </Suspense>
  );
}
