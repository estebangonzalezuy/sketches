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
      className={`min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain border-border md:block md:border-r ${active ? "block" : "hidden"}`}
    >
      {items.map((item) => (
        <li key={item.value}>
          <button
            type="button"
            data-item
            data-current={item.value === current ? "" : undefined}
            aria-current={item.value === current || undefined}
            onClick={() => onPick(item.value)}
            className="msi-item flex w-full items-center gap-2 px-4 py-1 text-left"
          >
            <span className="min-w-0 flex-1 truncate font-bold">{item.label}</span>
            {item.count !== undefined && (
              <>
                <span className="msi-meta text-sm text-muted-foreground tabular-nums">{item.count}</span>
                <ChevronRightIcon className="msi-meta size-4 shrink-0 text-muted-foreground" />
              </>
            )}
          </button>
        </li>
      ))}
    </ul>
  );
}
