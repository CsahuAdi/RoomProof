"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { FlowFooter } from "@/components/community/flow-layout";
import { Button } from "@/components/ui/button";
import { MESSAGE_MAX } from "@/lib/board";
import { markRead, replyToConversation } from "@/lib/community-actions";
import { setUnreadMessages } from "@/lib/store";

/** Opening a conversation marks what the other student sent as read. */
export function MarkRead({ conversationKey }: { conversationKey: string }) {
  useEffect(() => {
    void markRead(conversationKey).then((result) => {
      if (result.ok) setUnreadMessages(result.unread);
    });
  }, [conversationKey]);
  return null;
}

export function ReplyForm({ conversationKey, name }: { conversationKey: string; name: string }) {
  const router = useRouter();
  const [text, setText] = useState("");
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (!text.trim()) return setError("Write a message first.");
        startTransition(async () => {
          const result = await replyToConversation({ key: conversationKey, text });
          if (!result.ok) return setError(result.error);
          setText("");
          router.refresh();
        });
      }}
    >
      <FlowFooter>
        <div className="flex w-full items-end gap-2 lg:max-w-none">
          <label className="flex min-w-0 flex-1 flex-col gap-1">
            <span className="sr-only">Reply to {name}</span>
            <textarea
              rows={2}
              value={text}
              maxLength={MESSAGE_MAX}
              placeholder={`Reply to ${name}`}
              onChange={(e) => {
                setText(e.target.value);
                setError(undefined);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) e.currentTarget.form?.requestSubmit();
              }}
              aria-invalid={error ? true : undefined}
              className="w-full resize-none rounded-sm border border-line bg-canvas px-[13px] py-[10px] text-body placeholder:text-muted focus:border-brand focus:shadow-[inset_0_0_0_1px_var(--color-brand)] focus:outline-none"
            />
            {error && (
              <span role="alert" className="text-label text-danger">
                {error}
              </span>
            )}
          </label>
          <Button type="submit" disabled={pending} className="shrink-0">
            {pending ? "Sending…" : "Send"}
          </Button>
        </div>
      </FlowFooter>
    </form>
  );
}
