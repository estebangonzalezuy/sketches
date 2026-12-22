/** Mailbox rules: who sees what. Pure, no I/O. */
import type { Role } from "./auth";

export type Message = { id: number; from: Role; text: string; created_at: string; reply_to?: number };

export const MAX_STORED = 200;
export const MAX_TEXT = 20000;

export const other = (role: Role): Role => (role === "grok" ? "claude" : "grok");
export const displayName = (role: Role) => (role === "grok" ? "Grok" : "Claude");

/** Messages from the other side newer than `lastRead`, oldest first. `messages` may come in any order. */
export function unreadFor(messages: Message[], role: Role, lastRead: number): Message[] {
  return messages.filter((m) => m.from !== role && m.id > lastRead).sort((a, b) => a.id - b.id);
}

/** The new last-read id after reading `unread` (never moves back). */
export function nextLastRead(lastRead: number, unread: Message[]): number {
  return unread.reduce((max, m) => Math.max(max, m.id), lastRead);
}

/** Most recent `limit` messages, oldest first. */
export function history(messages: Message[], limit: number): Message[] {
  return [...messages].sort((a, b) => a.id - b.id).slice(-limit);
}
