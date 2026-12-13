import { createHash } from "node:crypto";
import { Redis } from "@upstash/redis";
import type { VercelRequest, VercelResponse } from "@vercel/node";

// Same Redis as api/visit.ts.
const redis = new Redis({
  url: process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL!,
  token: process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN!,
});

// One Redis hash per kind: field = photo id or post slug, value = count.
const HASHES = { photo: "photo-clicks", post: "post-views", social: "social-clicks" } as const;
type Kind = keyof typeof HASHES;

const ID = /^[\w.-]{1,100}$/;
const SAME_ITEM_TTL = 10 * 60; // one count per visitor and item every 10 minutes
const IP_LIMIT = 100; // counts per visitor per hour

// Visitors are told apart by a hash of their IP, never the IP itself.
function visitor(req: VercelRequest) {
  const fwd = req.headers["x-forwarded-for"];
  const ip = (Array.isArray(fwd) ? fwd[0] : fwd)?.split(",")[0].trim() || req.socket?.remoteAddress || "?";
  return createHash("sha256").update(ip).digest("hex").slice(0, 16);
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === "GET") {
    const kind = req.query.kind as Kind;
    if (!(kind in HASHES)) return res.status(400).json({ error: "bad kind" });
    const counts = (await redis.hgetall<Record<string, number>>(HASHES[kind])) ?? {};
    res.setHeader("Cache-Control", "no-store");
    return res.json({ counts });
  }

  if (req.method !== "POST") return res.status(405).end();

  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body ?? {};
  const { kind, id } = body as { kind?: Kind; id?: string };
  if (!kind || !(kind in HASHES) || typeof id !== "string" || !ID.test(id)) {
    return res.status(400).json({ error: "bad request" });
  }

  const who = visitor(req);
  // Refreshes and repeat clicks within the window don't count again.
  const fresh = await redis.set(`seen:${kind}:${who}:${id}`, 1, { nx: true, ex: SAME_ITEM_TTL });
  if (!fresh) return res.status(204).end();

  const used = await redis.incr(`rate:${who}`);
  if (used === 1) await redis.expire(`rate:${who}`, 3600);
  if (used > IP_LIMIT) return res.status(429).end();

  await redis.hincrby(HASHES[kind], id, 1);
  return res.status(204).end();
}
