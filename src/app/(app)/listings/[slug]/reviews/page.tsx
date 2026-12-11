import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ComingSoon } from "@/components/shell/coming-soon";
import { getListingPage, getListingSlugs } from "@/lib/data";

export const metadata: Metadata = { title: "Resident reviews" };

export async function generateStaticParams() {
  return (await getListingSlugs()).map((slug) => ({ slug }));
}

export default async function Page({ params }: PageProps<"/listings/[slug]/reviews">) {
  const data = await getListingPage((await params).slug);
  if (!data) notFound();
  return (
    <ComingSoon
      title={`Reviews of ${data.listing.name}`}
      description={`All ${data.detail.reviewCount} resident reviews with category ratings for safety, food, water and the owner.`}
      backHref={`/listings/${data.listing.slug}`}
      backLabel="Back to listing"
    />
  );
}
