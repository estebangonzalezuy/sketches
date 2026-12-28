import type { Studio } from "./types";

export type Place = { key: string; city: string; country: string; count: number; x: number; y: number };
export type Pin = { x: number; y: number; count: number; places: Place[]; label: string; side: Side | null };

/** Where the label goes around its dot; null hides it. */
export type Side = "right" | "left" | "below" | "above";

/** Counts studios per city, in map coordinates. Cities without coordinates are left out. */
export function placesOf(
  studios: Studio[],
  country: string,
  project: (key: string) => [number, number] | null,
): Place[] {
  const found = new Map<string, Place>();
  for (const s of studios) {
    for (const { city, country: home } of s.offices) {
      if (!city || (country && home !== country)) continue;
      const key = `${home}|${city}`;
      const place = found.get(key);
      if (place) place.count++;
      else {
        const xy = project(key);
        if (xy) found.set(key, { key, city, country: home, count: 1, x: xy[0], y: xy[1] });
      }
    }
  }
  return [...found.values()].sort((a, b) => b.count - a.count || a.key.localeCompare(b.key, "en"));
}

export const pinRadius = (count: number) => Math.min(30, 5 + Math.sqrt(count) * 1.7);

type Transform = { x: number; y: number; k: number; width: number };

/**
 * Groups places that would sit closer than `gap` px on screen into one pin, largest first,
 * so every pin stays tappable. Labels take the first free side, busiest cities first.
 */
export function clusterPins(places: Place[], t: Transform, gap = 44): Pin[] {
  const { width } = t;
  const pins: Pin[] = [];
  for (const p of places) {
    const x = p.x * t.k + t.x;
    const y = p.y * t.k + t.y;
    const near = pins.find(
      (pin) => Math.hypot(pin.x - x, pin.y - y) < Math.max(gap, pinRadius(pin.count) + pinRadius(p.count)),
    );
    if (near) {
      near.places.push(p);
      near.count += p.count;
    } else pins.push({ x, y, count: p.count, places: [p], label: "", side: null });
  }
  const boxes = pins.map((p) => {
    const r = pinRadius(p.count);
    return { l: p.x - r, r: p.x + r, t: p.y - r, b: p.y + r };
  });
  for (const pin of [...pins].sort((a, b) => b.count - a.count)) {
    const more = pin.places.length - 1;
    pin.label = pin.places[0].city + (more ? ` +${more}` : "");
    const r = pinRadius(pin.count) + 4;
    const w = pin.label.length * 7;
    const at = (l: number, t: number) => ({ l, r: l + w, t, b: t + 18 });
    const sides: [Side, ReturnType<typeof at>][] = [
      ["right", at(pin.x + r, pin.y - 9)],
      ["left", at(pin.x - r - w, pin.y - 9)],
      ["below", at(pin.x - w / 2, pin.y + r - 2)],
      ["above", at(pin.x - w / 2, pin.y - r - 16)],
    ];
    const free = sides.find(
      ([, box]) =>
        box.l >= 0 && box.r <= width && !boxes.some((o) => box.l < o.r && box.r > o.l && box.t < o.b && box.b > o.t),
    );
    if (!free) continue;
    pin.side = free[0];
    boxes.push(free[1]);
  }
  return pins;
}
