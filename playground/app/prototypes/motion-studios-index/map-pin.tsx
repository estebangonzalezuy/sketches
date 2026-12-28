"use client";

import type { CSSProperties } from "react";
import { pinRadius, type Pin, type Side } from "./pins";

/** Label position inside the 44px button, `r` px from its centre. */
const labelStyle = (side: Side, r: number): CSSProperties =>
  ({
    right: { left: 22 + r, top: 22, transform: "translateY(-50%)" },
    left: { right: 22 + r, top: 22, transform: "translateY(-50%)" },
    below: { left: 22, top: 20 + r, transform: "translateX(-50%)" },
    above: { left: 22, bottom: 20 + r, transform: "translateX(-50%)" },
  })[side];

/** Orange, yellow or light blue: where the studios pile up. */
const tone = (count: number) => (count >= 40 ? "many" : count >= 10 ? "some" : "few");

export function MapPin({ pin, current, onPick }: { pin: Pin; current: boolean; onPick: (pin: Pin) => void }) {
  const size = pinRadius(pin.count) * 2;
  const studios = `${pin.count} ${pin.count === 1 ? "studio" : "studios"}`;
  return (
    <button
      type="button"
      aria-label={`${pin.label}, ${studios}`}
      aria-pressed={current}
      onClick={() => onPick(pin)}
      // The dot is small; the button around it is always a full tap target.
      className="group absolute top-0 left-0 flex size-11 items-center justify-center"
      style={{ transform: `translate(${pin.x - 22}px, ${pin.y - 22}px)`, zIndex: current ? 1 : undefined }}
    >
      <span
        data-current={current ? "" : undefined}
        data-tone={tone(pin.count)}
        className="msi-pin flex shrink-0 items-center justify-center rounded-full text-xs font-bold tabular-nums"
        style={{ width: size, height: size }}
      >
        {size >= 20 && pin.count}
      </span>
      {pin.side && (
        <span className="pointer-events-none absolute text-sm leading-[18px] whitespace-nowrap" style={labelStyle(pin.side, size / 2 + 4)}>
          {pin.label}
        </span>
      )}
    </button>
  );
}
