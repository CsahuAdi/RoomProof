export const DESKTOP_NAV = [
  { href: "/", label: "Discover", match: ["/", "/listings"] },
  { href: "/saved", label: "Saved & Visits", match: ["/saved", "/visits", "/compare"] },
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

/** Full-screen flows with their own mobile header and sticky action bar instead of the tab bar. */
const FOCUSED_ROUTES = [
  /^\/listings\/[^/]+(\/(reviews|report))?$/,
  /^\/compare$/,
  /^\/visits\/[^/]+$/,
  /^\/board\/new$/,
  /^\/profile(\/.*)?$/,
  /^\/safety$/,
  /^\/messages(\/.*)?$/,
  /^\/team$/,
];

export function isFocusedFlow(pathname: string): boolean {
  return FOCUSED_ROUTES.some((re) => re.test(pathname));
}
