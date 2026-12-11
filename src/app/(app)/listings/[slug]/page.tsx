import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { StatusBadge } from "@/components/ui/badges";
import { LinkButton } from "@/components/ui/button";
import { getDiscoverData, getListing, getListingSlugs } from "@/lib/data";
import { formatINR } from "@/lib/format";
import { typeTag, verificationLabel, verificationTone, walkLine } from "@/lib/listing";

export async function generateStaticParams() {
  const slugs = await getListingSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/listings/[slug]">): Promise<Metadata> {
  const listing = await getListing((await params).slug);
  return { title: listing?.name ?? "Listing" };
}

export default async function ListingPage({ params }: PageProps<"/listings/[slug]">) {
  const { slug } = await params;
  const [listing, { asOf }] = await Promise.all([getListing(slug), getDiscoverData()]);
  if (!listing) notFound();

  return (
    <main className="mx-auto max-w-3xl px-4 pt-4 pb-12 lg:px-6 lg:pt-8">
      <div className="relative aspect-[16/9] overflow-hidden rounded-md border border-line bg-line">
        <Image src={listing.photo.src} alt={listing.photo.alt} fill priority sizes="(min-width: 768px) 768px, 100vw" className="object-cover" />
      </div>
      <div className="mt-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-label text-muted">{typeTag(listing)}</p>
          <h1 className="text-display">{listing.name}</h1>
          <p className="mt-1 text-label text-muted">{walkLine(listing)}</p>
        </div>
        <StatusBadge tone={verificationTone(listing, asOf) === "fresh" ? "success" : "warning"}>
          {verificationLabel(listing)}
        </StatusBadge>
      </div>
      <dl className="mt-6 grid grid-cols-2 gap-3">
        <div className="rounded-md border border-line bg-surface p-4">
          <dt className="text-label text-muted">Rent</dt>
          <dd className="text-section">{formatINR(listing.rent)}</dd>
        </div>
        <div className="rounded-md border border-line bg-surface p-4">
          <dt className="text-label text-muted">True monthly</dt>
          <dd className="text-section text-brand">{formatINR(listing.trueMonthly)}</dd>
        </div>
      </dl>
      <p className="mt-6 text-body text-muted">
        The full listing page (cost breakdown, house rules, getting to college, reviews and visit planner) is part
        of the next milestone.
      </p>
      <LinkButton href="/" variant="secondary" className="mt-4">
        Back to Discover
      </LinkButton>
    </main>
  );
}
