import { Avatar } from "@/components/ui/avatar";
import { POST_KINDS, areaLabel, formatPostedAgo } from "@/lib/board";
import { cn } from "@/lib/cn";
import type { Conversation } from "@/lib/data";
import { formatINR } from "@/lib/format";
import { MarkRead, ReplyForm } from "./conversation-client";

/** One conversation about a board post: what it's about, the messages, and a reply box. */
export function ConversationView({ conversation }: { conversation: Conversation }) {
  const { post, other, messages, asOf, key } = conversation;
  const kind = POST_KINDS.find((k) => k.id === post.kind)?.label ?? "Post";
  return (
    <>
      <MarkRead conversationKey={key} />
      <section className="flex items-center gap-3 rounded-md border border-line bg-surface p-[17px] shadow-panel">
        <Avatar user={other} size={44} />
        <div className="flex min-w-0 flex-col gap-[2px]">
          <p className="text-card">
            {[other.firstName, other.lastName].filter(Boolean).join(" ")}
            {(other.year || other.course) && (
              <span className="text-label text-muted"> · {[other.year, other.course].filter(Boolean).join(" · ")}</span>
            )}
          </p>
          <p className="truncate text-label text-muted">
            {post.mine ? "About your post" : kind}: {post.title}
          </p>
          <p className="text-label text-muted">
            {formatINR(post.rent)}/month · {areaLabel(post.area)}
            {post.removed && " · removed from the board"}
          </p>
        </div>
      </section>

      <ol aria-label="Messages" className="flex flex-col gap-3">
        {messages.map((m) => (
          <li key={m.id} className={cn("flex flex-col gap-1", m.fromMe ? "items-end" : "items-start")}>
            <p
              className={cn(
                "max-w-[85%] rounded-md px-[14px] py-[10px] text-body whitespace-pre-wrap break-words",
                m.fromMe ? "rounded-br-sm bg-brand text-white" : "rounded-bl-sm border border-line bg-surface",
              )}
            >
              <span className="sr-only">{m.fromMe ? "You" : other.firstName}: </span>
              {m.body}
            </p>
            <span className="text-label text-muted">{formatPostedAgo(m.at, asOf)}</span>
          </li>
        ))}
      </ol>

      <p className="text-label text-muted">
        {other.firstName} also gets your messages by email. Your phone number stays private until you choose to share
        it.
      </p>

      <ReplyForm conversationKey={key} name={other.firstName} />
    </>
  );
}
