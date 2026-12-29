"use client";

import type { ReactNode } from "react";
import { XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Beside the view on desktop, over its lower half on phones. The view stays usable behind it. */
export function SidePane({ title, label, onClose, children }: { title: ReactNode; label: string; onClose: () => void; children: ReactNode }) {
  return (
    <aside
      aria-label={label}
      onKeyDown={(e) => e.key === "Escape" && onClose()}
      className="absolute inset-x-0 bottom-0 z-20 flex max-h-[55%] flex-col msi-line border-t bg-background lg:static lg:max-h-none lg:w-96 lg:shrink-0 lg:border-t-0 lg:border-l"
    >
      <div className="msi-names msi-line flex shrink-0 items-start justify-between gap-2 border-b py-2 pr-2 pl-4">
        <h2 className="min-w-0 pt-1 text-3xl leading-none font-bold break-words">{title}</h2>
        <Button variant="ghost" size="icon" aria-label="Close" onClick={onClose}>
          <XIcon />
        </Button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pb-[env(safe-area-inset-bottom)]">{children}</div>
    </aside>
  );
}
