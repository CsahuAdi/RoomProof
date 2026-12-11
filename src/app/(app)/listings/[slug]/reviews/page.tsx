import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { FlowLayout } from "@/components/community/flow-layout";
import { FlowSkeleton } from "@/components/community/flow-skeleton";
import { AskResidentButton, CategoryRatings, ReviewList } from "@/components/community/reviews";
import { getListing, getListingReviews, getListingSlugs, getReviewVotes } from "@/lib/data";
import type { ResidentReview } from "@/lib/types";

export async function generateStaticParams() {
  return (await getListingSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/listings/[slug]/reviews">): Promise<Metadata> {
  const listing = await getListing((await params).slug);
  return { title: listing ? `Resident reviews · ${listing.name}` : "Resident reviews" };
}

/** The list with live helpful counts (they include this student's own votes, so they are read per request). */
async function LiveReviewList({ slug, reviews, total }: { slug: string; reviews: ResidentReview[]; total: number }) {
  return <ReviewList reviews={reviews} total={total} votes={await getReviewVotes(slug)} />;
}

/** Resident reviews (Figma 1:1160). */
export default function Page({ params }: PageProps<"/listings/[slug]/reviews">) {
  return (
    <Suspense fallback={<FlowSkeleton title="Resident reviews" />}>
      <Reviews params={params} />
    </Suspense>
  );
}

async function Reviews({ params }: { params: PageProps<"/listings/[slug]/reviews">["params"] }) {
  const { slug } = await params;
  const data = await getListingReviews(slug);
  if (!data) notFound();
  const { listing, detail, ratings, reviews } = data;
  return (
    <FlowLayout
      title="Resident reviews"
      subtitle={`${listing.name} · ${detail.reviewCount} reviews`}
      backHref={`/listings/${listing.slug}`}
      backLabel="Back to listing"
      footer={<AskResidentButton listingId={listing.id} listingName={listing.name} />}
    >
      <CategoryRatings overall={detail.rating} ratings={ratings} />
      <Suspense fallback={<ReviewList reviews={reviews} total={detail.reviewCount} />}>
        <LiveReviewList slug={slug} reviews={reviews} total={detail.reviewCount} />
      </Suspense>
    </FlowLayout>
  );
}
