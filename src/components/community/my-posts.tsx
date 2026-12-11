"use client";

import { EmptyCard } from "@/components/my-space/parts";
import { Button } from "@/components/ui/button";
import { removeMyPost, useMyPosts } from "@/lib/store";
import { PostCard } from "./post-card";

/** The student's own board posts, with Remove once the room is taken. */
export function MyPosts({ asOf }: { asOf: string }) {
  const posts = Object.values(useMyPosts()).sort((a, b) => b.postedAt.localeCompare(a.postedAt));
  if (posts.length === 0) {
    return (
      <EmptyCard
        title="You haven't posted yet"
        body="Handing over your room or looking for a flatmate? Post it for verified students from your college."
        action={{ href: "/board/new", label: "Post to board" }}
      />
    );
  }
  return (
    <div className="flex flex-col gap-4 lg:grid lg:grid-cols-2 lg:items-stretch">
      {posts.map((post) => (
        <PostCard
          key={post.id}
          post={post}
          asOf={asOf > post.postedAt ? asOf : post.postedAt}
          variant="mobile"
          action={
            <Button
              variant="secondary"
              className="px-[17px]!"
              onClick={() => {
                if (window.confirm("Remove your post from the board?")) removeMyPost(post.id);
              }}
            >
              Remove
            </Button>
          }
        />
      ))}
    </div>
  );
}
