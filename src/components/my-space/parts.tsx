import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { StatusBadge } from "@/components/ui/badges";
import { LinkButton } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/cn";
import { verificationLabel, verificationTone } from "@/lib/listing";
import type { Listing, PipelineStage } from "@/lib/types";

const stageTone: Record<PipelineStage, string> = {
  "visit-planned": "bg-brand-subtle text-brand-strong",
  contacted: "bg-warning-bg text-warning",
  visited: "bg-success-bg text-success",
  rejected: "bg-danger-bg text-danger",
};

/** Shortlist stage pill: Visit planned (teal), Contacted (amber), Visited (green), Rejected (red). */
export function StagePill({ stage, children }: { stage: PipelineStage; children: ReactNode }) {
  return (
    <span className={cn("inline-flex shrink-0 rounded-full px-2 py-1 text-label whitespace-nowrap", stageTone[stage])}>
      {children}
    </span>
  );
}

/** "Verified 4 Dec": green while fresh, amber once it ages. */
export function VerifiedBadge({ listing, asOf, className }: { listing: Listing; asOf: string; className?: string }) {
  return (
    <StatusBadge tone={verificationTone(listing, asOf) === "fresh" ? "success" : "warning"} withIcon={false} className={className}>
      {verificationLabel(listing)}
    </StatusBadge>
  );
}

export function ListingThumb({ listing, size, className }: { listing: Listing; size: 80 | 96; className?: string }) {
  return (
    <span
      className={cn("relative block shrink-0 overflow-hidden rounded-sm border border-line", className)}
      style={{ width: size, height: size }}
    >
      <Image src={listing.photo.src} alt={listing.photo.alt} fill sizes={`${size}px`} className="object-cover" />
    </span>
  );
}

/** Checklist progress bar: teal while in progress, green once every item is checked. */
export function ChecklistProgress({ done, total }: { done: number; total: number }) {
  const complete = done >= total;
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between text-label">
        <span className="text-muted">Checklist progress</span>
        <span className={complete ? "text-success" : "text-ink"}>
          {done} / {total}
        </span>
      </div>
      <div
        role="progressbar"
        aria-label="Checklist progress"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={done}
        className={cn("h-2 overflow-hidden rounded-full border border-line bg-canvas", complete && "p-px")}
      >
        <div
          className={cn("h-full rounded-full", complete ? "bg-success-indicator" : "bg-brand")}
          style={{ width: `${(done / total) * 100}%` }}
        />
      </div>
    </div>
  );
}

/** Mobile "Top App Header": small label, screen title and the profile button. */
/** `actions` sit before the profile button (Board puts Messages there). */
export function ScreenHeader({ label, title, actions }: { label: string; title: string; actions?: ReactNode }) {
  return (
    <header className="flex items-center justify-between px-4 pt-4 pb-3 lg:hidden">
      <div className="flex flex-col gap-1">
        <p className="text-label text-muted">{label}</p>
        <h1 className="text-display">{title}</h1>
      </div>
      <div className="flex items-center gap-2">
        {actions}
        <Link
          href="/profile"
          aria-label="Profile"
          className="flex size-11 shrink-0 items-center justify-center rounded-full border border-line bg-surface shadow-panel"
        >
          <Icon src="/icons/m/profile.svg" size={22} />
        </Link>
      </div>
    </header>
  );
}

/** Empty state card (Figma "Shortlist empty state"). */
export function EmptyCard({ title, body, action }: { title: string; body: string; action?: { href: string; label: string } }) {
  return (
    <section className="flex flex-col items-center gap-[10px] rounded-[16px] border border-line bg-surface px-5 py-7 text-center shadow-panel">
      <h2 className="text-section">{title}</h2>
      <p className="text-body text-muted">{body}</p>
      {action && (
        <LinkButton href={action.href} className="mt-[6px] w-full">
          {action.label}
        </LinkButton>
      )}
    </section>
  );
}

/** Segmented tabs (Figma "Tab" / "Desktop/My Space tabs"). Panels are rendered by the caller. */
export function SegmentedTabs<T extends string>({
  tabs,
  value,
  onChange,
  label,
  className,
  tabClassName,
}: {
  tabs: readonly { id: T; label: string }[];
  value: T;
  onChange: (id: T) => void;
  label: string;
  className?: string;
  tabClassName?: string;
}) {
  return (
    <div role="tablist" aria-label={label} className={cn("flex rounded-md border border-line bg-surface", className)}>
      {tabs.map((tab) => {
        const selected = tab.id === value;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            id={`tab-${tab.id}`}
            aria-selected={selected}
            aria-controls={`panel-${tab.id}`}
            onClick={() => onChange(tab.id)}
            onKeyDown={(e) => {
              if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
              const i = tabs.findIndex((t) => t.id === value);
              const next = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
              onChange(next.id);
              document.getElementById(`tab-${next.id}`)?.focus();
            }}
            tabIndex={selected ? 0 : -1}
            className={cn(
              "flex items-center justify-center rounded-sm text-card whitespace-nowrap",
              selected ? "bg-brand text-white" : "text-muted hover:text-ink",
              tabClassName,
            )}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
