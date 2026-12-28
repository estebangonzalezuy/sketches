"use client";

import { useEffect, useMemo, useRef } from "react";
import { MinusIcon, PlusIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { projectPlace } from "./land";
import { MapLand } from "./map-land";
import { MapPin } from "./map-pin";
import { clusterPins, placesOf, type Pin } from "./pins";
import type { Studio, UrlState } from "./types";
import { useMapZoom } from "./use-map-zoom";
import type { Go } from "./use-url-state";

type Props = { pool: Studio[]; state: UrlState; go: Go };

/** Studios per city. A lone city opens its list; a group of cities zooms in until it splits. */
export function MapView({ pool, state, go }: Props) {
  const boxRef = useRef<HTMLDivElement>(null);
  const { view, zoomBy, fit } = useMapZoom(boxRef);
  const { country, city, q } = state;

  const places = useMemo(() => placesOf(pool, city ? "" : country, projectPlace), [pool, country, city]);
  const pins = useMemo(() => (view ? clusterPins(places, view) : []), [places, view]);

  // Arriving with a place or a search already chosen: frame it.
  const ready = view !== null;
  const placesRef = useRef(places);
  useEffect(() => {
    placesRef.current = places;
  }, [places]);
  useEffect(() => {
    if (!ready || !(country || city || q)) return;
    const target = city
      ? placesRef.current.filter((p) => p.city === city && (!country || p.country === country))
      : placesRef.current;
    const covered = city && !window.matchMedia("(min-width: 1024px)").matches;
    fit(target, city ? 40 : 60, covered ? 0.45 : 1);
  }, [ready, country, city, q, fit]);

  const pick = (pin: Pin) => {
    if (pin.places.length > 1) fit(pin.places, 300);
    else go({ country: pin.places[0].country, city: pin.places[0].city, studio: "" });
  };

  return (
    <div className="relative min-w-0 flex-1 overflow-hidden">
      <div ref={boxRef} className="msi-map absolute inset-0 cursor-grab overflow-hidden active:cursor-grabbing">
        {view && <MapLand {...view} />}
        {view &&
          pins
            .filter((p) => p.x > -60 && p.y > -30 && p.x < view.width + 30 && p.y < view.height + 30)
            .map((pin) => (
              <MapPin
                key={pin.places[0].key}
                pin={pin}
                current={pin.places.some((p) => p.city === city && p.country === country)}
                onPick={pick}
              />
            ))}
      </div>
      <div className="absolute top-3 right-3 flex flex-col gap-1" data-capture-hide>
        <Button variant="outline" size="icon" className="dark:bg-background" aria-label="Zoom in" onClick={() => zoomBy(2.5)}>
          <PlusIcon />
        </Button>
        <Button variant="outline" size="icon" className="dark:bg-background" aria-label="Zoom out" onClick={() => zoomBy(0.4)}>
          <MinusIcon />
        </Button>
      </div>
    </div>
  );
}
