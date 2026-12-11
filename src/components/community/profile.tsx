"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { ContextHeader, roundIconButton } from "@/components/shell/context-header";
import { Avatar } from "@/components/ui/avatar";
import { UnreadCount } from "@/components/messages/messages-link";
import { StatusBadge } from "@/components/ui/badges";
import { buttonClasses } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { Sheet } from "@/components/ui/sheet";
import { SwitchRow } from "@/components/ui/switch";
import { signOut } from "@/lib/auth-actions";
import { cn } from "@/lib/cn";
import { clearDeviceData, usePreference } from "@/lib/store";
import type { User } from "@/lib/types";

type Props = { user: User };

const ALERTS = {
  label: "Vacancy & visit alerts",
  description: "Get notified when saved PGs confirm new beds",
};

/** Profile: mobile (Figma 1:1380) and desktop "Profile & settings" (Figma 77:1928). */
export function ProfileScreen({ user }: Props) {
  return (
    <>
      <MobileProfile user={user} />
      <DesktopProfile user={user} />
    </>
  );
}

function ProfileAvatar({ user, size }: { user: User; size: 64 | 80 }) {
  return <Avatar user={user} size={size} className="border border-line" />;
}

/** "3rd yr · Computer Engg", or what there is of it. */
function studyLine(user: User) {
  return [user.year, user.course].filter(Boolean).join(" · ");
}

function VerifiedStudent({ user }: { user: User }) {
  return (
    <StatusBadge tone="success" className="self-start">
      {user.role === "team" ? "RoomProof verification team" : "Verified student"}
    </StatusBadge>
  );
}

/* ------------------------------------------------------------------ */
/* Mobile                                                              */
/* ------------------------------------------------------------------ */

function MobileProfile({ user }: Props) {
  const router = useRouter();
  const [alertsOpen, setAlertsOpen] = useState(false);
  const [alerts, setAlerts] = usePreference("vacancyAlerts");
  const back = () => (window.history.length > 1 ? router.back() : router.push("/"));

  return (
    <div className="lg:hidden">
      <ContextHeader
        start={
          <button type="button" onClick={back} aria-label="Back" className={roundIconButton}>
            <Icon src="/icons/m/back.svg" size={20} />
          </button>
        }
        end={<span aria-hidden className="size-11 shrink-0" />}
      >
        <h1 className="text-section">Profile</h1>
      </ContextHeader>

      <main className="flex flex-col gap-4 px-4 pt-4 pb-8">
        <section className="flex items-center gap-3 rounded-md border border-line bg-surface p-[17px] shadow-panel">
          <ProfileAvatar user={user} size={64} />
          <div className="flex min-w-0 flex-col gap-1">
            <h2 className="text-section">
              {user.firstName} {user.lastName}
            </h2>
            <p className="text-body text-muted">{studyLine(user) || "Add your year and course"}</p>
            <div className="flex flex-wrap items-center gap-3">
              <VerifiedStudent user={user} />
              <Link href="/profile/details" className="text-label text-brand hover:underline">
                Edit details
              </Link>
            </div>
          </div>
        </section>

        {user.role === "team" && (
          <MenuCard label="Verification team">
            <MenuLink href="/team" icon="/icons/m/badge-verified-check.svg">
              Verification console
            </MenuLink>
          </MenuCard>
        )}

        <MenuCard label="Your activity">
          <MenuLink href="/profile/posts" icon="/icons/m/posts.svg">
            My posts
          </MenuLink>
          <MenuLink href="/messages" icon="/icons/m/chat.svg" extra={<UnreadCount />}>
            Messages
          </MenuLink>
          <MenuLink href="/saved" icon="/icons/m/heart-outline.svg">
            Saved
          </MenuLink>
          <MenuLink href="/visits" icon="/icons/m/calendar-check.svg">
            Visits
          </MenuLink>
        </MenuCard>

        <MenuCard label="Settings and help">
          <MenuRow icon="/icons/m/bell.svg" onClick={() => setAlertsOpen(true)}>
            Notification settings
          </MenuRow>
          <MenuLink href="/safety" icon="/icons/m/shield.svg">
            Help and safety tips
          </MenuLink>
        </MenuCard>

        <form action={signOut} onSubmit={clearDeviceData}>
          <button
            type="submit"
            className="flex min-h-12 w-full items-center justify-center gap-1 rounded-md border border-line bg-surface px-[17px] text-card text-danger hover:bg-danger-bg active:opacity-80"
          >
            <Icon src="/icons/m/logout.svg" size={18} />
            Log out
          </button>
        </form>
      </main>

      <Sheet open={alertsOpen} onClose={() => setAlertsOpen(false)} title="Notification settings">
        <SwitchRow checked={alerts} onChange={setAlerts} label={ALERTS.label} description={ALERTS.description} />
      </Sheet>
    </div>
  );
}

function MenuCard({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <nav aria-label={label} className="overflow-clip rounded-md border border-line bg-surface shadow-card">
      <ul className="divide-y divide-line">{children}</ul>
    </nav>
  );
}

const menuRow = "flex min-h-12 w-full items-center justify-between px-4 py-[14px] text-left text-body hover:bg-canvas";

function MenuLink({ href, icon, children, extra }: { href: string; icon: string; children: string; extra?: ReactNode }) {
  return (
    <li>
      <Link href={href} className={menuRow}>
        <span className="flex items-center gap-3">
          <Icon src={icon} size={20} />
          {children}
        </span>
        <span className="flex items-center gap-2">
          {extra}
          <Icon src="/icons/m/chevron-right.svg" size={20} />
        </span>
      </Link>
    </li>
  );
}

function MenuRow({ icon, onClick, children }: { icon: string; onClick: () => void; children: string }) {
  return (
    <li>
      <button type="button" onClick={onClick} className={menuRow} aria-haspopup="dialog">
        <span className="flex items-center gap-3">
          <Icon src={icon} size={20} />
          {children}
        </span>
        <Icon src="/icons/m/chevron-right.svg" size={20} />
      </button>
    </li>
  );
}

/* ------------------------------------------------------------------ */
/* Desktop                                                             */
/* ------------------------------------------------------------------ */

function DesktopProfile({ user }: Props) {
  const [alerts, setAlerts] = usePreference("vacancyAlerts");
  const row = "px-6! py-4!";

  return (
    <main className="mx-auto hidden max-w-[760px] flex-col gap-6 px-8 pt-8 pb-16 lg:flex">
      <h1 className="text-display">Profile &amp; settings</h1>

      <section className="flex items-center gap-4 rounded-md border border-line bg-surface p-[25px] shadow-aside">
        <ProfileAvatar user={user} size={80} />
        <div className="flex min-w-0 flex-col gap-1">
          <h2 className="text-section">
            {user.firstName} {user.lastName}
          </h2>
          <p className="text-body text-muted">{[studyLine(user), user.email].filter(Boolean).join(" · ")}</p>
          <VerifiedStudent user={user} />
        </div>
        <Link href="/profile/details" className={buttonClasses({ variant: "secondary", className: "ml-auto shrink-0 px-[17px]" })}>
          Edit details
        </Link>
      </section>

      {user.role === "team" && (
        <Link
          href="/team"
          className="flex items-center justify-between gap-3 rounded-md border border-line bg-surface px-6 py-4 shadow-card-desktop hover:bg-canvas"
        >
          <span className="flex flex-col">
            <span className="text-card">Verification console</span>
            <span className="text-label text-muted">Student reports, vacancy re-checks and alerts</span>
          </span>
          <Icon src="/icons/m/chevron-right.svg" size={20} />
        </Link>
      )}

      <section aria-label="Settings" className="divide-y divide-line overflow-clip rounded-md border border-line bg-surface shadow-card-desktop">
        <SwitchRow
          density="large"
          checked={alerts}
          onChange={setAlerts}
          label={ALERTS.label}
          description={ALERTS.description}
          labelClassName="text-card"
          className={row}
        />
        <SwitchRow
          density="large"
          checked={false}
          onChange={() => {}}
          disabled
          label="Dark appearance"
          description="Switch between warm cream and deep slate surfaces · coming soon"
          labelClassName="text-card"
          className={row}
        />
        <Link href="/safety" className={cn("flex items-center justify-between gap-3 hover:bg-canvas", row)}>
          <span className="flex flex-col">
            <span className="text-card">Help and safety tips</span>
            <span className="text-label text-muted">How to spot fake listings and advance-fee scams</span>
          </span>
          <Icon src="/icons/m/chevron-right.svg" size={20} />
        </Link>
      </section>

      <form action={signOut} onSubmit={clearDeviceData} className="flex justify-end">
        <button type="submit" className={buttonClasses({ variant: "secondary", className: "px-[37px]" })}>
          Log out
        </button>
      </form>
    </main>
  );
}
