import type { Metadata } from "next";
import { Suspense } from "react";
import { FlowLayout } from "@/components/community/flow-layout";
import { ListingChecks, ReportsQueue } from "@/components/team/console";
import { getCampusListings, getTeamReports, getTeamUser, openReportCounts } from "@/lib/data";

export const metadata: Metadata = { title: "Verification console", robots: { index: false } };

async function Console() {
  await getTeamUser();
  const [{ open, recent, asOf }, { items }, openReports] = await Promise.all([getTeamReports(), getCampusListings(), openReportCounts()]);
  return (
    <>
      <ReportsQueue open={open} recent={recent} asOf={asOf} />
      <ListingChecks items={items} openReports={openReports} asOf={asOf} />
    </>
  );
}

/** The verification team's console: student reports and listing re-checks. Team accounts only. */
export default function Page() {
  return (
    <FlowLayout title="Verification console" subtitle="RoomProof verification team" backHref="/profile" backLabel="Back to profile">
      <Suspense fallback={<div role="status" aria-label="Loading console" className="h-64 animate-pulse rounded-md border border-line bg-surface" />}>
        <Console />
      </Suspense>
    </FlowLayout>
  );
}
