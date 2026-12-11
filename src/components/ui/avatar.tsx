import Image from "next/image";
import { cn } from "@/lib/cn";
import type { User } from "@/lib/types";

/** Student photo, or their initials on the brand tint when they have none. */
export function Avatar({
  user,
  size,
  className,
}: {
  user: Pick<User, "firstName" | "lastName" | "avatar">;
  size: number;
  className?: string;
}) {
  if (user.avatar) {
    return (
      <Image
        src={user.avatar}
        alt=""
        width={size}
        height={size}
        className={cn("shrink-0 rounded-full object-cover", className)}
        style={{ width: size, height: size }}
      />
    );
  }
  const initials = `${user.firstName[0] ?? ""}${user.lastName?.[0] ?? ""}`.toUpperCase() || "?";
  return (
    <span
      aria-hidden
      className={cn("flex shrink-0 items-center justify-center rounded-full bg-brand-subtle font-bold text-brand-strong", className)}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.4) }}
    >
      {initials}
    </span>
  );
}
