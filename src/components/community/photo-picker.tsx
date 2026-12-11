"use client";

import { useId, useState } from "react";
import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/cn";
import { shrinkPhoto } from "@/lib/photos";

/**
 * Dashed "Upload button" (Figma 9:384) with thumbnails of what was picked.
 * Photos are shrunk on the device before they are kept.
 */
export function PhotoPicker({
  label,
  photos,
  onChange,
  max,
  size,
}: {
  label: string;
  photos: string[];
  onChange: (next: string[]) => void;
  max: number;
  /** "lg": 72px tall, 22px icon, stacked (Post to board). "md": 56px, 20px icon, inline (Report). */
  size: "lg" | "md";
}) {
  const inputId = useId();
  const [error, setError] = useState<string>();
  const full = photos.length >= max;

  return (
    <div className="flex flex-col gap-2">
      {photos.length > 0 && (
        <ul className="flex flex-wrap gap-2" aria-label="Attached photos">
          {photos.map((src, i) => (
            <li key={i} className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element -- local data URL */}
              <img src={src} alt={`Attached photo ${i + 1}`} className="size-20 rounded-sm border border-line object-cover" />
              <button
                type="button"
                aria-label={`Remove photo ${i + 1}`}
                onClick={() => onChange(photos.filter((_, j) => j !== i))}
                className="absolute -top-2 -right-2 flex size-8 items-center justify-center rounded-full border border-line bg-surface shadow-float"
              >
                <Icon src="/icons/m/close.svg" size={22} />
              </button>
            </li>
          ))}
        </ul>
      )}
      {!full && (
        <label
          htmlFor={inputId}
          className={cn(
            "flex cursor-pointer items-center justify-center gap-1 rounded-sm border border-dashed border-brand bg-brand-subtle px-[13px] text-label text-brand hover:opacity-94 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand",
            size === "lg" ? "min-h-[72px] flex-col py-[15px]" : "min-h-14 py-[18px]",
          )}
        >
          <Icon src={size === "lg" ? "/icons/m/camera-plus.svg" : "/icons/m/camera-plus-sm.svg"} size={size === "lg" ? 22 : 20} />
          {label}
        </label>
      )}
      <input
        id={inputId}
        type="file"
        accept="image/*"
        multiple={max > 1}
        className="sr-only"
        onChange={async (e) => {
          const files = Array.from(e.target.files ?? []).slice(0, max - photos.length);
          e.target.value = "";
          if (files.length === 0) return;
          try {
            const shrunk = await Promise.all(files.map((f) => shrinkPhoto(f)));
            setError(undefined);
            onChange([...photos, ...shrunk]);
          } catch {
            setError("That file couldn't be read as a photo. Try a JPEG or PNG.");
          }
        }}
      />
      {error && <p className="text-label text-danger">{error}</p>}
    </div>
  );
}
