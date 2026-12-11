"use client";

import type { ReactNode } from "react";
import { BudgetRange } from "@/components/ui/budget-range";
import { Chip } from "@/components/ui/chip";
import { SwitchRow } from "@/components/ui/switch";
import { OPTIONS, toggleIn, type Filters } from "@/lib/filters";
import { cn } from "@/lib/cn";

type Props = {
  value: Filters;
  onChange: (next: Filters) => void;
};

function Group({ title, compact, children }: { title: string; compact?: boolean; children: ReactNode }) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className={cn("mb-2 w-full", compact ? "text-label text-muted" : "text-card")}>{title}</legend>
      <div className={cn("flex flex-wrap", compact ? "gap-1" : "gap-2")}>{children}</div>
    </fieldset>
  );
}

/** Full filter set — mobile "Filters" bottom sheet, and the dialog on `lg`. */
export function FilterSheetFields({ value: f, onChange }: Props) {
  const set = (patch: Partial<Filters>) => onChange({ ...f, ...patch });
  return (
    <div className="flex flex-col gap-6">
      <BudgetRange variant="range" value={f.budget} onChange={(budget) => set({ budget })} />

      <Group title="Max walk time to college">
        {OPTIONS.walk.map((o) => (
          <Chip key={o.value} selected={f.walkMax === o.value} onClick={() => set({ walkMax: o.value })}>
            {o.label}
          </Chip>
        ))}
        <Chip selected={f.walkMax === null} onClick={() => set({ walkMax: null })}>
          Any
        </Chip>
      </Group>

      <Group title="Accommodation type">
        {OPTIONS.types.map((t) => (
          <Chip key={t} selected={f.types.includes(t)} onClick={() => set({ types: toggleIn(f.types, t) })}>
            {t}
          </Chip>
        ))}
      </Group>

      <Group title="Gender">
        {OPTIONS.genders.map((g) => (
          <Chip key={g} selected={f.genders.includes(g)} onClick={() => set({ genders: toggleIn(f.genders, g) })}>
            {g}
          </Chip>
        ))}
      </Group>

      <Group title="Food & essentials">
        {OPTIONS.essentials.map((o) => (
          <Chip
            key={o.value}
            selected={f.essentials.includes(o.value)}
            onClick={() => set({ essentials: toggleIn(f.essentials, o.value) })}
          >
            {o.label}
          </Chip>
        ))}
      </Group>

      <Group title="Curfew">
        {OPTIONS.curfew.map((o) => (
          <Chip key={o.value} selected={f.curfew.includes(o.value)} onClick={() => set({ curfew: toggleIn(f.curfew, o.value) })}>
            {o.label}
          </Chip>
        ))}
      </Group>

      <Group title="Sharing">
        {OPTIONS.sharing.map((s) => (
          <Chip key={s} selected={f.sharing.includes(s)} onClick={() => set({ sharing: toggleIn(f.sharing, s) })}>
            {s}
          </Chip>
        ))}
      </Group>

      <div className="flex flex-col gap-3 border-t border-line pt-[9px]">
        <SwitchRow
          checked={f.verifiedRecent}
          onChange={(verifiedRecent) => set({ verifiedRecent })}
          label="Verified in last 14 days"
          description="Checked recently by a student or senior"
        />
        <SwitchRow
          checked={f.noBrokerage}
          onChange={(noBrokerage) => set({ noBrokerage })}
          label="No brokerage"
          description="Direct owner or current tenant listings only"
        />
      </div>
    </div>
  );
}

/** Persistent filter sidebar on the wide Discover layout ("Desktop/Filter sidebar"). */
export function FilterSidebar({
  value: f,
  onChange,
  onReset,
  onMoreFilters,
}: Props & { onReset: () => void; onMoreFilters: () => void }) {
  const set = (patch: Partial<Filters>) => onChange({ ...f, ...patch });
  return (
    <aside
      aria-label="Filters"
      className="flex flex-col gap-4 rounded-md border border-line bg-surface p-[17px] shadow-[0_1px_1px_#1f2a2a0f]"
    >
      <div className="flex items-center justify-between border-b border-line pb-[9px]">
        <h2 className="text-card">Filters</h2>
        <button type="button" onClick={onReset} className="rounded-sm px-2 py-1 text-label text-brand hover:bg-brand-subtle">
          Reset
        </button>
      </div>

      <BudgetRange variant="max" value={f.budget} onChange={(budget) => set({ budget })} />

      <Group title="Walk time to college" compact>
        {OPTIONS.walk.map((o) => (
          <Chip
            key={o.value}
            density="compact"
            selected={f.walkMax === o.value}
            onClick={() => set({ walkMax: f.walkMax === o.value ? null : o.value })}
          >
            {o.label.replace(" ", "")}
          </Chip>
        ))}
      </Group>

      <Group title="Type & Sharing" compact>
        {OPTIONS.types.map((t) => (
          <Chip key={t} density="compact" selected={f.types.includes(t)} onClick={() => set({ types: toggleIn(f.types, t) })}>
            {t}
          </Chip>
        ))}
        {OPTIONS.sharing.map((s) => (
          <Chip key={s} density="compact" selected={f.sharing.includes(s)} onClick={() => set({ sharing: toggleIn(f.sharing, s) })}>
            {s}
          </Chip>
        ))}
      </Group>

      <Group title="Gender & Food" compact>
        {OPTIONS.genders.map((g) => (
          <Chip key={g} density="compact" selected={f.genders.includes(g)} onClick={() => set({ genders: toggleIn(f.genders, g) })}>
            {g}
          </Chip>
        ))}
        <Chip
          density="compact"
          selected={f.essentials.includes("food")}
          onClick={() => set({ essentials: toggleIn(f.essentials, "food") })}
        >
          Food included
        </Chip>
        <Chip
          density="compact"
          selected={f.essentials.includes("wifi")}
          onClick={() => set({ essentials: toggleIn(f.essentials, "wifi") })}
        >
          Wi-Fi
        </Chip>
      </Group>

      <div className="flex flex-col gap-2 border-t border-line pt-[9px]">
        <SwitchRow
          density="compact"
          checked={f.verifiedRecent}
          onChange={(verifiedRecent) => set({ verifiedRecent })}
          label="Verified in last 14 days"
        />
        <SwitchRow
          density="compact"
          checked={f.noBrokerage}
          onChange={(noBrokerage) => set({ noBrokerage })}
          label="No brokerage"
        />
      </div>

      <button
        type="button"
        onClick={onMoreFilters}
        className="-mt-1 self-start rounded-sm px-2 py-1 text-label text-brand hover:bg-brand-subtle"
      >
        More filters: curfew, mess
      </button>
    </aside>
  );
}
