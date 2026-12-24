"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { X } from "lucide-react";
import { cn } from "./cn";

/** Modal accesible sobre <dialog> nativo: foco atrapado, Esc para cerrar y clic fuera. */
export function Dialog({ open, onClose, title, description, children, footer, className }: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  className?: string;
}) {
  const id = useId();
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
      onClose={onClose}
      onCancel={(event) => { event.preventDefault(); onClose(); }}
      onClick={(event) => { if (event.target === ref.current) onClose(); }}
      aria-labelledby={id}
      aria-describedby={description ? `${id}-info` : undefined}
      className={cn(
        "m-auto w-[calc(100%-2rem)] max-w-[34rem] max-h-[min(calc(100dvh-2rem),48rem)] overflow-y-auto overscroll-contain rounded-2xl border border-linen bg-paper p-0 text-ink shadow-lift",
        className,
      )}
    >
      {open && (
        <div className="flex flex-col [@media(min-height:32rem)]:max-h-[inherit]">
          <header className="flex shrink-0 items-start justify-between gap-4 border-b border-linen p-4 sm:px-6">
            <div>
              <h2 id={id} className="text-xl font-medium">{title}</h2>
              {description && <p id={`${id}-info`} className="mt-1 text-sm text-muted">{description}</p>}
            </div>
            <button type="button" onClick={onClose} aria-label="Cerrar" className="-mr-2 -mt-2 grid size-11 shrink-0 place-items-center rounded-lg text-muted transition-colors hover:bg-sand hover:text-ink">
              <X className="size-5" />
            </button>
          </header>
          <div className="overflow-y-auto p-4 sm:p-6">{children}</div>
          {footer && <footer className="flex shrink-0 flex-wrap justify-end gap-2 border-t border-linen bg-sand/50 p-4 sm:px-6">{footer}</footer>}
        </div>
      )}
    </dialog>
  );
}
