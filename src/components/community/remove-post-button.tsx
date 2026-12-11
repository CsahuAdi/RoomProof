"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { removePost } from "@/lib/community-actions";
import { flash } from "@/lib/flash";

/** Takes the student's own post off the board, then re-reads the page. */
export function RemovePostButton({ postId, className }: { postId: string; className?: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  return (
    <Button
      variant="secondary"
      className={className}
      disabled={pending}
      onClick={() => {
        if (!window.confirm("Remove your post from the board?")) return;
        startTransition(async () => {
          const result = await removePost(postId);
          flash(result.ok ? "Post removed" : result.error);
          router.refresh();
        });
      }}
    >
      {pending ? "Removing…" : "Remove"}
    </Button>
  );
}
