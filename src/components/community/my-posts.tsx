import { EmptyCard } from "@/components/my-space/parts";
import type { BoardPost } from "@/lib/types";
import { PostCard } from "./post-card";
import { RemovePostButton } from "./remove-post-button";

/** The student's own board posts, with Remove once the room is taken. */
export function MyPosts({ posts, asOf }: { posts: BoardPost[]; asOf: string }) {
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
          action={<RemovePostButton postId={post.id} className="px-[17px]!" />}
        />
      ))}
    </div>
  );
}
