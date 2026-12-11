import { OfflineBanner } from "@/components/pwa/offline-banner";
import { BottomNav } from "@/components/shell/bottom-nav";
import { FlashToast } from "@/components/shell/flash-toast";
import { TopNav } from "@/components/shell/top-nav";
import { PipelineSeed } from "@/components/my-space/pipeline-seed";
import { getCurrentUser, getUserPipeline } from "@/lib/data";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const [user, pipeline] = await Promise.all([getCurrentUser(), getUserPipeline()]);
  return (
    <>
      <PipelineSeed pipeline={pipeline} />
      <TopNav user={user} />
      <OfflineBanner />
      {/* Bottom padding keeps content clear of the fixed mobile tab bar. */}
      <div className="pb-[calc(72px+env(safe-area-inset-bottom))] lg:pb-0">{children}</div>
      <BottomNav />
      <FlashToast />
    </>
  );
}
