"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { EmptyCard, ScreenHeader } from "@/components/my-space/parts";
import { NoticeBanner } from "@/components/ui/badges";
import { Button, LinkButton } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { Icon } from "@/components/ui/icon";
import { BOARD_CATEGORIES, BOARD_GUIDELINES, inCategory, type BoardCategory } from "@/lib/board";
import { cn } from "@/lib/cn";
import { removeMyPost, useMyPosts } from "@/lib/store";
import type { BoardPost, User } from "@/lib/types";
import { MessageSheet, type MessageTarget } from "./message-sheet";
import { PostCard } from "./post-card";

type Props = { posts: BoardPost[]; user: User; asOf: string };

const COLLEGE_ONLY = "Open to students of this college only.";

const EMPTY_BODY: Record<BoardCategory, string> = {
  rooms: "No rooms posted right now. Seniors usually post handovers before each semester ends.",
  roommate: "Nobody is looking for a roommate right now. Post your own request and classmates will see it.",
  leaving: "No seniors are handing over rooms right now. Check back near the end of the semester.",
};

/** Community Board: mobile (Figma 1:1008) and desktop (Figma 77:1841). */
export function BoardView({ posts, user, asOf }: Props) {
  const [category, setCategory] = useState<BoardCategory>("rooms");
  const [target, setTarget] = useState<MessageTarget | null>(null);
  const mine = useMyPosts();

  const visible = useMemo(
    () =>
      [...Object.values(mine), ...posts]
        .filter((p) => inCategory(p, category))
        .sort((a, b) => b.postedAt.localeCompare(a.postedAt)),
    [mine, posts, category],
  );

  const message = (post: BoardPost) =>
    setTarget({
      to: post.id,
      title: `Message ${post.authorName}`,
      recipient: post.authorName,
      context: post.title,
      draft: `Hi ${post.authorName}, is this still available? I'm ${user.firstName}, ${user.year} ${user.course}. Could we meet on campus this week?`,
    });

  const action = (post: BoardPost, variant: "mobile" | "desktop") =>
    post.authorId === user.id ? (
      <Button
        variant="secondary"
        className={variant === "desktop" ? "min-h-11! px-[17px]!" : "px-[17px]!"}
        onClick={() => {
          if (window.confirm("Remove your post from the board?")) removeMyPost(post.id);
        }}
      >
        Remove
      </Button>
    ) : variant === "mobile" ? (
      <Button variant="secondary" className="gap-1! px-[17px]!" onClick={() => message(post)} aria-label={`Message ${post.authorName} about ${post.title}`}>
        <Icon src="/icons/m/chat.svg" size={18} />
        Message
      </Button>
    ) : (
      <Button variant="secondary" className="min-h-11! px-[17px]!" onClick={() => message(post)} aria-label={`Message ${post.authorName} about ${post.title}`}>
        Message
      </Button>
    );

  const chips = (variant: "mobile" | "desktop") => (
    <div
      role="group"
      aria-label="Post type"
      className={cn(
        "flex",
        variant === "mobile" ? "scrollbar-none -mx-4 gap-[6px] overflow-x-auto px-4" : "flex-wrap gap-2",
      )}
    >
      {BOARD_CATEGORIES.map((c) => (
        <Chip
          key={c.id}
          selected={c.id === category}
          onClick={() => setCategory(c.id)}
          className={variant === "desktop" ? "min-h-10!" : undefined}
        >
          {c.label}
        </Chip>
      ))}
    </div>
  );

  const empty = <EmptyCard title="Nothing here yet" body={EMPTY_BODY[category]} action={{ href: "/board/new", label: "Post to board" }} />;

  return (
    <>
      {/* Mobile */}
      <div className="lg:hidden">
        <ScreenHeader label="Verified college peers" title="Board" />
        <main className="flex flex-col gap-4 px-4 pb-24">
          <NoticeBanner tone="brand">{COLLEGE_ONLY}</NoticeBanner>
          {chips("mobile")}
          {visible.length === 0
            ? empty
            : visible.map((post) => <PostCard key={post.id} post={post} asOf={asOf} variant="mobile" action={action(post, "mobile")} />)}
        </main>
        <Link
          href="/board/new"
          className="fixed right-4 bottom-[calc(80px+env(safe-area-inset-bottom))] z-20 flex min-h-12 items-center gap-2 rounded-md bg-brand px-6 py-3 text-card text-white shadow-[0_4px_6px_#0f7f7347] hover:opacity-94 active:opacity-80"
        >
          <Icon src="/icons/m/plus.svg" size={20} />
          Post
        </Link>
      </div>

      {/* Desktop */}
      <main className="mx-auto hidden max-w-[1280px] grid-cols-12 items-start gap-6 px-6 py-6 lg:grid xl:px-8">
        <section aria-labelledby="board-title" className="col-span-8 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-y-3">
            <h1 id="board-title" className="text-display">
              Community board
            </h1>
            {chips("desktop")}
          </div>
          <NoticeBanner tone="brand">{COLLEGE_ONLY}</NoticeBanner>
          {visible.length === 0 ? (
            empty
          ) : (
            <div className="grid grid-cols-2 gap-4">
              {visible.map((post) => (
                <PostCard key={post.id} post={post} asOf={asOf} variant="desktop" action={action(post, "desktop")} />
              ))}
            </div>
          )}
        </section>
        <aside className="col-span-4 flex flex-col gap-4 rounded-md border border-line bg-surface p-[25px] shadow-aside">
          <h2 className="text-section">Share a room or find a flatmate</h2>
          <p className="text-body text-muted">
            Graduating seniors and students looking for a roommate can post directly here. Every post is tagged with your
            verified college year.
          </p>
          <LinkButton href="/board/new" className="w-full">
            Post a room or request
          </LinkButton>
          <ul className="flex flex-col gap-1 border-t border-line pt-[13px] text-label text-muted">
            {BOARD_GUIDELINES.map((rule) => (
              <li key={rule}>• {rule}</li>
            ))}
          </ul>
        </aside>
      </main>

      <MessageSheet target={target} onClose={() => setTarget(null)} />
    </>
  );
}
