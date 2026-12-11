import { useId, type ComponentProps } from "react";
import { cn } from "@/lib/cn";

type Density = "default" | "compact";

/**
 * default: sign-in kit (card-title label, 48px input)
 * compact: "Input field" kit 9:327 (small muted label, 44px input)
 */
const labelClass: Record<Density, string> = {
  default: "text-card",
  compact: "text-label text-muted",
};

/** Focus and error draw a 2px border (inset ring, so the field does not shift). */
export function fieldClasses(error: boolean, className?: string) {
  return cn(
    "w-full rounded-sm border bg-canvas px-[13px] text-body text-ink placeholder:text-muted focus:outline-none",
    error
      ? "border-danger-strong shadow-[inset_0_0_0_1px_var(--color-danger-strong)]"
      : "border-line focus:border-brand focus:shadow-[inset_0_0_0_1px_var(--color-brand)]",
    className,
  );
}

function Message({ id, error, hint }: { id: string; error?: string; hint?: string }) {
  const message = error ?? hint;
  if (!message) return null;
  return (
    <p id={id} className={cn("text-label", error ? "text-danger" : "text-muted")}>
      {message}
    </p>
  );
}

/** Labelled text input (Figma "Input field" / "Desktop/Text input"). */
export function TextField({
  label,
  error,
  hint,
  density = "default",
  className,
  ...input
}: Omit<ComponentProps<"input">, "id"> & { label: string; error?: string; hint?: string; density?: Density }) {
  const id = useId();
  const messageId = `${id}-message`;
  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <label htmlFor={id} className={labelClass[density]}>
        {label}
      </label>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || hint ? messageId : undefined}
        className={fieldClasses(!!error, density === "compact" ? "min-h-11 py-3" : "min-h-12 py-[13px]")}
        {...input}
      />
      <Message id={messageId} error={error} hint={hint} />
    </div>
  );
}

/** Labelled multiline field (Figma "Input field", type Multiline). */
export function TextArea({
  label,
  error,
  hint,
  className,
  rows = 3,
  ...textarea
}: Omit<ComponentProps<"textarea">, "id"> & { label: string; error?: string; hint?: string }) {
  const id = useId();
  const messageId = `${id}-message`;
  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <label htmlFor={id} className={labelClass.compact}>
        {label}
      </label>
      <textarea
        id={id}
        rows={rows}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || hint ? messageId : undefined}
        className={fieldClasses(!!error, "resize-none py-[13px]")}
        {...textarea}
      />
      <Message id={messageId} error={error} hint={hint} />
    </div>
  );
}
