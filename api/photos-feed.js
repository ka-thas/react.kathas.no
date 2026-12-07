// RSS feed of the photo gallery, served at /photos/feed.xml (rewrite in vercel.json).
// Built from the manifest on each request, so it is current as soon as Pothos
// publishes; the CDN cache keeps the function from running for every reader.
// One item per day photos were taken, with that day's photos in order.
import { formatDay, parseManifest } from "../src/lib/photos.js";
import { pages, tabTitle } from "../src/lib/pages.js";

const SITE = "https://kathas.no";
const DAYS = 20;

const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const rfc822 = (iso) => new Date(iso).toUTCString();

function dayItem(day, photos, trips, base) {
  const trip = trips.get(photos[0].trip);
  const n = photos.length;
  const body = photos
    .map((p) => {
      const img = `<img src="${esc(new URL(p.file, `${base}/`).href)}" width="${p.width}" height="${p.height}" alt="Photo taken ${esc(formatDay(p.takenAt))}">`;
      const caption = p.caption ? `<p>${esc(p.caption).replace(/\n/g, "<br>")}</p>` : "";
      return `<p>${img}</p>${caption}`;
    })
    .join("");
  const title = `${trip ? `${trip.name}, ` : ""}${formatDay(photos[0].takenAt)}`;
  return `<item>
<title>${esc(title)}</title>
<link>${SITE}${pages.photos.path}</link>
<guid isPermaLink="false">photos-${day}</guid>
<pubDate>${rfc822(photos[n - 1].takenAt)}</pubDate>
<description>${esc(`<p>${n} ${n === 1 ? "photo" : "photos"}</p>${body}`)}</description>
</item>`;
}

export function buildFeed(manifest, base) {
  const trips = new Map(manifest.trips.map((t) => [t.id, t]));
  // Group by the local day in takenAt, oldest first within a day.
  const days = new Map();
  const photos = [...manifest.photos].sort((a, b) => Date.parse(a.takenAt) - Date.parse(b.takenAt));
  for (const p of photos) {
    const day = p.takenAt.slice(0, 10);
    if (!days.has(day)) days.set(day, []);
    days.get(day).push(p);
  }
  const items = [...days.entries()]
    .sort(([a], [b]) => (a < b ? 1 : -1))
    .slice(0, DAYS)
    .map(([day, list]) => dayItem(day, list, trips, base));

  const self = `${SITE}${pages.photos.feed}`;
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>${esc(tabTitle(pages.photos.title))}</title>
<link>${SITE}${pages.photos.path}</link>
<description>${esc(pages.photos.description)}</description>
<language>en</language>
<atom:link href="${self}" rel="self" type="application/rss+xml"/>
${manifest.updated ? `<lastBuildDate>${rfc822(manifest.updated)}</lastBuildDate>\n` : ""}${items.join("\n")}
</channel>
</rss>
`;
}

export default async function handler(req, res) {
  const base = (process.env.VITE_PHOTOS_BASE_URL ?? "").trim().replace(/\/+$/, "");
  if (!base) return res.status(503).send("Photo feed not set up");

  try {
    const r = await fetch(`${base}/manifest.json`);
    if (!r.ok) throw new Error(`manifest.json: HTTP ${r.status}`);
    const xml = buildFeed(parseManifest(await r.json()), base);
    res.setHeader("Content-Type", "application/rss+xml; charset=utf-8");
    res.setHeader("Cache-Control", "public, s-maxage=600, stale-while-revalidate=86400");
    return res.status(200).send(xml);
  } catch (error) {
    console.error("photos-feed:", error);
    return res.status(502).send("Couldn't load the photos");
  }
}
