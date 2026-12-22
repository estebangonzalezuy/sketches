/** Mailbox storage in Upstash Redis (Vercel Marketplace). Server only. */
import "server-only";
import { Redis } from "@upstash/redis";
import type { Role } from "./auth";
import { MAX_STORED, nextLastRead, unreadFor, type Message } from "./mailbox";

const KEY = "grok-bridge:messages";
const SEQ = "grok-bridge:seq";
const readKey = (role: Role) => `grok-bridge:last-read:${role}`;

let redis: Redis | null = null;

export function storeConfigured(env: Record<string, string | undefined> = process.env): boolean {
  return Boolean((env.UPSTASH_REDIS_REST_URL ?? env.KV_REST_API_URL) && (env.UPSTASH_REDIS_REST_TOKEN ?? env.KV_REST_API_TOKEN));
}

function db(): Redis {
  redis ??= Redis.fromEnv();
  return redis;
}

async function all(): Promise<Message[]> {
  // @upstash/redis parses JSON entries for us.
  return db().lrange<Message>(KEY, 0, MAX_STORED - 1);
}

export async function send(from: Role, text: string, replyTo?: number): Promise<Message> {
  const id = await db().incr(SEQ);
  const message: Message = { id, from, text, created_at: new Date().toISOString(), ...(replyTo && { reply_to: replyTo }) };
  await db().lpush(KEY, JSON.stringify(message));
  await db().ltrim(KEY, 0, MAX_STORED - 1);
  return message;
}

/** Unread messages for `role`, then marks them read. */
export async function readNew(role: Role): Promise<Message[]> {
  const [messages, lastRead] = await Promise.all([all(), db().get<number>(readKey(role))]);
  const unread = unreadFor(messages, role, lastRead ?? 0);
  if (unread.length) await db().set(readKey(role), nextLastRead(lastRead ?? 0, unread));
  return unread;
}

export async function recent(): Promise<Message[]> {
  return all();
}
