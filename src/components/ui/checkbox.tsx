import { cn } from "@/lib/cn";
import { Icon } from "./icon";

/** Desktop compact checkbox (18px) with label, e.g. "Compare" on listing cards. */
export function Checkbox({
  checked,
  onChange,
  label,
  ariaLabel,
  disabled,
  className,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  ariaLabel?: string;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <label
      className={cn(
        "relative inline-flex min-h-10 items-center gap-[3px] text-label text-muted",
        disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer",
        className,
      )}
    >
      <input
        type="checkbox"
        className="peer sr-only"
        checked={checked}
        disabled={disabled}
        aria-label={ariaLabel}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span
        aria-hidden
        className={cn(
          "flex size-[18px] items-center justify-center rounded-[4px] border p-px peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand",
          checked ? "border-transparent bg-brand" : "border-line bg-surface",
        )}
      >
        {checked && <Icon src="/icons/d/checkbox-check.svg" size={16} />}
      </span>
      {label}
    </label>
  );
}
