"use client";

import { BUDGET_CAP, BUDGET_FLOOR, BUDGET_STEP } from "@/lib/filters";
import { formatINR } from "@/lib/format";
import { cn } from "@/lib/cn";

const pct = (v: number) => ((v - BUDGET_FLOOR) / (BUDGET_CAP - BUDGET_FLOOR)) * 100;
const maxLabel = (v: number) => (v >= BUDGET_CAP ? `${formatINR(BUDGET_CAP)}+` : formatINR(v));

/**
 * True monthly budget.
 * range: min + max thumbs (mobile "Budget range", filters sheet)
 * max:   single upper bound (desktop "Desktop/Budget range", sidebar)
 */
export function BudgetRange({
  value,
  onChange,
  variant,
  className,
}: {
  value: [number, number];
  onChange: (next: [number, number]) => void;
  variant: "range" | "max";
  className?: string;
}) {
  const [min, max] = value;
  const isRange = variant === "range";
  const fillLeft = isRange ? pct(min) : 0;
  const fillRight = 100 - pct(max);

  return (
    <fieldset className={cn("flex w-full flex-col", isRange ? "gap-3" : "gap-1", className)}>
      <legend className="contents">
        <span
          className={cn(
            "flex w-full items-baseline justify-between",
            isRange ? "text-card" : "text-label",
          )}
        >
          <span className={isRange ? "text-ink" : "text-muted"}>True monthly budget</span>
          <span className="text-brand" aria-live="polite">
            {isRange
              ? `${formatINR(min)} – ${maxLabel(max)}`
              : max >= BUDGET_CAP
                ? "Any budget"
                : `≤ ${formatINR(max)}`}
          </span>
        </span>
      </legend>

      <div className={cn("flex flex-col gap-2", isRange && "pt-2 pb-1")}>
        <div className="relative h-5">
          <div className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-line">
            <div
              className="absolute inset-y-0 rounded-full bg-brand"
              style={{ left: `${fillLeft}%`, right: `${fillRight}%` }}
            />
          </div>
          {isRange && (
            <input
              type="range"
              className="range-thumb"
              aria-label="Minimum true monthly budget"
              aria-valuetext={formatINR(min)}
              min={BUDGET_FLOOR}
              max={BUDGET_CAP}
              step={BUDGET_STEP}
              value={min}
              onChange={(e) => onChange([Math.min(Number(e.target.value), max - BUDGET_STEP), max])}
            />
          )}
          <input
            type="range"
            className="range-thumb"
            aria-label="Maximum true monthly budget"
            aria-valuetext={maxLabel(max)}
            min={BUDGET_FLOOR}
            max={BUDGET_CAP}
            step={BUDGET_STEP}
            value={max}
            onChange={(e) => onChange([min, Math.max(Number(e.target.value), min + BUDGET_STEP)])}
          />
        </div>
        {isRange && (
          <div className="flex justify-between text-label text-muted" aria-hidden>
            <span>{formatINR(BUDGET_FLOOR)}</span>
            <span>{formatINR((BUDGET_FLOOR + BUDGET_CAP) / 2)}</span>
            <span>{formatINR(BUDGET_CAP)}+</span>
          </div>
        )}
      </div>
    </fieldset>
  );
}
