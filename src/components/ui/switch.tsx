import { cn } from "@/lib/cn";
import { Icon } from "./icon";

/**
 * Toggle switch.
 * touch:   44×26 (mobile "Switch row"), assets from the kit
 * compact: 36×22 (desktop "Desktop/Toggle", filters)
 * large:   44×26 (desktop "Desktop/Toggle" size L, settings panel)
 * The whole row is the hit target (≥40px) per the desktop kit note.
 */
export function SwitchRow({
  checked,
  onChange,
  label,
  description,
  density = "touch",
  disabled,
  className,
  labelClassName,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  description?: string;
  density?: "touch" | "compact" | "large";
  disabled?: boolean;
  className?: string;
  /** Overrides the label style (the visit planner drawer uses the card title size). */
  labelClassName?: string;
}) {
  const touch = density === "touch";
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        "flex w-full items-center justify-between gap-3 text-left disabled:cursor-not-allowed",
        touch ? "min-h-11 py-[3px]" : "min-h-10 py-[9px]",
        className,
      )}
    >
      <span className="flex flex-col">
        <span className={labelClassName ?? (touch ? "text-card" : "text-label")}>{label}</span>
        {description && <span className="text-label text-muted">{description}</span>}
      </span>
      {density === "large" ? (
        <span
          aria-hidden
          className={cn(
            "flex w-11 shrink-0 items-center justify-center overflow-clip rounded-full border",
            checked ? "h-[26px] border-transparent bg-brand p-px" : "h-6 border-line bg-surface",
          )}
        >
          {checked && <Icon src="/icons/m/switch-knob-on.svg" size={24} />}
        </span>
      ) : touch ? (
        <span
          aria-hidden
          className={cn(
            "flex h-[26px] w-11 shrink-0 items-center overflow-clip rounded-full transition-colors",
            checked ? "justify-center border border-black bg-brand p-px" : "bg-muted pl-1",
          )}
        >
          {checked ? (
            <Icon src="/icons/m/switch-knob-on.svg" size={24} />
          ) : (
            <Icon src="/icons/m/switch-thumb-off.svg" size={18} />
          )}
        </span>
      ) : (
        <span
          aria-hidden
          className={cn(
            "flex h-[22px] w-9 shrink-0 items-center justify-center overflow-clip rounded-full border transition-colors",
            checked ? "border-transparent bg-brand p-px" : "border-line bg-surface",
          )}
        >
          {checked && <Icon src="/icons/d/toggle-knob-on.svg" size={20} />}
        </span>
      )}
    </button>
  );
}
