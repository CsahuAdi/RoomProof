import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FlowLayout } from "@/components/community/flow-layout";
import { ReportForm } from "@/components/community/report-form";
import { getListing, getListingSlugs } from "@/lib/data";

export async function generateStaticParams() {
  return (await getListingSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/listings/[slug]/report">): Promise<Metadata> {
  const listing = await getListing((await params).slug);
  return { title: listing ? `Report an issue · ${listing.name}` : "Report an issue" };
}

export default async function Page({ params }: PageProps<"/listings/[slug]/report">) {
  const listing = await getListing((await params).slug);
  if (!listing) notFound();
  return (
    <FlowLayout title="Report an issue" subtitle={listing.name} backHref={`/listings/${listing.slug}`} backLabel="Back to listing">
      <ReportForm slug={listing.slug} />
    </FlowLayout>
  );
}
