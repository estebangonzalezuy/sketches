"use client";

import { SidePane } from "./side-pane";
import type { Studio } from "./types";

type Props = { city: string; studios: Studio[]; onOpen: (slug: string) => void; onClose: () => void };

/** The studios of the city picked on the map. */
export function CityPanel({ city, studios, onOpen, onClose }: Props) {
  return (
    <SidePane title={city} label={city} onClose={onClose}>
      <ul>
        {studios.map((s, i) => (
          <li key={s.slug}>
            <button type="button" onClick={() => onOpen(s.slug)} className="msi-item msi-line flex w-full items-stretch border-b text-left font-bold">
              <span aria-hidden className="msi-num w-10 shrink-0">
                {i + 1}
              </span>
              <span className="min-w-0 flex-1 self-center truncate px-2">{s.name}</span>
            </button>
          </li>
        ))}
      </ul>
    </SidePane>
  );
}
