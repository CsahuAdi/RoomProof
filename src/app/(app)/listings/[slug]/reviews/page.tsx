import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FlowLayout } from "@/components/community/flow-layout";
import { AskResidentButton, CategoryRatings, ReviewList } from "@/components/community/reviews";
import { getCurrentUser, getListing, getListingReviews, getListingSlugs } from "@/lib/data";

export async function generateStaticParams() {
  return (await getListingSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/listings/[slug]/reviews">): Promise<Metadata> {
  const listing = await getListing((await params).slug);
  return { title: listing ? `Resident reviews · ${listing.name}` : "Resident reviews" };
}

/** Resident reviews (Figma 1:1160). */
export default async function Page({ params }: PageProps<"/listings/[slug]/reviews">) {
  const [data, user] = await Promise.all([getListingReviews((await params).slug), getCurrentUser()]);
  if (!data) notFound();
  const { listing, detail, ratings, reviews } = data;
  return (
    <FlowLayout
      title="Resident reviews"
      subtitle={`${listing.name} · ${detail.reviewCount} reviews`}
      backHref={`/listings/${listing.slug}`}
      backLabel="Back to listing"
      footer={<AskResidentButton listingId={listing.id} listingName={listing.name} firstName={user.firstName} />}
    >
      <CategoryRatings overall={detail.rating} ratings={ratings} />
      <ReviewList reviews={reviews} total={detail.reviewCount} />
    </FlowLayout>
  );
}
