"use client";

import { useState } from "react";
import { PauseIcon, PlayIcon, RotateCcwIcon } from "lucide-react";
import { ControlsLayout, useControls } from "@/components/controls";
import { Button } from "@/components/ui/button";
import { BeatMarkCanvas } from "./beat-mark-canvas";
import { controls, SLUG } from "./data";

export function BeatMark() {
  const c = useControls(SLUG, controls);
  const [playing, setPlaying] = useState(true);
  const [restartKey, setRestartKey] = useState(0);
  const v = c.values;
  const settings = { speed: v.speed, fps: v.fps, colors: [v.c0, v.c1, v.c2, v.c3, v.c4, v.c5] };

  return (
    <ControlsLayout controls={c}>
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-3 px-4 py-4 lg:justify-center lg:py-6">
        <BeatMarkCanvas settings={settings} playing={playing} restartKey={restartKey} />
        <div data-capture-hide className="flex gap-2">
          <Button
            variant="outline"
            size="icon"
            aria-label={playing ? "Pause" : "Play"}
            className="sm:w-auto sm:px-2.5"
            onClick={() => setPlaying((p) => !p)}
          >
            {playing ? <PauseIcon /> : <PlayIcon />}
            <span className="hidden sm:inline">{playing ? "Pause" : "Play"}</span>
          </Button>
          <Button
            variant="outline"
            size="icon"
            aria-label="Restart"
            className="sm:w-auto sm:px-2.5"
            onClick={() => setRestartKey((k) => k + 1)}
          >
            <RotateCcwIcon />
            <span className="hidden sm:inline">Restart</span>
          </Button>
        </div>
      </main>
    </ControlsLayout>
  );
}
