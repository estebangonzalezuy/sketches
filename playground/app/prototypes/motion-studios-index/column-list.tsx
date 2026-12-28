"use client";

import { ChevronRightIcon } from "lucide-react";

export type ColumnItem = { value: string; label: string; count?: number };

type Props = {
  label: string;
  items: ColumnItem[];
  current: string;
  /** Phones show one column at a time. */
  active: boolean;
  onPick: (value: string) => void;
};

export function ColumnList({ label, items, current, active, onPick }: Props) {
  return (
    <ul
      data-column
      aria-label={label}
      className={`msi-line min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain md:block md:border-r ${active ? "block" : "hidden"}`}
    >
      {items.length > 0 && (
        <li aria-hidden className="msi-names msi-line sticky top-0 z-10 flex h-9 items-center border-b pl-12 text-sm font-bold">
          {label}
        </li>
      )}
      {items.map((item, i) => (
        <li key={item.value}>
          <button
            type="button"
            data-item
            data-current={item.value === current ? "" : undefined}
            aria-current={item.value === current || undefined}
            onClick={() => onPick(item.value)}
            className="msi-item msi-line flex w-full scroll-mt-9 items-stretch border-b text-left"
          >
            <span aria-hidden className="msi-num w-10 shrink-0">
              {i + 1}
            </span>
            <span className="min-w-0 flex-1 self-center truncate px-2 font-bold">{item.label}</span>
            {item.count !== undefined && (
              <span className="msi-line flex w-16 shrink-0 items-center justify-end gap-1 border-l pr-1 tabular-nums">
                {item.count}
                <ChevronRightIcon className="msi-meta size-4 shrink-0 text-muted-foreground" />
              </span>
            )}
          </button>
        </li>
      ))}
    </ul>
  );
}
