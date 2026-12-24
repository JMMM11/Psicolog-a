import type { KeyboardEvent } from "react";

/** Las pestañas y grupos de opciones se recorren con flechas y una sola parada de Tab. */
export function navigateChoices(event: KeyboardEvent<HTMLElement>) {
  if (event.altKey || event.ctrlKey || event.metaKey) return;
  const items = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>(
    'button:is([role="radio"],[role="tab"]):enabled',
  ));
  const index = items.findIndex((item) => item === event.target);
  if (index === -1) return;
  const next: Record<string, number> = {
    ArrowLeft: index - 1, ArrowUp: index - 1,
    ArrowRight: index + 1, ArrowDown: index + 1,
    Home: 0, End: items.length - 1,
  };
  const to = next[event.key];
  if (to === undefined) return;
  event.preventDefault();
  const button = items[(to + items.length) % items.length];
  button?.focus();
  button?.click();
}
