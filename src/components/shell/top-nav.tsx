"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { UnreadBadge } from "@/components/messages/messages-link";
import { Avatar } from "@/components/ui/avatar";
import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/cn";
import { useUnreadMessages } from "@/lib/store";
import type { User } from "@/lib/types";
import { DESKTOP_NAV, isActive } from "./nav-items";

export const SEARCH_INPUT_ID = "discover-search";

const roundButton =
  "flex size-11 items-center justify-center rounded-full border border-line bg-canvas hover:bg-brand-subtle";

type NavUser = Pick<User, "firstName" | "lastName" | "avatar">;

/**
 * Desktop top navigation (Figma "Desktop/Top navigation"), shown from `lg` up.
 * `user` is null while the session is still loading; the profile chip waits for it.
 * Only the active-state parts read the URL, each inside its own Suspense, so
 * routes whose URL isn't known at build time still prerender the bar.
 */
export function TopNav({ user }: { user: NavUser | null }) {
  const router = useRouter();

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
            <Suspense fallback={<NavLinks pathname={null} />}>
              <CurrentNavLinks />
            </Suspense>
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <button type="button" aria-label="Search listings" className={roundButton} onClick={focusSearch}>
            <Icon src="/icons/d/nav-search.svg" size={20} />
          </button>
          <NotificationsButton />
          {user ? (
            <Suspense fallback={<ProfileChip user={user} pathname={null} />}>
              <CurrentProfileChip user={user} />
            </Suspense>
          ) : (
            <span aria-hidden className="h-[44px] w-[120px] rounded-full border border-line bg-canvas" />
          )}
        </div>
      </div>
    </header>
  );
}

function CurrentNavLinks() {
  return <NavLinks pathname={usePathname()} />;
}

function NavLinks({ pathname }: { pathname: string | null }) {
  return (
    <ul className="flex h-full items-center gap-6">
      {DESKTOP_NAV.map((item) => {
        const active = pathname !== null && isActive(pathname, item.href, "match" in item ? item.match : undefined);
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
  );
}

function CurrentProfileChip({ user }: { user: NavUser }) {
  return <ProfileChip user={user} pathname={usePathname()} />;
}

function ProfileChip({ user, pathname }: { user: NavUser; pathname: string | null }) {
  const active = pathname !== null && isActive(pathname, "/profile", ["/profile", "/safety"]);
  return (
    <Link
      href="/profile"
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex items-center gap-2 rounded-full border py-[5px] pr-[13px] pl-[5px] text-label hover:bg-brand-subtle",
        active ? "border-brand bg-brand-subtle text-brand-strong" : "border-line bg-canvas",
      )}
      aria-label={`Profile and settings for ${user.firstName}`}
    >
      <Avatar user={user} size={32} />
      {user.firstName}
      <Icon src="/icons/d/nav-profile-chevron.svg" size={16} />
    </Link>
  );
}

function NotificationsButton() {
  const [open, setOpen] = useState(false);
  const unread = useUnreadMessages();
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
        aria-label={unread ? `Notifications, ${unread} unread messages` : "Notifications"}
        aria-expanded={open}
        aria-controls="notifications-panel"
        className={cn(roundButton, "relative")}
        onClick={() => setOpen((o) => !o)}
      >
        <Icon src="/icons/d/nav-bell.svg" size={20} />
        <UnreadBadge count={unread} className="absolute -top-1 -right-1" />
      </button>
      {open && (
        <div
          id="notifications-panel"
          role="region"
          aria-label="Notifications"
          className="absolute right-0 mt-2 w-72 rounded-md border border-line bg-surface p-4 shadow-card"
        >
          {unread > 0 ? (
            <>
              <p className="text-card">
                {unread} unread {unread === 1 ? "message" : "messages"}
              </p>
              <p className="mt-1 text-label text-muted">Students replied about board posts.</p>
            </>
          ) : (
            <>
              <p className="text-card">You&apos;re all caught up</p>
              <p className="mt-1 text-label text-muted">
                We&apos;ll let you know when a saved place changes price or vacancy.
              </p>
            </>
          )}
          <Link
            href="/messages"
            onClick={() => setOpen(false)}
            className="mt-3 inline-flex text-label text-brand hover:underline"
          >
            Open messages
          </Link>
        </div>
      )}
    </div>
  );
}
