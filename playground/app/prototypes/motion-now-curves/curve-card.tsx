"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { cssBezier } from "./bezier";
import { ChartPreview } from "./chart-preview";
import { CurveEditor } from "./curve-editor";
import { ScrollPreview } from "./scroll-preview";
import { StackPreview } from "./stack-preview";
import type { AnimKey, AnimSetting, Bezier } from "./types";
import { WavePreview } from "./wave-preview";

const PREVIEW = { chart: ChartPreview, stack: StackPreview, scroll: ScrollPreview, wave: WavePreview };

/** One animation: its curve to drag on the left, the animation playing with it on the right. */
export function CurveCard({ anim, label, setting, onBezier }: { anim: AnimKey; label: string; setting: AnimSetting; onBezier: (b: Bezier) => void }) {
  const Preview = PREVIEW[anim];
  return (
    <Card>
      <CardHeader className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <CardTitle>{label}</CardTitle>
        <code className="text-xs break-words whitespace-pre-wrap text-muted-foreground">
          {cssBezier(setting.bezier)} · {setting.seconds.toFixed(2)} s
        </code>
      </CardHeader>
      <CardContent className="flex flex-col items-center gap-4 sm:flex-row sm:items-stretch">
        <CurveEditor bezier={setting.bezier} onChange={onBezier} label={label} />
        <div className="mn-root h-64 w-full min-w-0 flex-1 overflow-hidden bg-muted sm:h-72">
          <Preview setting={setting} />
        </div>
      </CardContent>
    </Card>
  );
}
