import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CostAside, GettingToCollegePanel, ReviewsPanel, RulesPanel } from "@/components/listing/desktop-sections";
import { DesktopGallery, MobilePhoto } from "@/components/listing/gallery";
import { ListingSkeleton } from "@/components/listing/listing-skeleton";
import { MobileActionBar } from "@/components/listing/listing-actions";
import {
  HighlightsCard,
  MonthlyCostCard,
  OneTimeCostsCard,
  ReviewCard,
  RulesCard,
  TravelCard,
} from "@/components/listing/panels";
import { SectionTabs } from "@/components/listing/section-tabs";
import { ContextHeader, roundIconButton } from "@/components/shell/context-header";
import { BrandPill, OutlinePill, StatusBadge } from "@/components/ui/badges";
import { Icon } from "@/components/ui/icon";
import { getListingPage, getListingSlugs } from "@/lib/data";
import { formatAgo, pluralize } from "@/lib/format";
import { sharingLabel, vacancyLine, verificationLabel, verificationTone } from "@/lib/listing";
import type { Listing } from "@/lib/types";

export async function generateStaticParams() {
  const slugs = await getListingSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/listings/[slug]">): Promise<Metadata> {
  const data = await getListingPage((await params).slug);
  if (!data) return { title: "Listing" };
  const { listing, detail } = data;
  return {
    title: listing.name,
    description: `${listing.type} for ${listing.gender.toLowerCase()} in ${detail.address}, ${listing.walkMinutes} min walk to campus.`,
  };
}

/** "Vacant: 2 beds · 1 day ago" (the detail page drops Discover's "confirmed"). */
function vacancyLong(listing: Listing, asOf: string) {
  return `Vacant: ${pluralize(listing.vacancy.count, listing.vacancy.unit)} · ${formatAgo(listing.vacancyConfirmedAt, asOf, "long")}`;
}

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "costs", label: "Costs" },
  { id: "location", label: "Location" },
  { id: "rules", label: "Rules" },
];

type Params = PageProps<"/listings/[slug]">["params"];

/**
 * The slug is read inside Suspense so every listing link shares one prefetched
 * shell; cards prefetch their own listing on top of it (`prefetch={true}`).
 */
export default function ListingPage({ params }: PageProps<"/listings/[slug]">) {
  return (
    <div>
      <Suspense fallback={<ListingSkeleton />}>
        <Listing params={params} />
      </Suspense>
    </div>
  );
}

async function Listing({ params }: { params: Params }) {
  const data = await getListingPage((await params).slug);
  if (!data) notFound();
  const { listing, detail, asOf } = data;
  const fresh = verificationTone(listing, asOf) === "fresh";
  const verified = (
    <StatusBadge tone={fresh ? "success" : "warning"} withIcon={false}>
      {verificationLabel(listing)}
    </StatusBadge>
  );

  return (
    <>
      <ContextHeader
        start={
          <Link href="/" aria-label="Back to Discover" className={roundIconButton}>
            <Icon src="/icons/m/back.svg" size={20} />
          </Link>
        }
        end={
          <Link href={`/listings/${listing.slug}/report`} aria-label="Report an issue" className={roundIconButton}>
            <Icon src="/icons/m/flag.svg" size={20} />
          </Link>
        }
      >
        <span className="text-card">{listing.name}</span>
      </ContextHeader>

      <main>
        {/* Mobile (Figma 1:356) */}
        <div className="flex flex-col gap-6 px-4 pt-4 pb-8 lg:hidden">
          <section className="flex flex-col gap-3">
            <MobilePhoto gallery={detail.gallery} />
            <div className="flex flex-col gap-1">
              <div className="flex flex-wrap items-center gap-2">
                <BrandPill>{listing.type}</BrandPill>
                <OutlinePill>
                  {listing.gender} · {sharingLabel(listing)}
                </OutlinePill>
              </div>
              <h1 className="text-display">{listing.name}</h1>
              <p className="text-body text-muted">
                {detail.address} · {listing.walkMinutes} min walk to campus
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <StatusBadge tone={fresh ? "success" : "warning"} icon={fresh ? "/icons/m/badge-verified-check.svg" : undefined}>
                {verificationLabel(listing)}
              </StatusBadge>
              <StatusBadge tone="success" icon="/icons/m/badge-vacant.svg">
                {vacancyLong(listing, asOf)}
              </StatusBadge>
              {listing.noBrokerage && <BrandPill icon="/icons/m/badge-no-brokerage.svg">No brokerage</BrandPill>}
            </div>
          </section>
          <MonthlyCostCard listing={listing} detail={detail} />
          <OneTimeCostsCard detail={detail} />
          <TravelCard listing={listing} detail={detail} />
          <RulesCard listing={listing} detail={detail} />
          <HighlightsCard detail={detail} />
          <section className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h2 className="text-card">What residents say</h2>
              <Link href={`/listings/${listing.slug}/reviews`} className="text-label text-brand hover:underline">
                See all {detail.reviewCount}
              </Link>
            </div>
            {detail.reviews.slice(0, 2).map((r) => (
              <ReviewCard key={r.id} review={r} surface="card" />
            ))}
          </section>
        </div>

        {/* Desktop: 1024 (Figma 77:2065) and 1440 (Figma 77:1417) */}
        <div className="mx-auto hidden max-w-[1280px] flex-col gap-6 px-6 py-6 lg:flex xl:px-8">
          <DesktopGallery gallery={detail.gallery} />
          <div className="hidden xl:block">
            <SectionTabs tabs={[...TABS, { id: "reviews", label: `Reviews (${detail.reviewCount})` }]} />
          </div>
          <div className="grid grid-cols-12 items-start gap-6 xl:gap-8">
            <div className="col-span-7 flex flex-col gap-4 xl:col-span-8 xl:gap-6">
              <section id="overview" className="flex scroll-mt-24 flex-col gap-4 xl:gap-3">
                <div className="flex flex-wrap items-center gap-1 xl:gap-2">
                  <BrandPill className="hidden! xl:inline-flex!">
                    {listing.type} · {listing.gender} · {sharingLabel(listing)}
                  </BrandPill>
                  {verified}
                  <StatusBadge tone="success" withIcon={false}>
                    <span className="xl:hidden">{vacancyLine(listing, asOf, "short")}</span>
                    <span className="hidden xl:inline">{vacancyLong(listing, asOf)}</span>
                  </StatusBadge>
                  {listing.noBrokerage && <BrandPill>No brokerage</BrandPill>}
                </div>
                <h1 className="text-display xl:text-hero">{listing.name}</h1>
                <p className="text-body text-muted">
                  {detail.address} · {listing.walkMinutes} min walk to{" "}
                  <span className="xl:hidden">campus</span>
                  <span className="hidden xl:inline">college gate</span>
                </p>
              </section>
              <GettingToCollegePanel listing={listing} detail={detail} />
              <RulesPanel listing={listing} detail={detail} />
              <ReviewsPanel listing={listing} detail={detail} />
            </div>
            <div className="col-span-5 self-stretch xl:col-span-4">
              <CostAside listing={listing} detail={detail} />
            </div>
          </div>
        </div>
      </main>

      <MobileActionBar id={listing.id} name={listing.name} slug={listing.slug} />
    </>
  );
}
