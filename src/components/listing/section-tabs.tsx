"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";

type Tab = { id: string; label: string };

/** Sections that scroll past the top nav; "costs" is the sticky card, always in view, so it only activates on click. */
const SPY_OFFSET = 140;

/** "Desktop/Listing section tabs" (Figma 78:2039): in-page anchors with a scroll-spy. */
export function SectionTabs({ tabs }: { tabs: Tab[] }) {
  const [active, setActive] = useState(tabs[0]?.id);

  useEffect(() => {
    const spied = tabs.map((t) => t.id).filter((id) => id !== "costs");
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        let current = spied[0];
        for (const id of spied) {
          const el = document.getElementById(id);
          if (el && el.getBoundingClientRect().top <= SPY_OFFSET) current = id;
        }
        setActive(current);
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, [tabs]);

  return (
    <nav aria-label="Listing sections" className="border-b border-line pb-[13px]">
      <ul className="flex gap-6">
        {tabs.map((tab) => (
          <li key={tab.id}>
            <a
              href={`#${tab.id}`}
              onClick={() => setActive(tab.id)}
              aria-current={active === tab.id ? "location" : undefined}
              className={cn("text-card transition-colors", active === tab.id ? "text-brand" : "text-muted hover:text-ink")}
            >
              {tab.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
