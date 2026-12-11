import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "soft" | "ghost";
type Size = "lg" | "md" | "sm";

const base =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap transition-[opacity,background-color] disabled:cursor-not-allowed disabled:opacity-50";

const variants: Record<Variant, string> = {
  // Figma: hover → 94% opacity, pressed → 80% opacity
  primary: "bg-brand text-white hover:opacity-94 active:opacity-80",
  secondary: "border border-brand bg-surface text-brand hover:bg-brand-subtle active:opacity-80",
  soft: "bg-brand-subtle text-brand-strong hover:opacity-94 active:opacity-80",
  ghost: "text-brand hover:bg-brand-subtle active:opacity-80",
};

const sizes: Record<Size, string> = {
  lg: "min-h-12 rounded-md px-6 text-card",
  md: "min-h-10 rounded-md px-3 text-label",
  sm: "min-h-8 rounded-sm px-2 text-label",
};

export function buttonClasses({ variant = "primary", size = "lg", className }: { variant?: Variant; size?: Size; className?: string } = {}) {
  return cn(base, variants[variant], sizes[size], className);
}

type ButtonProps = ComponentProps<"button"> & { variant?: Variant; size?: Size };

export function Button({ variant, size, className, type = "button", ...props }: ButtonProps) {
  return <button type={type} className={buttonClasses({ variant, size, className })} {...props} />;
}

type LinkButtonProps = ComponentProps<typeof Link> & { variant?: Variant; size?: Size; children: ReactNode };

export function LinkButton({ variant, size, className, ...props }: LinkButtonProps) {
  return <Link className={buttonClasses({ variant, size, className })} {...props} />;
}
