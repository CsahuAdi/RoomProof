import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export const roundIconButton =
  "flex size-11 shrink-0 items-center justify-center rounded-full border border-line bg-surface hover:bg-brand-subtle active:opacity-80";

/**
 * Mobile contextual header (Figma "Contextual Header"): a round button on each
 * side and a centred title. Hidden from `lg`, where the top navigation takes over.
 */
export function ContextHeader({ start, end, children }: { start: ReactNode; end: ReactNode; children: ReactNode }) {
  return (
    <header
      className={cn(
        "sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-line bg-canvas px-4 pt-3 pb-[13px] lg:hidden",
      )}
    >
      {start}
      <div className="min-w-0 flex-1 truncate text-center">{children}</div>
      {end}
    </header>
  );
}
