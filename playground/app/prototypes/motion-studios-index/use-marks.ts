"use client";

import { useSyncExternalStore } from "react";
import { readStorage, storageKey, writeStorage } from "@/lib/storage";
import { SLUG } from "./data";
import type { Mark, Marks } from "./types";

const KEY = storageKey(SLUG, "marks");
const NONE: Marks = {};
const listeners = new Set<() => void>();
let marks: Marks | undefined;

function read(): Marks {
  if (!marks) {
    const stored = readStorage<Marks>(KEY);
    marks = stored && typeof stored === "object" ? stored : NONE;
  }
  return marks;
}

function subscribe(cb: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY) return;
    marks = undefined;
    cb();
  };
  listeners.add(cb);
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}

export function setMark(slug: string, patch: Partial<Mark>) {
  const mark: Mark = { ...(read()[slug] ?? { saved: false, note: "" }), ...patch };
  const next = { ...read(), [slug]: mark };
  if (!mark.saved && !mark.note) delete next[slug];
  marks = next;
  writeStorage(KEY, next);
  listeners.forEach((cb) => cb());
}

/** Saved studios and notes, kept in this browser only. */
export const useMarks = () => useSyncExternalStore(subscribe, read, () => NONE);
