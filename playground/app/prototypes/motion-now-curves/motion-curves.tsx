"use client";

import { useState } from "react";
import { CheckIcon, CopyIcon } from "lucide-react";
import "@/lib/motion-now/brand.css";
import { ControlsLayout, useControls } from "@/components/controls";
import { Button } from "@/components/ui/button";
import { curvesFile, formatCurves } from "./bezier";
import { ANIMS, POINT_KEYS, SLUG, controls, settingOf, type CurveValues } from "./data";
import { CurveCard } from "./curve-card";
import type { AnimKey, Bezier } from "./types";

export function MotionCurves() {
  const c = useControls(SLUG, controls);
  const v = c.values as CurveValues;
  const [copied, setCopied] = useState(false);
  const settings = Object.fromEntries(ANIMS.map(({ key }) => [key, settingOf(v, key)])) as Record<AnimKey, ReturnType<typeof settingOf>>;
  const json = formatCurves(curvesFile(settings));

  function setBezier(k: AnimKey, b: Bezier) {
    POINT_KEYS.forEach((p, i) => c.set(`${k}${p}` as keyof typeof controls, b[i]));
  }
  async function copy() {
    try {
      await navigator.clipboard.writeText(json);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <ControlsLayout controls={c}>
      <main className="mx-auto flex w-full max-w-2xl flex-col gap-4 px-4 py-4">
        <div className="flex justify-end">
          <Button variant="outline" size="icon" className="sm:w-auto sm:px-2.5" onClick={copy} aria-label="Copy curves.json">
            {copied ? <CheckIcon /> : <CopyIcon />}
            <span className="hidden sm:inline">Copy curves.json</span>
          </Button>
        </div>
        {ANIMS.map(({ key, label }) => (
          <CurveCard key={key} anim={key} label={label} setting={settings[key]} onBezier={(b) => setBezier(key, b)} />
        ))}
        <pre className="rounded-lg bg-muted p-3 text-xs break-words whitespace-pre-wrap text-muted-foreground">{json}</pre>
      </main>
    </ControlsLayout>
  );
}
