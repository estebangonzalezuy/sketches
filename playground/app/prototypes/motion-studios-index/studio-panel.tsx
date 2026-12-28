"use client";

import type { ReactNode } from "react";
import { ArrowUpRightIcon, StarIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { SOURCE } from "./data";
import { SidePane } from "./side-pane";
import type { Mark, Studio } from "./types";
import { setMark } from "./use-marks";

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-2 border-t border-border py-2">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="break-words">{children || <span className="text-muted-foreground">Unknown</span>}</dd>
    </div>
  );
}

function OutButton({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Button asChild variant="outline">
      <a href={href} target="_blank" rel="noopener noreferrer">
        {children}
        <ArrowUpRightIcon />
      </a>
    </Button>
  );
}

export function StudioPanel({ studio, mark, onClose }: { studio: Studio; mark?: Mark; onClose: () => void }) {
  const saved = Boolean(mark?.saved);
  return (
    <SidePane title={studio.name} label={studio.name} onClose={onClose}>
      <div className="px-4 pb-4">
        <div className="flex flex-wrap gap-2 pt-1 pb-4">
          <Button variant={saved ? "default" : "outline"} aria-pressed={saved} onClick={() => setMark(studio.slug, { saved: !saved })}>
            <StarIcon className={saved ? "fill-current" : ""} />
            {saved ? "Saved" : "Save"}
          </Button>
          {studio.website && <OutButton href={studio.website}>Website</OutButton>}
        </div>
        <Textarea
          key={studio.slug}
          aria-label="Note"
          placeholder="Note, only in this browser"
          defaultValue={mark?.note ?? ""}
          onChange={(e) => setMark(studio.slug, { note: e.target.value })}
        />
        <dl className="mt-4">
          <Fact label="City">{studio.cities.join(", ")}</Fact>
          <Fact label="Country">{studio.countries.join(", ")}</Fact>
          <Fact label="Website">{studio.domain}</Fact>
          <Fact label="Source">
            <a
              href={studio.source ?? SOURCE.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center underline underline-offset-4 pointer-coarse:min-h-11"
            >
              {studio.source ? new URL(studio.source).hostname.replace(/^www\./, "") : `${SOURCE.title}, ${SOURCE.by}`}
            </a>
          </Fact>
        </dl>
      </div>
    </SidePane>
  );
}
