"use client";

import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { ContextHeader, roundIconButton } from "@/components/shell/context-header";
import { Button, LinkButton } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { SwitchRow } from "@/components/ui/switch";
import { cn } from "@/lib/cn";
import { shrinkPhoto } from "@/lib/photos";
import { updateVisit, useSaved, useVisits } from "@/lib/store";
import type { ChecklistItemId, ListingWithDetail, Visit } from "@/lib/types";
import {
  CHECKLIST,
  MAX_VISIT_PHOTOS,
  NO_FEE_WARNING,
  defaultVisit,
  formatVisitDate,
  formatVisitTime,
} from "@/lib/visits";

/**
 * Everything the planner edits. Nothing is stored until the student changes
 * something or taps Done; the first edit also saves the place.
 */
function useVisitPlan({ listing, detail }: ListingWithDetail, asOf: string) {
  const stored = useVisits()[listing.id];
  const saved = useSaved();
  const fallback = defaultVisit(listing.id, asOf);
  const visit: Visit = stored ?? fallback;
  const [status, setStatus] = useState("");

  const update = (patch: Partial<Omit<Visit, "listingId">>) => {
    updateVisit(fallback, patch);
    if (!saved.has(listing.id)) saved.toggle(listing.id);
  };

  return {
    visit,
    status,
    update,
    ensure: () => update({}),
    toggleItem: (id: ChecklistItemId) =>
      update({ checked: visit.checked.includes(id) ? visit.checked.filter((x) => x !== id) : [...visit.checked, id] }),
    addPhotos: async (files: FileList) => {
      const room = MAX_VISIT_PHOTOS - visit.photos.length;
      const picked = Array.from(files).slice(0, room);
      if (picked.length === 0) return setStatus(`You can keep up to ${MAX_VISIT_PHOTOS} photos per visit.`);
      try {
        const shrunk = await Promise.all(picked.map((f) => shrinkPhoto(f)));
        update({ photos: [...visit.photos, ...shrunk] });
        setStatus(`${shrunk.length === 1 ? "Photo" : `${shrunk.length} photos`} added.`);
      } catch {
        setStatus("That photo could not be read. Try another one.");
      }
    },
    removePhoto: (index: number) => update({ photos: visit.photos.filter((_, i) => i !== index) }),
    share: async () => {
      const when = `${formatVisitDate(visit.date)} at ${formatVisitTime(visit.time)}`;
      const text = `I'm visiting ${listing.name} (${detail.address}) on ${when}.`;
      const url = `${window.location.origin}/listings/${listing.slug}`;
      try {
        if (navigator.share) {
          await navigator.share({ title: `Visit: ${listing.name}`, text, url });
          return;
        }
        await navigator.clipboard.writeText(`${text} ${url}`);
        setStatus("Plan copied. Paste it to your friend.");
      } catch (err) {
        if ((err as DOMException).name !== "AbortError") setStatus("Could not share the plan from this browser.");
      }
    },
  };
}

type Plan = ReturnType<typeof useVisitPlan>;

/** Date or time box; the native picker sits invisibly on top so a tap anywhere opens it. */
function WhenField({
  label,
  type,
  value,
  display,
  icon,
  onChange,
  className,
}: {
  label: string;
  type: "date" | "time";
  value: string;
  display: string;
  icon?: string;
  onChange: (value: string) => void;
  className?: string;
}) {
  return (
    <label
      className={cn(
        "relative flex min-w-0 flex-1 flex-col rounded-sm border border-line bg-canvas p-[13px] focus-within:border-brand",
        className,
      )}
    >
      <span className="text-label text-muted">{label}</span>
      <span className="flex items-center gap-1 text-body">
        {icon && <Icon src={icon} size={16} />}
        {display}
      </span>
      <input
        type={type}
        value={value}
        required
        aria-label={`Visit ${label.toLowerCase()}`}
        onChange={(e) => e.target.value && onChange(e.target.value)}
        onClick={(e) => e.currentTarget.showPicker?.()}
        className="absolute inset-0 size-full cursor-pointer opacity-0"
      />
    </label>
  );
}

function Status({ plan }: { plan: Plan }) {
  return (
    <p role="status" className={cn("text-label text-muted", !plan.status && "sr-only")}>
      {plan.status}
    </p>
  );
}

/* ------------------------------------------------------------------ */
/* Mobile screen (Figma 1:708)                                         */
/* ------------------------------------------------------------------ */

function Card({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <section className={cn("flex flex-col gap-3 rounded-md border border-line bg-surface p-[17px] shadow-panel", className)}>
      {children}
    </section>
  );
}

function ChecklistRow({ label, checked, divided, onToggle }: { label: string; checked: boolean; divided: boolean; onToggle: () => void }) {
  return (
    <label className={cn("flex min-h-11 cursor-pointer items-center gap-3 py-3", divided && "border-t border-line")}>
      <input type="checkbox" checked={checked} onChange={onToggle} className="peer sr-only" />
      <span
        aria-hidden
        className="relative size-5 shrink-0 rounded-[4px] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand"
      >
        {checked ? (
          <span className="absolute top-1/2 -left-px flex size-[22px] -translate-y-1/2 items-center justify-center overflow-clip rounded-[4px] border border-black bg-brand p-px">
            <Icon src="/icons/d/toggle-knob-on.svg" size={20} />
          </span>
        ) : (
          <span className="absolute inset-0 rounded-[4px] border border-line bg-surface" />
        )}
      </span>
      <span className="text-body">{label}</span>
    </label>
  );
}

export function MobilePlanner({ item, asOf }: { item: ListingWithDetail; asOf: string }) {
  const router = useRouter();
  const plan = useVisitPlan(item, asOf);
  const { visit } = plan;
  const { listing } = item;

  const back = () => (window.history.length > 1 ? router.back() : router.push("/visits"));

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
        <h1 className="text-card">Visit planner</h1>
        <p className="truncate text-label text-muted">{listing.name}</p>
      </ContextHeader>

      <main className="flex flex-col gap-4 px-4 pt-4 pb-8">
        <Card>
          <h2 className="text-card">When are you visiting?</h2>
          <div className="flex gap-2">
            <WhenField
              label="Date"
              type="date"
              value={visit.date}
              display={formatVisitDate(visit.date)}
              icon="/icons/m/calendar.svg"
              onChange={(date) => plan.update({ date })}
              className="gap-1"
            />
            <WhenField
              label="Time"
              type="time"
              value={visit.time}
              display={formatVisitTime(visit.time)}
              icon="/icons/m/clock.svg"
              onChange={(time) => plan.update({ time })}
              className="gap-1"
            />
          </div>
          <SwitchRow
            checked={visit.withFriend}
            onChange={(withFriend) => plan.update({ withFriend })}
            label="Bring a friend"
            description="Safer to inspect rooms in pairs"
          />
          <Button variant="secondary" className="w-full gap-1 px-[17px]!" onClick={plan.share}>
            <Icon src="/icons/m/share.svg" size={18} />
            Share plan
          </Button>
          <Status plan={plan} />
        </Card>

        <p role="note" className="flex items-start gap-2 rounded-md border border-line bg-danger-bg px-[17px] py-[13px] text-body text-danger">
          <Icon src="/icons/m/alert-danger.svg" size={20} className="mt-[2px]" />
          {NO_FEE_WARNING}
        </p>

        <Card>
          <div className="flex items-center justify-between">
            <h2 className="text-card">On-site checklist</h2>
            <p className="text-label text-brand">
              {visit.checked.length} / {CHECKLIST.length} checked
            </p>
          </div>
          <fieldset>
            <legend className="sr-only">On-site checklist for {listing.name}</legend>
            {CHECKLIST.map((c, i) => {
              const checked = visit.checked.includes(c.id);
              return (
                <ChecklistRow
                  key={c.id}
                  label={c.label}
                  checked={checked}
                  divided={!checked && i > 0}
                  onToggle={() => plan.toggleItem(c.id)}
                />
              );
            })}
          </fieldset>
        </Card>

        <Card>
          <h2 className="text-card">Visit photos &amp; notes</h2>
          {visit.photos.length > 0 && (
            <ul className="grid grid-cols-3 gap-2">
              {visit.photos.map((src, i) => (
                <li key={i} className="relative aspect-square overflow-hidden rounded-sm border border-line">
                  {/* eslint-disable-next-line @next/next/no-img-element -- local data URL */}
                  <img src={src} alt={`Visit photo ${i + 1} of ${listing.name}`} className="size-full object-cover" />
                  <button
                    type="button"
                    onClick={() => plan.removePhoto(i)}
                    aria-label={`Remove photo ${i + 1}`}
                    className="absolute top-1 right-1 flex size-8 items-center justify-center rounded-full border border-line bg-surface"
                  >
                    <Icon src="/icons/m/close.svg" size={16} />
                  </button>
                </li>
              ))}
            </ul>
          )}
          {visit.photos.length < MAX_VISIT_PHOTOS && (
            <label className="flex min-h-[72px] cursor-pointer flex-col items-center justify-center gap-1 rounded-sm border border-dashed border-brand bg-brand-subtle px-[13px] py-[15px] text-center text-label text-brand focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-brand">
              <input
                type="file"
                accept="image/*"
                multiple
                className="sr-only"
                onChange={(e) => {
                  if (e.target.files?.length) void plan.addPhotos(e.target.files);
                  e.target.value = "";
                }}
              />
              <Icon src="/icons/m/camera-plus.svg" size={22} />
              Add room photos for your shortlist
            </label>
          )}
        </Card>
      </main>

      <div className="fixed inset-x-0 bottom-0 z-30 flex gap-2 border-t border-line bg-surface px-4 pt-[13px] pb-[max(12px,env(safe-area-inset-bottom))]">
        <LinkButton href={`/listings/${listing.slug}/report`} variant="secondary" className="flex-1 px-[15px]!">
          Report a mismatch
        </LinkButton>
        <Button
          className="w-[175px] shrink-0 px-4!"
          onClick={() => {
            plan.ensure();
            router.push("/visits");
          }}
        >
          Done
        </Button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Desktop drawer (Figma "Desktop/Visit planner drawer" 78:2345)       */
/* ------------------------------------------------------------------ */

function DesktopChecklistItem({ label, checked, onToggle }: { label: string; checked: boolean; onToggle: () => void }) {
  return (
    <label className="flex min-h-7 cursor-pointer items-center gap-2 py-1">
      <input type="checkbox" checked={checked} onChange={onToggle} className="peer sr-only" />
      <span
        aria-hidden
        className="relative size-4 shrink-0 rounded-[4px] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand"
      >
        {checked ? (
          <span className="absolute top-1/2 -left-px flex size-[18px] -translate-y-1/2 items-center justify-center overflow-clip rounded-[4px] border border-transparent bg-brand p-px">
            <Icon src="/icons/d/checkbox-check.svg" size={16} />
          </span>
        ) : (
          <span className="absolute inset-0 rounded-[4px] border border-line bg-surface" />
        )}
      </span>
      <span className="text-body">{label}</span>
    </label>
  );
}

export function PlannerDrawer({ item, asOf, onDone }: { item: ListingWithDetail; asOf: string; onDone: () => void }) {
  const plan = useVisitPlan(item, asOf);
  const { visit } = plan;
  const { listing } = item;

  return (
    <aside
      aria-labelledby="planner-title"
      className="sticky top-24 flex flex-col gap-4 rounded-md border border-line bg-surface p-[25px] shadow-[0_8px_12px_#1f2a2a1a]"
    >
      <div className="flex items-center justify-between gap-3 border-b border-line pb-[13px]">
        <div className="flex min-w-0 flex-col gap-[2.5px] pt-[5.5px]">
          <p className="text-label text-brand">Visit planner</p>
          <h2 id="planner-title" className="truncate text-section">
            {listing.name}
          </h2>
        </div>
        <Button variant="secondary" size="md" className="px-[17px]! text-card!" onClick={plan.share}>
          Share plan
        </Button>
      </div>

      <div className="flex gap-2">
        <WhenField
          label="Date"
          type="date"
          value={visit.date}
          display={formatVisitDate(visit.date)}
          onChange={(date) => plan.update({ date })}
          className="gap-[2px] pb-[15px]"
        />
        <WhenField
          label="Time"
          type="time"
          value={visit.time}
          display={formatVisitTime(visit.time)}
          onChange={(time) => plan.update({ time })}
          className="gap-[2px] pb-[15px]"
        />
      </div>

      <SwitchRow
        checked={visit.withFriend}
        onChange={(withFriend) => plan.update({ withFriend })}
        label="Bring a friend"
        density="compact"
        labelClassName="text-card"
      />

      <p role="note" className="flex items-start gap-2 rounded-md border border-line bg-danger-bg p-[13px] text-label text-danger">
        <Icon src="/icons/m/alert-danger.svg" size={20} />
        {NO_FEE_WARNING}
      </p>

      <fieldset className="flex flex-col gap-1">
        <legend className="flex w-full items-start justify-between">
          <span className="text-card">On-site checklist</span>
          <span className="text-label text-brand">
            {visit.checked.length} / {CHECKLIST.length}
          </span>
        </legend>
        {CHECKLIST.map((c) => (
          <DesktopChecklistItem
            key={c.id}
            label={c.label}
            checked={visit.checked.includes(c.id)}
            onToggle={() => plan.toggleItem(c.id)}
          />
        ))}
      </fieldset>

      <Status plan={plan} />

      <div className="flex gap-2 border-t border-line pt-[9px]">
        <LinkButton href={`/listings/${listing.slug}/report`} variant="secondary" className="flex-1 px-4!">
          Report a mismatch
        </LinkButton>
        <Button
          className="flex-1"
          onClick={() => {
            plan.ensure();
            onDone();
          }}
        >
          Done
        </Button>
      </div>
    </aside>
  );
}
