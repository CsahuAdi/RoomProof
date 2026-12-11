"use client";

import { useMemo } from "react";
import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/cn";
import { formatINR, formatINRCompact } from "@/lib/format";
import type { Listing } from "@/lib/types";

/** The dashed ring drawn in the map artwork represents this walk time. */
export const RING_MINUTES = 15;

/**
 * Geometry measured from the exported Figma map SVGs, in the artwork's own
 * pixel space (the map keeps the artwork aspect ratio, so these scale cleanly).
 */
const GEOMETRY = {
  compact: {
    src: "/maps/campus-map-mobile.svg",
    w: 358,
    h: 168,
    cx: 178.65,
    cy: 84,
    ring: 61.65,
    college: { w: 82, h: 24 },
    pinPadX: 20,
  },
  tall: {
    src: "/maps/campus-map-desktop.svg",
    w: 387.333,
    h: 480,
    cx: 193.67,
    cy: 240,
    ring: 135.57,
    college: { w: 94, h: 24 },
    pinPadX: 28,
  },
} as const;

type Geometry = (typeof GEOMETRY)[keyof typeof GEOMETRY];
type Rect = { x: number; y: number; w: number; h: number };

const PIN_H = 26;
const GAP = 4;
const overlaps = (a: Rect, b: Rect) =>
  Math.abs(a.x - b.x) * 2 < a.w + b.w + GAP * 2 && Math.abs(a.y - b.y) * 2 < a.h + b.h + GAP * 2;

/**
 * Places each pin on its compass bearing at a distance proportional to walk
 * time (the ring = RING_MINUTES), then nudges it outward along the bearing
 * until it clears the College label and pins already placed. Deterministic,
 * so server and client render the same layout.
 */
function layoutPins(listings: Listing[], g: Geometry): Map<string, { left: string; top: string }> {
  const placed: Rect[] = [{ x: g.cx, y: g.cy, ...g.college }];
  const out = new Map<string, { left: string; top: string }>();
  const byDistance = [...listings].sort((a, b) => a.walkMinutes - b.walkMinutes);

  for (const l of byDistance) {
    const w = formatINRCompact(l.trueMonthly).length * 7 + g.pinPadX;
    const clampX = (x: number) => Math.min(g.w - w / 2 - 6, Math.max(w / 2 + 6, x));
    const clampY = (y: number) => Math.min(g.h - PIN_H / 2 - 6, Math.max(PIN_H / 2 + 6, y));
    let dist = (l.walkMinutes / RING_MINUTES) * g.ring;
    let bearing = l.bearing;
    let rect: Rect = { x: 0, y: 0, w, h: PIN_H };

    for (let i = 0; i < 80; i++) {
      const rad = (bearing * Math.PI) / 180;
      rect = { x: clampX(g.cx + dist * Math.sin(rad)), y: clampY(g.cy - dist * Math.cos(rad)), w, h: PIN_H };
      if (!placed.some((p) => overlaps(p, rect))) break;
      dist += 6;
      // Pinned against the edge: fan around the bearing instead.
      if (dist > Math.max(g.w, g.h)) {
        dist = (l.walkMinutes / RING_MINUTES) * g.ring;
        bearing += i % 2 ? 17 : -17;
      }
    }
    placed.push(rect);
    out.set(l.id, { left: `${(rect.x / g.w) * 100}%`, top: `${(rect.y / g.h) * 100}%` });
  }
  return out;
}

/**
 * Campus walking map (Figma "Walking map" / "Desktop/Map panel"): stylised
 * streets, the dashed walking ring, the college pin and price pins.
 */
export function WalkingMap({
  listings,
  highlightedId,
  onPinSelect,
  onPinHover,
  shape,
  className,
}: {
  listings: Listing[];
  highlightedId: string | null;
  onPinSelect: (listing: Listing) => void;
  onPinHover?: (id: string | null) => void;
  shape: keyof typeof GEOMETRY;
  className?: string;
}) {
  const g = GEOMETRY[shape];
  const positions = useMemo(() => layoutPins(listings, g), [listings, g]);
  return (
    <div
      className={cn("relative w-full overflow-hidden bg-canvas", className)}
      style={{ aspectRatio: `${g.w} / ${g.h}` }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- static vector artwork */}
      <img src={g.src} alt="" aria-hidden className="absolute inset-0 size-full object-cover" />

      <span
        className="absolute flex -translate-x-1/2 -translate-y-1/2 items-center gap-1 rounded-full bg-brand px-2 py-1 text-label whitespace-nowrap text-white shadow-[0_2px_4px_#0f7f7338] xl:px-3"
        style={{ left: `${(g.cx / g.w) * 100}%`, top: `${(g.cy / g.h) * 100}%` }}
      >
        <Icon src="/icons/m/college.svg" size={14} />
        College
      </span>

      <ul aria-label="Places on the map">
        {listings.map((l) => {
          const selected = l.id === highlightedId;
          return (
            <li key={l.id}>
              <button
                type="button"
                onClick={() => onPinSelect(l)}
                onMouseEnter={() => onPinHover?.(l.id)}
                onMouseLeave={() => onPinHover?.(null)}
                aria-label={`${l.name}: ${formatINR(l.trueMonthly)} a month, ${l.walkMinutes} min walk`}
                aria-pressed={selected}
                className={cn(
                  "absolute -translate-x-1/2 -translate-y-1/2 rounded-full border px-[9px] py-[5px] text-label whitespace-nowrap transition-colors xl:px-[13px]",
                  selected
                    ? "z-10 border-brand bg-brand text-white shadow-pin-selected"
                    : "border-line bg-surface text-ink shadow-pin hover:border-brand",
                )}
                style={positions.get(l.id)}
              >
                {formatINRCompact(l.trueMonthly)}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
