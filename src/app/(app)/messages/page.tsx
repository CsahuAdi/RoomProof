import type { Metadata } from "next";
import { Suspense } from "react";
import { FlowLayout } from "@/components/community/flow-layout";
import { Inbox } from "@/components/messages/inbox";
import { getConversations } from "@/lib/data";

export const metadata: Metadata = { title: "Messages" };

async function Conversations() {
  const { conversations, asOf } = await getConversations();
  return <Inbox conversations={conversations} asOf={asOf} />;
}

/** Conversations with other students about board posts. */
export default function Page() {
  return (
    <FlowLayout title="Messages" subtitle="With verified students from your college" backHref="/board" backLabel="Back to board">
      <Suspense fallback={<div role="status" aria-label="Loading messages" className="h-48 animate-pulse rounded-md border border-line bg-surface" />}>
        <Conversations />
      </Suspense>
    </FlowLayout>
  );
}
