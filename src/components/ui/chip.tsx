import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * Filter chip (Figma "Filter chip" / "Desktop/Filter and choice chip").
 * touch:   44px tall, mobile kit
 * compact: 36px tall, desktop kit
 */
export function Chip({
  selected,
  density = "touch",
  icon,
  className,
  children,
  ...props
}: Omit<ComponentProps<"button">, "type"> & {
  selected: boolean;
  density?: "touch" | "compact";
  icon?: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cn(
        "inline-flex shrink-0 items-center justify-center gap-1 rounded-full border text-label whitespace-nowrap transition-colors",
        density === "touch" ? "min-h-11 px-[17px]" : "min-h-9 px-[13px]",
        selected
          ? "border-brand bg-brand-subtle text-brand-strong"
          : "border-line bg-surface text-ink hover:bg-brand-subtle",
        className,
      )}
      {...props}
    >
      {icon}
      {children}
    </button>
  );
}
