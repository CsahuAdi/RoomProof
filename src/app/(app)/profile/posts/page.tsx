import type { Metadata } from "next";
import { Suspense } from "react";
import { FlowLayout } from "@/components/community/flow-layout";
import { MyPosts } from "@/components/community/my-posts";
import { getMyPosts } from "@/lib/data";

export const metadata: Metadata = { title: "My posts" };

async function Posts() {
  const { posts, asOf } = await getMyPosts();
  return <MyPosts posts={posts} asOf={asOf} />;
}

export default function Page() {
  return (
    <FlowLayout title="My posts" subtitle="Your posts on the community board" backHref="/profile" backLabel="Back to profile">
      <Suspense fallback={<div role="status" aria-label="Loading your posts" className="h-36 animate-pulse rounded-md border border-line bg-surface" />}>
        <Posts />
      </Suspense>
    </FlowLayout>
  );
}
