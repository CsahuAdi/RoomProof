export const DESKTOP_NAV = [
  { href: "/", label: "Discover" },
  { href: "/saved", label: "Saved & Visits", match: ["/saved", "/visits"] },
  { href: "/board", label: "Board" },
] as const;

export const MOBILE_NAV = [
  { href: "/", label: "Discover", icon: "discover" },
  { href: "/saved", label: "Saved", icon: "saved" },
  { href: "/board", label: "Board", icon: "board" },
  { href: "/visits", label: "Visits", icon: "visits" },
] as const;

export function isActive(pathname: string, href: string, match?: readonly string[]): boolean {
  const targets = match ?? [href];
  return targets.some((t) => (t === "/" ? pathname === "/" : pathname === t || pathname.startsWith(`${t}/`)));
}
