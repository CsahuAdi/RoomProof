import { DiscoverView } from "@/components/discover/discover-view";
import { getDiscoverData } from "@/lib/data";

export default async function DiscoverPage() {
  const data = await getDiscoverData();
  return <DiscoverView {...data} />;
}
