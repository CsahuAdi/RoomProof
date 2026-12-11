import Link from "next/link";
import type { ReactNode } from "react";
import { ContextHeader, roundIconButton } from "@/components/shell/context-header";
import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/cn";

/**
 * Focused flow (Reviews, Post to board, Report an issue).
 * Phones: contextual header with a back button and a sticky bottom action bar (Figma 9:628).
 * Desktop has no frames for these flows, so they follow "Profile & settings" (77:1928):
 * a centred 760px column, a screen title and the action right-aligned under the content.
 */
export function FlowLayout({
  title,
  subtitle,
  backHref,
  backLabel,
  progress,
  footer,
  children,
}: {
  title: string;
  subtitle?: string;
  backHref: string;
  backLabel: string;
  /** 0–1: the teal progress bar under the header (Post to board). */
  progress?: number;
  footer?: ReactNode;
  children: ReactNode;
}) {
  // A plain wrapper first: on navigation Next scrolls to the segment's first
  // non-sticky element, which would otherwise be <main> and hide the header's offset.
  return (
    <div>
      <div className="sticky top-0 z-20 lg:hidden">
        <ContextHeader
          start={
            <Link href={backHref} aria-label={backLabel} className={roundIconButton}>
              <Icon src="/icons/m/back.svg" size={20} />
            </Link>
          }
          end={<span aria-hidden className="size-11 shrink-0" />}
        >
          <h1 className="text-card">{title}</h1>
          {subtitle && <p className="truncate text-label text-muted">{subtitle}</p>}
        </ContextHeader>
        {progress !== undefined && (
          <div
            role="progressbar"
            aria-label="Progress"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress * 100)}
            className="h-1 bg-line"
          >
            <div className="h-full bg-brand" style={{ width: `${progress * 100}%` }} />
          </div>
        )}
      </div>

      <main className="flex flex-col gap-4 px-4 pt-4 pb-8 lg:mx-auto lg:max-w-[760px] lg:gap-6 lg:px-8 lg:pt-8 lg:pb-16">
        <div className="hidden flex-col items-start gap-2 lg:flex">
          <Link href={backHref} className="flex items-center gap-1 text-label text-brand hover:underline">
            <Icon src="/icons/m/back.svg" size={20} />
            {backLabel}
          </Link>
          <h1 className="text-display">{title}</h1>
          {subtitle && <p className="text-body text-muted">{subtitle}</p>}
        </div>
        {children}
        {footer && <FlowFooter>{footer}</FlowFooter>}
      </main>
    </div>
  );
}

/** Sticky bottom action bar on phones; a right-aligned row under the content on desktop. */
export function FlowFooter({ children }: { children: ReactNode }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface px-4 pt-[13px] pb-[max(12px,env(safe-area-inset-bottom))] lg:static lg:flex lg:justify-end lg:border-0 lg:bg-transparent lg:p-0">
      {children}
    </div>
  );
}

/** White panel used across the flows (Figma "Background+Border+Shadow", r14, p17). */
export function FlowCard({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <section className={cn("flex flex-col gap-3 rounded-md border border-line bg-surface p-[17px] shadow-panel", className)}>
      {children}
    </section>
  );
}
