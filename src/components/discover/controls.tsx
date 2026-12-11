"use client";

import { Chip } from "@/components/ui/chip";
import { Icon } from "@/components/ui/icon";
import { SEARCH_INPUT_ID } from "@/components/shell/top-nav";
import { cn } from "@/lib/cn";
import { BUDGET_CAP, OPTIONS, toggleIn, type Filters, type SortKey } from "@/lib/filters";
import { LG_QUERY, useMediaQuery } from "@/lib/use-media-query";

/** Search field: mobile "Search bar" (with the all-filters button) / "Desktop/Search field". */
export function SearchField({
  value,
  onChange,
  onOpenFilters,
  activeFilters,
}: {
  value: string;
  onChange: (q: string) => void;
  onOpenFilters: () => void;
  activeFilters: number;
}) {
  const isDesktop = useMediaQuery(LG_QUERY);
  const isWide = useMediaQuery("(min-width: 80rem)");
  return (
    <div
      role="search"
      className="flex min-h-12 items-center gap-2 rounded-md border border-line bg-surface pr-2 pl-[17px] shadow-[0_2px_4px_#1f2a2a08] focus-within:border-brand lg:pr-[17px] lg:shadow-none"
    >
      <Icon src="/icons/m/search.svg" width={16.22} height={20} className="lg:hidden" />
      <Icon src="/icons/d/search-field.svg" width={18.83} height={20} className="hidden lg:block" />
      <label htmlFor={SEARCH_INPUT_ID} className="sr-only">
        Search places
      </label>
      <input
        id={SEARCH_INPUT_ID}
        type="search"
        enterKeyHint="search"
        autoComplete="off"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={isWide ? "Search PG, hostel, shared flat or street…" : isDesktop ? "Search PG, hostel or street…" : "PG, hostel, shared flat"}
        className="min-w-0 flex-1 bg-transparent py-3 text-body text-ink outline-none placeholder:text-muted [&::-webkit-search-cancel-button]:hidden"
      />
      <button
        type="button"
        onClick={onOpenFilters}
        aria-label={activeFilters ? `Open all filters, ${activeFilters} active` : "Open all filters"}
        className="relative flex h-9 w-[29px] items-center justify-center rounded-sm hover:bg-canvas lg:hidden"
      >
        <Icon src="/icons/m/sliders.svg" size={20} />
        {activeFilters > 0 && <span aria-hidden className="absolute top-1.5 right-0 size-2 rounded-full bg-brand" />}
      </button>
    </div>
  );
}

/** Horizontally scrolling quick filters (mobile Discover). */
export function QuickFilters({
  value: f,
  onChange,
  onOpenFilters,
}: {
  value: Filters;
  onChange: (next: Filters) => void;
  onOpenFilters: () => void;
}) {
  const set = (patch: Partial<Filters>) => onChange({ ...f, ...patch });
  const budgetQuick = 14000;
  return (
    <div role="group" aria-label="Quick filters" className="-mx-4 flex gap-2 overflow-x-auto px-4 scrollbar-none sm:-mx-6 sm:px-6">
      <Chip
        selected={f.verifiedRecent}
        onClick={() => set({ verifiedRecent: !f.verifiedRecent })}
        icon={<Icon src="/icons/m/chip-check.svg" size={15} />}
      >
        Verified only
      </Chip>
      <Chip selected={f.walkMax === 15} onClick={() => set({ walkMax: f.walkMax === 15 ? null : 15 })}>
        Walk ≤15 min
      </Chip>
      <Chip
        selected={f.budget[1] === budgetQuick}
        onClick={() => set({ budget: [f.budget[0], f.budget[1] === budgetQuick ? BUDGET_CAP : budgetQuick] })}
      >
        Budget ≤₹14k
      </Chip>
      {OPTIONS.types.map((t) => (
        <Chip key={t} selected={f.types.includes(t)} onClick={() => set({ types: toggleIn(f.types, t) })}>
          {t}
        </Chip>
      ))}
      <Chip
        selected={f.essentials.includes("food")}
        onClick={() => set({ essentials: toggleIn(f.essentials, "food") })}
      >
        Food included
      </Chip>
      <Chip selected={f.genders.length > 0} onClick={onOpenFilters} aria-haspopup="dialog">
        {f.genders.length ? f.genders.join(" / ") : "Boys / Girls"}
      </Chip>
    </div>
  );
}

/** "Desktop/Select" styled native select for sorting. */
export function SortSelect({ value, onChange }: { value: SortKey; onChange: (s: SortKey) => void }) {
  return (
    <label className="relative flex min-h-10 items-center rounded-sm border border-line bg-surface">
      <span className="sr-only">Sort by</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as SortKey)}
        className="h-10 appearance-none bg-transparent py-0 pr-10 pl-[13px] text-label text-ink outline-none"
      >
        {OPTIONS.sort.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <Icon src="/icons/d/select-chevron.svg" size={18} className="pointer-events-none absolute right-3" />
    </label>
  );
}

/** Mobile "Sorted by walk time" text control. */
export function SortText({ value, onChange }: { value: SortKey; onChange: (s: SortKey) => void }) {
  return (
    <label className="relative text-label text-muted">
      <span className="sr-only">Sort by</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value as SortKey)}
        className="appearance-none bg-transparent text-right outline-none focus-visible:underline"
      >
        {OPTIONS.sort.map((o) => (
          <option key={o.value} value={o.value}>
            Sorted by {o.label.toLowerCase()}
          </option>
        ))}
      </select>
    </label>
  );
}

/** "Desktop/Grid and list control". */
export function ViewToggle({ value, onChange }: { value: "row" | "grid"; onChange: (v: "row" | "grid") => void }) {
  const item = (mode: "row" | "grid", label: string, icon: string) => {
    const active = value === mode;
    return (
      <button
        type="button"
        aria-pressed={active}
        aria-label={label}
        onClick={() => onChange(mode)}
        className={cn("flex items-center justify-center rounded-sm px-2 pt-[8.69px] pb-[5.31px]", active ? "bg-brand" : "hover:bg-canvas")}
      >
        <Icon src={`/icons/d/${icon}${active ? "-active" : ""}.svg`} size={18} />
      </button>
    );
  };
  return (
    <div role="group" aria-label="Layout" className="flex rounded-sm border border-line bg-surface p-[5px]">
      {item("row", "List view", "view-list")}
      {item("grid", "Grid view", "view-grid")}
    </div>
  );
}

/** Mobile map card List / Map switch ("Tab", Size=Compact). */
export function ListMapSwitch({ mapOpen, onChange }: { mapOpen: boolean; onChange: (open: boolean) => void }) {
  const tab = (open: boolean, label: string) => {
    const active = mapOpen === open;
    return (
      <button
        type="button"
        aria-pressed={active}
        onClick={() => onChange(open)}
        className={cn("rounded-full px-3 py-1 text-label", active ? "bg-brand text-white" : "text-muted")}
      >
        {label}
      </button>
    );
  };
  return (
    <div role="group" aria-label="Map view" className="flex items-center rounded-full border border-line bg-canvas p-[5px]">
      {tab(false, "List")}
      {tab(true, "Map")}
    </div>
  );
}
