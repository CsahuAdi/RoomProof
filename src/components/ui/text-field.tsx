import { useId, type ComponentProps } from "react";
import { cn } from "@/lib/cn";

/**
 * Labelled text input (Figma "Input field" / "Desktop/Text input").
 * Focus and error draw a 2px border (inset ring, so the field does not shift).
 */
export function TextField({
  label,
  error,
  hint,
  className,
  ...input
}: Omit<ComponentProps<"input">, "id"> & { label: string; error?: string; hint?: string }) {
  const id = useId();
  const messageId = `${id}-message`;
  const message = error ?? hint;
  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <label htmlFor={id} className="text-card">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={message ? messageId : undefined}
        className={cn(
          "min-h-12 w-full rounded-sm border bg-canvas px-[13px] py-[13px] text-body text-ink placeholder:text-muted focus:outline-none",
          error
            ? "border-danger-strong shadow-[inset_0_0_0_1px_var(--color-danger-strong)]"
            : "border-line focus:border-brand focus:shadow-[inset_0_0_0_1px_var(--color-brand)]",
        )}
        {...input}
      />
      {message && (
        <p id={messageId} className={cn("text-label", error ? "text-danger" : "text-muted")}>
          {message}
        </p>
      )}
    </div>
  );
}
