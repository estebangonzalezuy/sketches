"use client";

import { SidePane } from "./side-pane";
import type { Studio } from "./types";

type Props = { city: string; studios: Studio[]; onOpen: (slug: string) => void; onClose: () => void };

/** The studios of the city picked on the map. */
export function CityPanel({ city, studios, onOpen, onClose }: Props) {
  return (
    <SidePane title={city} label={city} onClose={onClose}>
      <ul className="border-t border-border">
        {studios.map((s) => (
          <li key={s.slug}>
            <button type="button" onClick={() => onOpen(s.slug)} className="msi-item flex w-full items-center px-4 py-1 text-left font-bold">
              {s.name}
            </button>
          </li>
        ))}
      </ul>
    </SidePane>
  );
}
