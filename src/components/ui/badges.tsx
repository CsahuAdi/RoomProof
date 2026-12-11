import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Icon } from "./icon";

type Tone = "success" | "warning";

const toneClasses: Record<Tone, string> = {
  success: "bg-success-bg text-success",
  warning: "bg-warning-bg text-warning",
};

const toneIcon: Record<Tone, string> = {
  success: "/icons/m/badge-verified.svg",
  warning: "/icons/m/badge-clock-warning.svg",
};

/** Status badge (Figma "Status badge"). Icon is optional — the desktop kit omits it. */
export function StatusBadge({
  tone,
  children,
  withIcon = true,
  className,
}: {
  tone: Tone;
  children: ReactNode;
  withIcon?: boolean;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-1 text-label whitespace-nowrap",
        toneClasses[tone],
        className,
      )}
    >
      {withIcon && <Icon src={toneIcon[tone]} size={14} />}
      {children}
    </span>
  );
}

/** Notice banner (Figma "Notice banner", warning tone). */
export function NoticeBanner({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p
      role="note"
      className={cn(
        "flex items-center gap-2 rounded-md border border-line bg-warning-bg px-[17px] py-[13px] text-label text-warning",
        className,
      )}
    >
      <Icon src="/icons/m/shield-warning.svg" size={20} />
      {children}
    </p>
  );
}

/** Small white pill used over photos, e.g. "PG · Boys". */
export function PhotoTag({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "absolute rounded-full border border-line bg-surface px-[9px] py-[5px] text-label whitespace-nowrap",
        className,
      )}
    >
      {children}
    </span>
  );
}
