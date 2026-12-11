import { useId } from "react";
import { cn } from "@/lib/cn";
import { Icon } from "./icon";

/**
 * Radio list with divider rows (Figma "Report reasons" 9:1352 / "Report reason
 * radio group" 13:415). Native radios underneath, so arrow keys and forms work.
 */
export function RadioList<T extends string>({
  name,
  options,
  value,
  onChange,
  labelledBy,
  invalid,
}: {
  name: string;
  options: readonly { id: T; label: string }[];
  value: T | null;
  onChange: (id: T) => void;
  labelledBy: string;
  invalid?: boolean;
}) {
  const base = useId();
  return (
    <div role="radiogroup" aria-labelledby={labelledBy} aria-invalid={invalid || undefined} className="flex flex-col gap-2">
      {options.map((option, i) => {
        const checked = option.id === value;
        const id = `${base}-${option.id}`;
        return (
          <label
            key={option.id}
            htmlFor={id}
            className={cn(
              "flex min-h-11 cursor-pointer items-center gap-3 py-3 text-body",
              i < options.length - 1 && "border-b border-line",
            )}
          >
            <input
              id={id}
              type="radio"
              name={name}
              value={option.id}
              checked={checked}
              onChange={() => onChange(option.id)}
              className="peer sr-only"
            />
            <span
              aria-hidden
              className={cn(
                "flex shrink-0 items-center justify-center rounded-full peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand",
                checked ? "-mx-px size-[22px] border border-black bg-brand p-px" : "size-5 border border-line bg-surface",
              )}
            >
              {checked && <Icon src="/icons/m/radio-dot.svg" size={20} />}
            </span>
            {option.label}
          </label>
        );
      })}
    </div>
  );
}
