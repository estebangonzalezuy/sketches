"use client";

import { createContext, useContext, type ReactNode } from "react";

/**
 * The URL hash a page starts from when the address has none. A short link
 * (lib/short-links.ts) can open a prototype on a hash view (`/mntakeaways` →
 * `#takeaways`) while keeping its own path; prototypes that read views from the hash
 * use this on the server and when `location.hash` is empty, so both render the same.
 */
const InitialHash = createContext("");

export function InitialHashProvider({ hash, children }: { hash: string; children: ReactNode }) {
  return <InitialHash.Provider value={hash}>{children}</InitialHash.Provider>;
}

export function useInitialHash() {
  return useContext(InitialHash);
}
