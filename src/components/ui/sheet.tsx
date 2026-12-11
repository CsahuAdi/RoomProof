"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Icon } from "./icon";

/**
 * Modal sheet on a native <dialog> (focus trap, Esc, inert background for free).
 * Bottom sheet on phones, centred dialog from `lg` up.
 */
export function Sheet({
  open,
  onClose,
  title,
  children,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onClose={onClose}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        // Click on the backdrop (the dialog element itself, outside the panel) closes.
        if (e.target === e.currentTarget) onClose();
      }}
      className={cn(
        "m-0 mt-auto max-h-[92dvh] w-full max-w-none overflow-hidden rounded-t-sheet border-t border-line bg-surface p-0 text-ink shadow-sheet",
        "backdrop:bg-ink/40 open:flex open:flex-col",
        "open:animate-[sheet-in_200ms_ease-out]",
        "lg:m-auto lg:max-h-[min(860px,90dvh)] lg:max-w-[480px] lg:rounded-sheet lg:border",
      )}
    >
      <header className="flex flex-col gap-2 border-b border-line px-4 pt-3 pb-[13px]">
        <span aria-hidden className="mx-auto h-1 w-10 rounded-full bg-line lg:hidden" />
        <div className="flex items-center justify-between">
          <h2 className="text-section">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="-mr-2 flex size-11 items-center justify-center rounded-full hover:bg-canvas"
          >
            <Icon src="/icons/m/close.svg" size={22} />
          </button>
        </div>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-6">{children}</div>
      {footer && <footer className="border-t border-line px-4 pt-[13px] pb-[max(12px,env(safe-area-inset-bottom))]">{footer}</footer>}
    </dialog>
  );
}
