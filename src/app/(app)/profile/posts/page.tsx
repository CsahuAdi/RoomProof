import type { Metadata } from "next";
import { FlowLayout } from "@/components/community/flow-layout";
import { MyPosts } from "@/components/community/my-posts";
import { getBoardData } from "@/lib/data";

export const metadata: Metadata = { title: "My posts" };

export default async function Page() {
  const { asOf } = await getBoardData();
  return (
    <FlowLayout title="My posts" subtitle="Your posts on the community board" backHref="/profile" backLabel="Back to profile">
      <MyPosts asOf={asOf} />
    </FlowLayout>
  );
}
