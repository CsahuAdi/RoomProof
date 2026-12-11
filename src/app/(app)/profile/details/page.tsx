import type { Metadata } from "next";
import { Suspense } from "react";
import { DetailsForm } from "@/components/community/details-form";
import { FlowSkeleton } from "@/components/community/flow-skeleton";
import { FlowLayout } from "@/components/community/flow-layout";
import { getCurrentUser } from "@/lib/data";
import { safeNext } from "@/lib/session-token";

export const metadata: Metadata = { title: "Your details" };

type SearchParams = PageProps<"/profile/details">["searchParams"];

async function Details({ searchParams }: { searchParams: SearchParams }) {
  const [params, user] = await Promise.all([searchParams, getCurrentUser()]);
  const setup = params.setup === "1";
  const next = setup ? safeNext(typeof params.next === "string" ? params.next : "/") : "/profile";
  return (
    <FlowLayout
      title={setup ? "Tell classmates who you are" : "Your details"}
      subtitle={setup ? "One step before you start" : undefined}
      backHref={setup ? next : "/profile"}
      backLabel={setup ? "Skip for now" : "Back to profile"}
    >
      <DetailsForm user={user} setup={setup} next={next} />
    </FlowLayout>
  );
}

/** Name, year and course. `?setup=1` is the step after a new student's first sign-in. */
export default function Page({ searchParams }: PageProps<"/profile/details">) {
  return (
    <Suspense fallback={<FlowSkeleton title="Your details" />}>
      <Details searchParams={searchParams} />
    </Suspense>
  );
}
