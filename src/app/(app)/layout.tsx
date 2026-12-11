import { Suspense } from "react";
import { OfflineBanner } from "@/components/pwa/offline-banner";
import { BottomNav } from "@/components/shell/bottom-nav";
import { FlashToast } from "@/components/shell/flash-toast";
import { TopNav } from "@/components/shell/top-nav";
import { ViewerSeed } from "@/components/shell/viewer-seed";
import { getCurrentUser, getViewerState } from "@/lib/data";

/** The parts of the shell that need the session; streamed in after the static shell. */
async function SignedInShell() {
  const [user, state] = await Promise.all([getCurrentUser(), getViewerState()]);
  return (
    <>
      <ViewerSeed state={state} />
      <TopNav user={user} />
    </>
  );
}

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <Suspense fallback={<TopNav user={null} />}>
        <SignedInShell />
      </Suspense>
      <OfflineBanner />
      {/* Bottom padding keeps content clear of the fixed mobile tab bar. */}
      <div className="pb-[calc(72px+env(safe-area-inset-bottom))] lg:pb-0">{children}</div>
      {/* Reads the URL: routes whose URL isn't known at build time render it after load (they hide it anyway). */}
      <Suspense fallback={null}>
        <BottomNav />
      </Suspense>
      <FlashToast />
    </>
  );
}
