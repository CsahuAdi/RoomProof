"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/cn";
import type { User } from "@/lib/types";
import { DESKTOP_NAV, isActive } from "./nav-items";

export const SEARCH_INPUT_ID = "discover-search";

const roundButton =
  "flex size-11 items-center justify-center rounded-full border border-line bg-canvas hover:bg-brand-subtle";

/** Desktop top navigation (Figma "Desktop/Top navigation"), shown from `lg` up. */
/** `user` is null while the session is still loading; the profile chip waits for it. */
export function TopNav({ user }: { user: Pick<User, "firstName" | "lastName" | "avatar"> | null }) {
  const pathname = usePathname();
  const router = useRouter();
  const profileActive = isActive(pathname, "/profile", ["/profile", "/safety"]);

  const focusSearch = () => {
    const input = document.getElementById(SEARCH_INPUT_ID);
    if (input) {
      input.focus();
      input.scrollIntoView({ block: "center", behavior: "smooth" });
    } else {
      router.push(`/?focus=search`);
    }
  };

  return (
    <header className="sticky top-0 z-30 hidden border-b border-line bg-surface lg:block">
      <div className="mx-auto flex h-[72px] max-w-[1280px] items-center justify-between px-6 xl:px-8">
        <div className="flex h-full items-center gap-8">
          <Link href="/" className="text-section text-brand">
            RoomProof
          </Link>
          <nav aria-label="Primary" className="h-full">
            <ul className="flex h-full items-center gap-6">
              {DESKTOP_NAV.map((item) => {
                const active = isActive(pathname, item.href, "match" in item ? item.match : undefined);
                return (
                  <li key={item.href} className="h-full">
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex h-full items-center border-b-2 pt-[2px] text-card transition-colors",
                        active ? "border-brand text-brand" : "border-transparent text-muted hover:text-ink",
                      )}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <button type="button" aria-label="Search listings" className={roundButton} onClick={focusSearch}>
            <Icon src="/icons/d/nav-search.svg" size={20} />
          </button>
          <NotificationsButton />
          {user ? (
            <Link
              href="/profile"
              aria-current={profileActive ? "page" : undefined}
              className={cn(
                "flex items-center gap-2 rounded-full border py-[5px] pr-[13px] pl-[5px] text-label hover:bg-brand-subtle",
                profileActive ? "border-brand bg-brand-subtle text-brand-strong" : "border-line bg-canvas",
              )}
              aria-label={`Profile and settings for ${user.firstName}`}
            >
              <Avatar user={user} size={32} />
              {user.firstName}
              <Icon src="/icons/d/nav-profile-chevron.svg" size={16} />
            </Link>
          ) : (
            <span aria-hidden className="h-[44px] w-[120px] rounded-full border border-line bg-canvas" />
          )}
        </div>
      </div>
    </header>
  );
}

function NotificationsButton() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label="Notifications"
        aria-expanded={open}
        aria-controls="notifications-panel"
        className={roundButton}
        onClick={() => setOpen((o) => !o)}
      >
        <Icon src="/icons/d/nav-bell.svg" size={20} />
      </button>
      {open && (
        <div
          id="notifications-panel"
          role="region"
          aria-label="Notifications"
          className="absolute right-0 mt-2 w-72 rounded-md border border-line bg-surface p-4 shadow-card"
        >
          <p className="text-card">You&apos;re all caught up</p>
          <p className="mt-1 text-label text-muted">
            We&apos;ll let you know when a saved place changes price or vacancy.
          </p>
        </div>
      )}
    </div>
  );
}
