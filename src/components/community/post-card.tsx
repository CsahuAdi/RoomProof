import type { ReactNode } from "react";
import { StatusBadge } from "@/components/ui/badges";
import { areaLabel, formatPostedAgo } from "@/lib/board";
import { cn } from "@/lib/cn";
import { formatINR } from "@/lib/format";
import type { BoardPost } from "@/lib/types";

/**
 * Community post card.
 * mobile:  Figma 9:937 (all author tags teal)
 * desktop: Figma "Desktop/Post card" 78:1880 (a senior's handover gets the green tag)
 */
export function PostCard({
  post,
  asOf,
  variant,
  action,
}: {
  post: BoardPost;
  asOf: string;
  variant: "mobile" | "desktop";
  /** The footer button: Message on others' posts, Remove on your own. */
  action: ReactNode;
}) {
  const desktop = variant === "desktop";
  const place = [areaLabel(post.area), post.walkMinutes ? `${post.walkMinutes} min walk` : null].filter(Boolean).join(" · ");
  const tag =
    desktop && post.kind === "handover" ? (
      <StatusBadge tone="success" withIcon={false}>
        {post.authorTag}
      </StatusBadge>
    ) : (
      <span className="rounded-full bg-brand-subtle px-2 py-1 text-label whitespace-nowrap text-brand-strong">{post.authorTag}</span>
    );

  return (
    <article
      className={cn(
        "flex flex-col gap-3 rounded-md border border-line bg-surface p-[17px]",
        desktop ? "h-full justify-between shadow-aside" : "shadow-panel",
      )}
    >
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-3">
          {tag}
          <span className="text-label text-muted">{formatPostedAgo(post.postedAt, asOf)}</span>
        </div>
        <h2 className="text-section">{post.title}</h2>
        {post.body && <p className="text-body text-muted">{post.body}</p>}
        {post.photos && post.photos.length > 0 && (
          <ul className="flex gap-2 pt-1" aria-label="Room photos">
            {post.photos.map((src, i) => (
              <li key={i}>
                {/* eslint-disable-next-line @next/next/no-img-element -- local data URL */}
                <img src={src} alt={`Room photo ${i + 1}`} className="size-16 rounded-sm border border-line object-cover" />
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className={cn("flex items-center justify-between gap-3 border-t border-line", desktop ? "pt-[13px]" : "pt-[9px]")}>
        <div className="flex min-w-0 flex-col gap-[5.5px]">
          <p className="text-card text-brand">{formatINR(post.rent)}/mo</p>
          <p className="truncate text-label text-muted">{place}</p>
        </div>
        {action}
      </div>
    </article>
  );
}
