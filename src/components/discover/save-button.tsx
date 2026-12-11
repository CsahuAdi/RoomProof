"use client";

import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/cn";
import { useSaved } from "@/lib/store";

/**
 * Save heart. overlay = mobile kit (44px white disc over the photo),
 * plain = desktop kit ("Desktop/Save heart", 40px, no disc).
 */
export function SaveButton({
  id,
  name,
  variant,
  className,
}: {
  id: string;
  name: string;
  variant: "overlay" | "plain";
  className?: string;
}) {
  const saved = useSaved();
  const isSaved = saved.has(id);
  const kit = variant === "overlay" ? "m" : "d";
  return (
    <button
      type="button"
      aria-pressed={isSaved}
      aria-label={isSaved ? `Remove ${name} from saved` : `Save ${name}`}
      onClick={() => saved.toggle(id)}
      className={cn(
        "relative z-10 flex shrink-0 items-center justify-center rounded-full transition-transform active:scale-90",
        variant === "overlay"
          ? "size-11 border border-line bg-surface shadow-float"
          : "size-10 hover:bg-brand-subtle",
        className,
      )}
    >
      <Icon src={`/icons/${kit}/heart${isSaved ? "-saved" : ""}.svg`} size={20} />
    </button>
  );
}
