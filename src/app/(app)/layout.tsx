import { OfflineBanner } from "@/components/pwa/offline-banner";
import { BottomNav } from "@/components/shell/bottom-nav";
import { TopNav } from "@/components/shell/top-nav";
import { getCurrentUser } from "@/lib/data";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  return (
    <>
      <TopNav user={user} />
      <OfflineBanner />
      {/* Bottom padding keeps content clear of the fixed mobile tab bar. */}
      <div className="pb-[calc(72px+env(safe-area-inset-bottom))] lg:pb-0">{children}</div>
      <BottomNav />
    </>
  );
}
