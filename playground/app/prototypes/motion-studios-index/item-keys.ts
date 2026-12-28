"use client";

import type { KeyboardEvent } from "react";

const items = (column: Element | null | undefined) => [
  ...(column?.querySelectorAll<HTMLElement>("[data-item]") ?? []),
];

function choose(el: HTMLElement | undefined) {
  if (!el) return;
  el.focus({ preventScroll: true });
  el.scrollIntoView({ block: "nearest" });
  el.click();
}

/**
 * Arrow keys for lists marked up as [data-column] with [data-item] buttons inside.
 * ↑ ↓ choose the next item, ← → step into the neighbouring column.
 */
export function onItemKeys(e: KeyboardEvent<HTMLElement>) {
  const at = (e.target as HTMLElement).closest<HTMLElement>("[data-item]");
  const column = at?.closest("[data-column]");
  if (!at || !column || e.metaKey || e.ctrlKey || e.altKey) return;

  if (e.key === "ArrowDown" || e.key === "ArrowUp") {
    e.preventDefault();
    const list = items(column);
    choose(list[list.indexOf(at) + (e.key === "ArrowDown" ? 1 : -1)]);
  } else if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
    const columns = [...e.currentTarget.querySelectorAll("[data-column]")];
    const next = columns[columns.indexOf(column) + (e.key === "ArrowRight" ? 1 : -1)];
    const list = items(next);
    if (!list.length) return;
    e.preventDefault();
    choose(list.find((i) => i.hasAttribute("data-current")) ?? list[0]);
  }
}
