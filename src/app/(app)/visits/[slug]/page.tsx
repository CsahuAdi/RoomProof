import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { MySpaceScreen } from "@/components/my-space/my-space";
import { getListing, getListingSlugs, getMySpaceData } from "@/lib/data";

export async function generateStaticParams() {
  const slugs = await getListingSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/visits/[slug]">): Promise<Metadata> {
  const listing = await getListing((await params).slug);
  return { title: listing ? `Visit planner · ${listing.name}` : "Visit planner" };
}

export default async function VisitPlannerPage({ params }: PageProps<"/visits/[slug]">) {
  const { slug } = await params;
  if (!(await getListing(slug))) notFound();
  const { items, asOf } = await getMySpaceData();
  return <MySpaceScreen items={items} asOf={asOf} screen="planner" slug={slug} />;
}
