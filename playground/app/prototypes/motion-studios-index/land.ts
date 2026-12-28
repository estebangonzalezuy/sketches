import { geoMercator, geoPath, type GeoPermissibleObjects } from "d3-geo";
import { feature } from "topojson-client";
import coordinates from "./data/places.json";

/** Base map size, before zoom. The projection is fixed; zooming only scales the result. */
export const WORLD = 1000;

// Cut below Patagonia: Antarctica only wastes height.
const projection = geoMercator()
  .scale(WORLD / (2 * Math.PI))
  .translate([WORLD / 2, WORLD / 2])
  .clipExtent([[0, 0], [WORLD, 690]]);

export function projectPlace(key: string): [number, number] | null {
  const lngLat = (coordinates as unknown as Record<string, [number, number]>)[key];
  return lngLat ? projection(lngLat) : null;
}

let land: Promise<Path2D> | undefined;

/** Loaded on demand: the outline is the heaviest file here. */
export function loadLand(): Promise<Path2D> {
  land ??= import("world-atlas/land-50m.json").then((mod) => {
    const topology = (mod.default ?? mod) as unknown as Parameters<typeof feature>[0];
    const shape = feature(topology, topology.objects.land) as GeoPermissibleObjects;
    return new Path2D(geoPath(projection)(shape) ?? "");
  });
  return land;
}
