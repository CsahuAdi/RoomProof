import { cn } from "@/lib/cn";

/**
 * Renders a Figma-exported SVG icon from /public/icons at its native size.
 * Icons are decorative: the control that wraps them carries the accessible name.
 */
export function Icon({
  src,
  size,
  width,
  height,
  className,
}: {
  src: string;
  size?: number;
  width?: number;
  height?: number;
  className?: string;
}) {
  const w = width ?? size;
  const h = height ?? size;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- static SVG icons need no optimisation
    <img src={src} alt="" aria-hidden width={w} height={h} className={cn("block shrink-0", className)} />
  );
}
