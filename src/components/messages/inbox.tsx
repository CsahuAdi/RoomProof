import Link from "next/link";
import { EmptyCard } from "@/components/my-space/parts";
import { Avatar } from "@/components/ui/avatar";
import { formatPostedAgo } from "@/lib/board";
import { cn } from "@/lib/cn";
import type { ConversationSummary } from "@/lib/data";

/** Conversations about board posts, newest first, unread ones marked. */
export function Inbox({ conversations, asOf }: { conversations: ConversationSummary[]; asOf: string }) {
  if (conversations.length === 0) {
    return (
      <EmptyCard
        title="No messages yet"
        body="When you message someone about a board post, or someone asks about yours, the conversation shows up here."
        action={{ href: "/board", label: "Go to the board" }}
      />
    );
  }
  return (
    <ul className="flex flex-col overflow-clip rounded-md border border-line bg-surface shadow-panel">
      {conversations.map((c, i) => {
        const name = [c.other.firstName, c.other.lastName].filter(Boolean).join(" ");
        const unread = c.unread > 0;
        return (
          <li key={c.key} className={cn(i > 0 && "border-t border-line")}>
            <Link
              href={`/messages/${c.key}`}
              prefetch
              className="flex items-start gap-3 px-4 py-[14px] hover:bg-canvas"
              aria-label={`${name} about ${c.post.title}${unread ? `, ${c.unread} unread` : ""}`}
            >
              <Avatar user={c.other} size={44} />
              <span className="flex min-w-0 flex-1 flex-col gap-[2px]">
                <span className="flex items-baseline justify-between gap-2">
                  <span className={cn("truncate text-card", unread && "text-brand-strong")}>{name}</span>
                  <span className="shrink-0 text-label text-muted">{formatPostedAgo(c.last.at, asOf)}</span>
                </span>
                <span className="truncate text-label text-muted">
                  {c.post.title}
                  {c.post.removed && " · post removed"}
                </span>
                <span className={cn("truncate text-body", unread ? "text-ink" : "text-muted")}>
                  {c.last.fromMe && "You: "}
                  {c.last.body}
                </span>
              </span>
              {unread && (
                <span aria-hidden className="mt-1 flex min-w-5 shrink-0 items-center justify-center rounded-full bg-brand px-[6px] text-label text-white">
                  {c.unread}
                </span>
              )}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
