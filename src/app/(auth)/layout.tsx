import Link from "next/link";

/** Signed-out chrome: desktop top bar and footer (Figma "Desktop/Top navigation", signed out; "Desktop/Footer"). */
export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="hidden border-b border-line bg-canvas lg:block">
        <div className="mx-auto flex h-[72px] max-w-[1280px] items-center justify-between px-6 xl:px-8">
          <Link href="/welcome" className="text-section text-brand">
            RoomProof
          </Link>
          <p className="text-label text-muted">Mumbai Campus Housing · Verified by Students</p>
        </div>
      </header>
      <div className="flex flex-1 flex-col">{children}</div>
      <footer className="hidden border-t border-line bg-surface lg:block">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-y-3 px-6 py-4 text-label text-muted xl:px-8">
          <p>RoomProof · Student-verified off-campus housing</p>
          <p>Never pay a visit fee before seeing the room.</p>
        </div>
      </footer>
    </div>
  );
}
