"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { StatusBadge } from "@/components/ui/badges";
import { buttonClasses } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { formatINR } from "@/lib/format";
import { vacancyLine, verificationLabel } from "@/lib/listing";
import type { ListingWithDetail } from "@/lib/types";

/** Remembers that onboarding was seen, so a later sign-out lands on sign-in instead. */
function markOnboarded() {
  document.cookie = "roomproof_onboarded=1; path=/; max-age=31536000; samesite=lax";
}

const noopSubscribe = () => () => {};

/** Keeps ?next= so the student still lands where they were headed after signing in. */
function useSignInHref() {
  return useSyncExternalStore(noopSubscribe, () => `/sign-in${window.location.search}`, () => "/sign-in");
}

type Slide = { id: string; title: string; body: string; visual: ReactNode };

function CostVisual({ example }: { example: ListingWithDetail }) {
  const { listing, detail } = example;
  const rows = [{ label: "Rent", amount: listing.rent as number | null }, ...detail.monthlyExtras];
  return (
    <div className="flex h-full flex-col justify-center gap-2 px-6">
      <p className="text-label text-muted">{listing.name} · per month</p>
      <dl className="flex flex-col gap-1.5">
        {rows.map((r) => (
          <div key={r.label} className="flex justify-between text-body">
            <dt className="text-muted">{r.label}</dt>
            <dd>{r.amount === null ? "Included" : formatINR(r.amount)}</dd>
          </div>
        ))}
        <div className="flex justify-between border-t border-line pt-2 text-card">
          <dt>True monthly</dt>
          <dd className="text-brand">{formatINR(listing.trueMonthly)}</dd>
        </div>
      </dl>
    </div>
  );
}

function VerifiedVisual({ example, asOf }: { example: ListingWithDetail; asOf: string }) {
  const { listing } = example;
  return (
    <div className="relative h-full">
      <Image src={listing.photo.src} alt={listing.photo.alt} fill sizes="(max-width: 480px) 100vw, 400px" className="object-cover" />
      <div className="absolute inset-x-3 bottom-3 flex flex-col items-start gap-1 rounded-sm bg-surface/95 p-3">
        <StatusBadge tone="success">{verificationLabel(listing)}</StatusBadge>
        <p className="text-label text-muted">{vacancyLine(listing, asOf, "long")}</p>
      </div>
    </div>
  );
}

/** Mobile "Welcome / Onboarding" (Figma 1:1108): three swipeable slides, Skip and the email CTA. */
export function Onboarding({ example, asOf, className }: { example: ListingWithDetail; asOf: string; className?: string }) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const signInHref = useSignInHref();

  const slides: Slide[] = [
    {
      id: "near",
      title: "Find places near your college, not random listings.",
      body: "Every PG, hostel, and shared flat is mapped by actual walking time to your campus gate.",
      visual: (
        <Image
          src="/images/onboarding/student-walking.png"
          alt="Illustration of a student with a backpack walking past leafy Mumbai buildings towards a map pin"
          fill
          sizes="(max-width: 480px) 100vw, 400px"
          className="object-cover"
          priority
        />
      ),
    },
    {
      id: "cost",
      title: "Know the real monthly cost before you visit.",
      body: "Rent, food, electricity and Wi-Fi totalled upfront, so there are no surprises after you move in.",
      visual: <CostVisual example={example} />,
    },
    {
      id: "verified",
      title: "Checked by students, not brokers.",
      body: "Date-stamped vacancy checks, real tenant photos and candid reviews from seniors.",
      visual: <VerifiedVisual example={example} asOf={asOf} />,
    },
  ];

  const goTo = (i: number) => {
    const el = track.current;
    if (!el) return;
    el.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
  };

  return (
    <div className={cn("flex min-h-dvh flex-col justify-between p-4 pb-[max(16px,env(safe-area-inset-bottom))]", className)}>
      <header className="flex min-h-11 items-center justify-between">
        <p className="text-section text-brand">RoomProof</p>
        <Link
          href={signInHref}
          onClick={markOnboarded}
          className="flex min-h-11 items-center px-2 text-card text-muted hover:text-ink"
        >
          Skip
        </Link>
      </header>

      <main className="flex flex-1 flex-col justify-center py-6">
        <div
          ref={track}
          aria-roledescription="carousel"
          aria-label="What RoomProof does"
          onScroll={(e) => {
            const el = e.currentTarget;
            setIndex(Math.round(el.scrollLeft / el.clientWidth));
          }}
          className="flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {slides.map((s, i) => (
            <section
              key={s.id}
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${slides.length}`}
              aria-hidden={i !== index}
              className="flex w-full shrink-0 snap-center flex-col items-center gap-6"
            >
              <div className="relative h-60 w-full overflow-hidden rounded-md border border-line bg-surface shadow-card">
                {s.visual}
              </div>
              <div className="flex flex-col gap-2 px-2 text-center">
                {i === 0 ? <h1 className="text-display">{s.title}</h1> : <h2 className="text-display">{s.title}</h2>}
                <p className="text-body text-muted">{s.body}</p>
              </div>
            </section>
          ))}
        </div>
      </main>

      <footer className="flex flex-col gap-4 pb-2">
        <div className="flex items-center justify-center gap-2">
          {slides.map((s, i) => (
            <button
              key={s.id}
              type="button"
              aria-label={`Slide ${i + 1}`}
              aria-current={i === index ? "step" : undefined}
              onClick={() => goTo(i)}
              className="flex h-6 items-center justify-center px-0.5"
            >
              <span className={cn("block h-2 rounded-full transition-all", i === index ? "w-6 bg-brand" : "w-2 bg-line")} />
            </button>
          ))}
        </div>
        <Link href={signInHref} onClick={markOnboarded} className={buttonClasses({ className: "w-full px-4" })}>
          Continue with college email
        </Link>
      </footer>
    </div>
  );
}
