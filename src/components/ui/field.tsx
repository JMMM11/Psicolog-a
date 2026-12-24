"use client";

import { Children, isValidElement, useEffect, useId, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { Check, CircleAlert } from "lucide-react";
import { cn } from "./cn";

const control =
  "block w-full rounded-lg border border-field-border bg-sand/35 px-4 text-base text-ink placeholder:text-muted " +
  "transition-[border-color,box-shadow,background-color] duration-200 hover:border-navy-600 focus:bg-paper " +
  "focus:border-navy focus:outline-none focus:ring-4 focus:ring-navy/12 " +
  "aria-invalid:border-danger aria-invalid:focus:ring-danger/12 disabled:cursor-not-allowed disabled:bg-sand";

interface FieldProps {
  label: ReactNode;
  hint?: ReactNode;
  error?: string | undefined;
  optional?: boolean;
  complete?: boolean;
  className?: string;
  children: (props: { id: string; "aria-invalid"?: true; "aria-describedby"?: string }) => ReactNode;
}

/** Envuelve un control con etiqueta, ayuda y mensaje de error enlazados por aria. */
export function Field({ label, hint, error, complete, optional, className, children }: FieldProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [!error && hint && hintId, error && errorId].filter(Boolean).join(" ") || undefined;
  return (
    <div className={cn("min-w-0 space-y-2", complete && !error && "[&_input]:border-success [&_textarea]:border-success [&_button]:border-success", className)}>
      <label htmlFor={id} className="flex items-center justify-between gap-2 text-sm font-medium text-ink">
        <span>{label}</span>
        {complete && !error ? <Check aria-label="Completado" className="size-4 shrink-0 text-success animate-fade" /> : optional && <span className="text-xs font-normal text-muted">Opcional</span>}
      </label>
      {children({ id, ...(error ? { "aria-invalid": true as const } : {}), ...(describedBy ? { "aria-describedby": describedBy } : {}) })}
      {hint && !error && <p id={hintId} className="text-xs text-muted">{hint}</p>}
      {error && (
        <p id={errorId} role="alert" className="flex items-center gap-1.5 text-xs font-medium text-danger animate-fade">
          <CircleAlert className="size-4 shrink-0" aria-hidden />
          {error}
        </p>
      )}
    </div>
  );
}

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input className={cn(control, "h-12", className)} {...props} />;
}

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return <textarea className={cn(control, "min-h-28 resize-y py-3 leading-relaxed", className)} {...props} />;
}

interface Choice { value: string; label: ReactNode; disabled: boolean }

function readChoices(children: ReactNode): Choice[] {
  return Children.toArray(children).flatMap((child) => {
    if (!isValidElement<ComponentProps<"option">>(child) || child.type !== "option") return [];
    const { value, children: label, disabled } = child.props;
    return [{ value: String(value ?? label ?? ""), label, disabled: !!disabled }];
  });
}

/**
 * Lista desplegable con diseño propio. Un <select> nativo oculto sigue siendo la fuente del valor,
 * así que funciona igual con react-hook-form (register) y con value/onChange controlados.
 */
export function Select({ className, children, id, ref, onChange, value, defaultValue, ...props }: ComponentProps<"select">) {
  const choices = readChoices(children);
  const placeholder = choices.find((c) => c.disabled && c.value === "");
  const options = choices.filter((c) => c !== placeholder);
  const nativeRef = useRef<HTMLSelectElement | null>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const autoId = useId();
  const baseId = id ?? autoId;
  const [current, setCurrent] = useState(String(value ?? defaultValue ?? ""));
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const shown = value !== undefined ? String(value) : current;
  const selected = choices.find((c) => c.value === shown);

  // Sincroniza la etiqueta visible con el valor real del <select> (reset del formulario, valores iniciales).
  useEffect(() => {
    const el = nativeRef.current;
    if (!el) return;
    setCurrent(el.value);
    const form = el.form;
    const onReset = () => setTimeout(() => setCurrent(el.value));
    form?.addEventListener("reset", onReset);
    return () => form?.removeEventListener("reset", onReset);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!listRef.current?.contains(e.target as Node) && !buttonRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    listRef.current?.focus();
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  const openList = (index?: number) => {
    const i = options.findIndex((o) => o.value === shown);
    setActive(index ?? Math.max(0, i));
    setOpen(true);
  };
  const touch = () => nativeRef.current?.dispatchEvent(new FocusEvent("focusout", { bubbles: true }));
  const choose = (choice: Choice | undefined) => {
    const el = nativeRef.current;
    setOpen(false);
    buttonRef.current?.focus();
    if (!choice || choice.disabled || !el || el.value === choice.value) return;
    el.value = choice.value;
    el.dispatchEvent(new Event("change", { bubbles: true }));
    touch();
  };
  const move = (to: number) => setActive(Math.max(0, Math.min(options.length - 1, to)));

  const onListKey = (e: React.KeyboardEvent) => {
    const keys: Record<string, () => void> = {
      ArrowDown: () => move(active + 1),
      ArrowUp: () => move(active - 1),
      Home: () => move(0),
      End: () => move(options.length - 1),
      Enter: () => choose(options[active]),
      " ": () => choose(options[active]),
      Escape: () => { setOpen(false); buttonRef.current?.focus(); },
      Tab: () => { setOpen(false); buttonRef.current?.focus(); },
    };
    const run = keys[e.key];
    if (run) {
      if (e.key !== "Tab") e.preventDefault();
      run();
    } else if (e.key.length === 1) {
      const k = e.key.toLowerCase();
      const i = options.findIndex((o, n) => n > active && String(o.label).toLowerCase().startsWith(k));
      const j = i >= 0 ? i : options.findIndex((o) => String(o.label).toLowerCase().startsWith(k));
      if (j >= 0) move(j);
    }
  };

  useEffect(() => {
    if (open) listRef.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [open, active]);

  return (
    <div className="relative" onBlur={(event) => {
      if (!event.currentTarget.contains(event.relatedTarget)) {
        setOpen(false);
        if (event.nativeEvent.target !== nativeRef.current) touch();
      }
    }}>
      <select
        {...props}
        ref={(el) => {
          nativeRef.current = el;
          if (typeof ref === "function") ref(el);
          else if (ref) ref.current = el;
        }}
        value={value}
        defaultValue={value === undefined ? defaultValue ?? (placeholder ? "" : undefined) : undefined}
        onChange={(e) => { setCurrent(e.target.value); onChange?.(e); }}
        tabIndex={-1}
        aria-hidden
        onFocus={() => buttonRef.current?.focus()}
        className="sr-only"
      >
        {children}
      </select>
      <button
        ref={buttonRef}
        id={baseId}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? `${baseId}-list` : undefined}
        aria-label={props["aria-label"]}
        aria-invalid={props["aria-invalid"]}
        aria-describedby={props["aria-describedby"]}
        disabled={props.disabled}
        onClick={() => (open ? setOpen(false) : openList())}
        onKeyDown={(e) => {
          if (["ArrowDown", "ArrowUp", "Enter", " "].includes(e.key)) {
            e.preventDefault();
            openList();
          }
        }}
        className={cn(control, "flex h-12 cursor-pointer items-center justify-between gap-3 pr-3 text-left", open && "border-navy bg-paper ring-4 ring-navy/12", className)}
      >
        <span className={cn("truncate", !selected || selected === placeholder ? "text-muted" : "text-ink")}>
          {selected?.label ?? placeholder?.label ?? "Elige una opción"}
        </span>
        <svg className={cn("size-4 shrink-0 text-muted transition-transform duration-200 ease-(--ease-out-soft)", open && "rotate-180 text-navy")} viewBox="0 0 16 16" fill="none" aria-hidden>
          <path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open && (
        <ul
          ref={listRef}
          id={`${baseId}-list`}
          role="listbox"
          tabIndex={-1}
          aria-activedescendant={`${baseId}-opt-${active}`}
          aria-labelledby={baseId}
          onKeyDown={onListKey}
          className="absolute inset-x-0 top-full z-40 mt-2 max-h-[min(18rem,45dvh)] overscroll-contain origin-top overflow-y-auto rounded-xl border border-navy-900/8 bg-paper p-1.5 shadow-lg outline-none motion-safe:animate-pop"
        >
          {options.map((o, i) => {
            const isSelected = o.value === shown;
            return (
              <li
                key={o.value}
                id={`${baseId}-opt-${i}`}
                data-index={i}
                role="option"
                aria-selected={isSelected}
                aria-disabled={o.disabled || undefined}
                onPointerMove={() => setActive(i)}
                onClick={() => choose(o)}
                className={cn(
                  "flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-lg px-3 text-[0.95rem] transition-colors duration-200",
                  i === active ? "bg-navy-50 text-navy-700" : "text-ink",
                  isSelected && "font-semibold text-navy-700",
                  o.disabled && "cursor-not-allowed opacity-50",
                )}
              >
                <span>{o.label}</span>
                {isSelected && (
                  <svg viewBox="0 0 16 16" className="size-4 shrink-0 text-navy" fill="none" aria-hidden>
                    <path d="m3.5 8.5 3 3 6-7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
