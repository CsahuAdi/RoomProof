"use client";

import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/cn";
import { useUnreadMessages } from "@/lib/store";

/** Round chat button with the unread count (mobile Board header). */
export function MessagesLink({ className }: { className?: string }) {
  const unread = useUnreadMessages();
  return (
    <Link
      href="/messages"
      aria-label={unread ? `Messages, ${unread} unread` : "Messages"}
      className={cn(
        "relative flex size-11 shrink-0 items-center justify-center rounded-full border border-line bg-surface shadow-panel",
        className,
      )}
    >
      <Icon src="/icons/m/chat.svg" size={22} />
      <UnreadBadge count={unread} className="absolute -top-1 -right-1" />
    </Link>
  );
}

export function UnreadBadge({ count, className }: { count: number; className?: string }) {
  if (count <= 0) return null;
  return (
    <span
      aria-hidden
      className={cn(
        "flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-surface bg-danger-strong px-1 text-[11px] leading-none font-bold text-white",
        className,
      )}
    >
      {count > 9 ? "9+" : count}
    </span>
  );
}

/** "Messages" menu row text with its count, for Profile. */
export function UnreadCount() {
  const unread = useUnreadMessages();
  return unread > 0 ? <span className="text-label text-brand">{unread} new</span> : null;
}
