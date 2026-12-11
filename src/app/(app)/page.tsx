import { Suspense } from "react";
import { DiscoverView } from "@/components/discover/discover-view";
import { getCurrentUser, getDiscoverData } from "@/lib/data";

async function FirstName() {
  return (await getCurrentUser()).firstName;
}

export default async function DiscoverPage() {
  const data = await getDiscoverData();
  return (
    <DiscoverView
      {...data}
      firstName={
        <Suspense fallback="there">
          <FirstName />
        </Suspense>
      }
    />
  );
}
