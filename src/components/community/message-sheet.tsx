"use client";

import { useState, useTransition } from "react";
import { Button, LinkButton } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Sheet } from "@/components/ui/sheet";
import { TextArea } from "@/components/ui/text-field";
import { MESSAGE_MAX } from "@/lib/board";
import { sendMessage, type MessageSubject } from "@/lib/community-actions";

export interface MessageTarget {
  /** The post or listing the message is about. */
  subject: MessageSubject;
  /** Sheet title: "Message Kunal". */
  title: string;
  /** Who receives it, for the confirmation: "Kunal", "A current resident". */
  recipient: string;
  /** What the message is about, shown above the field. */
  context: string;
  draft: string;
}

/**
 * Message another verified student. Messages go through RoomProof so nobody's
 * phone number is shared until they choose to share it.
 */
export function MessageSheet({ target, onClose }: { target: MessageTarget | null; onClose: () => void }) {
  return (
    <Sheet open={target !== null} onClose={onClose} title={target?.title ?? "Message"}>
      {/* Keyed so each conversation starts from its own draft. */}
      {target && <MessageForm key={`${target.subject.kind}:${target.subject.id}`} target={target} onClose={onClose} />}
    </Sheet>
  );
}

function MessageForm({ target, onClose }: { target: MessageTarget; onClose: () => void }) {
  const [text, setText] = useState(target.draft);
  const [error, setError] = useState<string>();
  const [sent, setSent] = useState(false);
  const [pending, startTransition] = useTransition();

  if (sent) {
    return (
      <div className="flex flex-col items-start gap-3">
        <p className="flex items-center gap-2 text-card">
          <Icon src="/icons/m/badge-verified-check.svg" size={14} />
          Message sent
        </p>
        <p className="text-body text-muted">
          {target.subject.kind === "post"
            ? `${target.recipient} gets it in RoomProof Messages and by email. Their reply shows up in your Messages, and your phone number stays private.`
            : `${target.recipient} will get it through RoomProof. Your phone number stays private.`}
        </p>
        <div className="mt-2 flex w-full gap-2">
          <Button variant="secondary" onClick={onClose} className="flex-1">
            Done
          </Button>
          {target.subject.kind === "post" && (
            <LinkButton href="/messages" className="flex-1">
              Open messages
            </LinkButton>
          )}
        </div>
      </div>
    );
  }

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault();
        startTransition(async () => {
          const result = await sendMessage({ subject: target.subject, text });
          if (result.ok) setSent(true);
          else setError(result.error);
        });
      }}
    >
      <p className="rounded-sm bg-canvas px-3 py-2 text-label text-muted">{target.context}</p>
      <TextArea
        label="Your message"
        rows={5}
        value={text}
        maxLength={MESSAGE_MAX}
        onChange={(e) => {
          setText(e.target.value);
          setError(undefined);
        }}
        error={error}
        hint="Sent through RoomProof. Your phone number stays private."
      />
      <Button type="submit" disabled={pending || text.trim().length < 2} className="w-full">
        {pending ? "Sending…" : "Send message"}
      </Button>
    </form>
  );
}
