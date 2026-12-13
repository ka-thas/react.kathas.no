import { createContext, useEffect, useMemo, useState } from "react";

// Photo clicks and post views, counted in Redis by api/stats.ts.
// Dev view: open any page with ?dev to see the counts (saved in this browser),
// ?dev=off to hide them. Your own clicks aren't counted while it is on.

const DEV_KEY = "kathas-dev";

function readDev() {
  const param = new URLSearchParams(window.location.search).get("dev");
  if (param !== null) {
    if (param === "off" || param === "0") localStorage.removeItem(DEV_KEY);
    else localStorage.setItem(DEV_KEY, "1");
  }
  return localStorage.getItem(DEV_KEY) === "1";
}

export const devView = typeof window !== "undefined" && readDev();

/** Counts one photo click or post view. Fire and forget. */
export function track(kind, id) {
  if (devView || !id || import.meta.env.DEV) return;
  fetch("/api/stats", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ kind, id }),
    keepalive: true,
  }).catch(() => {});
}

/** { id: count } for "photo", "post" or "social", fetched only in the dev view. */
export function useCounts(kind) {
  const [counts, setCounts] = useState({});
  useEffect(() => {
    if (!devView) return;
    const controller = new AbortController();
    fetch(`/api/stats?kind=${kind}`, { signal: controller.signal })
      .then((r) => r.json())
      .then((d) => setCounts(d.counts ?? {}))
      .catch(() => {});
    return () => controller.abort();
  }, [kind]);
  return counts;
}

/**
 * Faint glow for a count that grows linearly with its share of the largest
 * count, and warms from green toward yellow like a heatmap.
 */
export function glow(count, max) {
  if (!count || !max) return undefined;
  const t = count / max;
  const hue = 155 - 105 * t; // 155 green -> 50 yellow
  return `0 0 ${3 + 11 * t}px ${1 + 3 * t}px hsla(${hue}, 85%, 48%, ${0.4 + 0.5 * t})`;
}

// { counts, max } for the photo frames on /photos, so the layouts don't need a new prop.
export const PhotoCounts = createContext(null);

// { counts, max } for the links on /social; links outside that page get null and aren't tracked.
export const SocialCounts = createContext(null);

/** { counts, max, dev } for a Provider value; counts stay {} outside the dev view. */
export function useCountsWithMax(kind) {
  const counts = useCounts(kind);
  return useMemo(
    () => ({ counts, max: Math.max(0, ...Object.values(counts)), dev: devView }),
    [counts],
  );
}
