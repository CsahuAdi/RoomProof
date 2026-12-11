import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ComingSoon } from "@/components/shell/coming-soon";
import { getListingPage, getListingSlugs } from "@/lib/data";

export const metadata: Metadata = { title: "Report an issue" };

export async function generateStaticParams() {
  return (await getListingSlugs()).map((slug) => ({ slug }));
}

export default async function Page({ params }: PageProps<"/listings/[slug]/report">) {
  const data = await getListingPage((await params).slug);
  if (!data) notFound();
  return (
    <ComingSoon
      title="Report an issue"
      description={`Flag wrong prices, a filled vacancy, fake photos or an unsafe situation at ${data.listing.name}. Reports go to the verification team.`}
      backHref={`/listings/${data.listing.slug}`}
      backLabel="Back to listing"
    />
  );
}
