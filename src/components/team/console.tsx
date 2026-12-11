import Link from "next/link";
import type { ReactNode } from "react";
import { FlowCard } from "@/components/community/flow-layout";
import { formatPostedAgo, REPORT_REASONS } from "@/lib/board";
import { cn } from "@/lib/cn";
import type { TeamReport } from "@/lib/data";
import type { ListingWithDetail } from "@/lib/types";
import { formatAgo, pluralize } from "@/lib/format";
import { vacancyText, verificationLabel, verificationTone } from "@/lib/listing";
import { ListingCheck, ReportActions } from "./team-client";

const reasonLabel = (r: TeamReport["reason"]) => REPORT_REASONS.find((x) => x.id === r)?.label ?? r;

function Section({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3" aria-label={title}>
      <div className="flex flex-col gap-1">
        <h2 className="text-section">{title}</h2>
        {hint && <p className="text-body text-muted">{hint}</p>}
      </div>
      {children}
    </section>
  );
}

/** Open reports oldest first, so nothing waits too long; then the last few closed. */
export function ReportsQueue({ open, recent, asOf }: { open: TeamReport[]; recent: TeamReport[]; asOf: string }) {
  return (
    <Section
      title={open.length > 0 ? `Student reports · ${open.length} open` : "Student reports"}
      hint="Check each one on site or by phone, correct the listing, then close it."
    >
      {open.length === 0 ? (
        <FlowCard>
          <p className="text-body text-muted">No open reports. New ones from students show up here.</p>
        </FlowCard>
      ) : (
        <ul aria-label="Open reports" className="flex flex-col gap-3">
          {open.map((r) => (
            <li key={r.id}>
              <FlowCard className="sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                <div className="flex min-w-0 flex-col gap-1">
                  <p className="text-label text-warning">{reasonLabel(r.reason)}</p>
                  <Link href={`/listings/${r.listing.slug}`} className="text-card hover:underline">
                    {r.listing.name}
                  </Link>
                  {r.note && <p className="text-body whitespace-pre-line">{r.note}</p>}
                  <p className="text-label text-muted">
                    {r.reporter} · {formatPostedAgo(r.createdAt, asOf)}
                  </p>
                  {r.photo && (
                    <a href={r.photo} target="_blank" rel="noreferrer" className="mt-1 self-start">
                      {/* eslint-disable-next-line @next/next/no-img-element -- a student's uploaded data URL */}
                      <img src={r.photo} alt={`Photo from the report on ${r.listing.name}`} className="h-24 w-32 rounded-sm object-cover" />
                    </a>
                  )}
                </div>
                <ReportActions reportId={r.id} listingName={r.listing.name} />
              </FlowCard>
            </li>
          ))}
        </ul>
      )}
      {recent.length > 0 && (
        <details className="rounded-md border border-line bg-surface px-[17px] py-3">
          <summary className="cursor-pointer text-label text-muted">Recently closed ({recent.length})</summary>
          <ul className="mt-2 flex flex-col divide-y divide-line">
            {recent.map((r) => (
              <li key={r.id} className="flex items-baseline justify-between gap-3 py-2 text-body">
                <span className="min-w-0 truncate">
                  {r.listing.name} · {reasonLabel(r.reason)}
                </span>
                <span className="shrink-0 text-label text-muted">
                  {r.resolution === "fixed" ? "Fixed" : "Dismissed"}
                  {r.resolvedAt && ` · ${formatPostedAgo(r.resolvedAt, asOf)}`}
                </span>
              </li>
            ))}
          </ul>
        </details>
      )}
    </Section>
  );
}

/** Every listing with its current vacancy and verification, and an inline re-check. */
export function ListingChecks({ items, openReports, asOf }: { items: ListingWithDetail[]; openReports: Record<string, number>; asOf: string }) {
  return (
    <Section title="Listings" hint="Raising the count emails students who saved the listing with alerts on.">
      <ul aria-label="Listings" className="flex flex-col gap-3">
        {items.map(({ listing }) => {
          const reports = openReports[listing.id] ?? 0;
          return (
            <li key={listing.id}>
              <FlowCard>
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                  <Link href={`/listings/${listing.slug}`} className="text-card hover:underline">
                    {listing.name}
                  </Link>
                  {reports > 0 && <span className="text-label text-warning">{pluralize(reports, "open report")}</span>}
                </div>
                <p className="text-body text-muted">
                  <span className={cn(listing.vacancy.count === 0 && "text-ink")}>{vacancyText(listing)}</span> · confirmed{" "}
                  {formatAgo(listing.vacancyConfirmedAt, asOf)} ·{" "}
                  <span className={verificationTone(listing, asOf) === "fresh" ? "text-success" : "text-warning"}>{verificationLabel(listing)}</span>
                </p>
                <ListingCheck
                  listingId={listing.id}
                  listingName={listing.name}
                  count={listing.vacancy.count}
                  unit={listing.vacancy.unit}
                />
              </FlowCard>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
