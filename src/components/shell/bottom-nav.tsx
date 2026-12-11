"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/cn";
import { MOBILE_NAV, isActive, isFocusedFlow } from "./nav-items";

/** Mobile bottom navigation (Figma "Bottom navigation"), hidden from `lg` up. */
export function BottomNav() {
  const pathname = usePathname();
  if (isFocusedFlow(pathname)) return null;
  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface px-2 pt-[5px] pb-[max(4px,env(safe-area-inset-bottom))] lg:hidden"
    >
      <ul className="mx-auto flex max-w-2xl">
        {MOBILE_NAV.map((item) => {
          const active = isActive(pathname, item.href);
          return (
            <li key={item.href} className="flex-1">
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-12 flex-col items-center justify-center gap-1 py-[3px] text-label",
                  active ? "text-brand" : "text-muted",
                )}
              >
                <Icon src={`/icons/m/nav-${item.icon}${active ? "-active" : ""}.svg`} size={22} />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
