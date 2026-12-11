import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { FlowLayout } from "@/components/community/flow-layout";
import { FlowSkeleton } from "@/components/community/flow-skeleton";
import { ConversationView } from "@/components/messages/conversation";
import { getConversation } from "@/lib/data";

export const metadata: Metadata = { title: "Conversation" };

type Params = PageProps<"/messages/[conversation]">["params"];

async function Thread({ params }: { params: Params }) {
  const conversation = await getConversation(decodeURIComponent((await params).conversation));
  if (!conversation) notFound();
  return (
    <FlowLayout
      title={conversation.other.firstName}
      subtitle={conversation.post.title}
      backHref="/messages"
      backLabel="Back to messages"
    >
      <ConversationView conversation={conversation} />
    </FlowLayout>
  );
}

export default function Page({ params }: PageProps<"/messages/[conversation]">) {
  return (
    <Suspense fallback={<FlowSkeleton title="Conversation" />}>
      <Thread params={params} />
    </Suspense>
  );
}
