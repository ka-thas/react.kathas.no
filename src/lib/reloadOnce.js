// Reload the page, but at most once every 10 seconds, so a real outage can't loop.
export function reloadOnce() {
  try {
    const last = Number(sessionStorage.getItem("reloaded-at") || 0);
    if (Date.now() - last < 10000) return false;
    sessionStorage.setItem("reloaded-at", String(Date.now()));
  } catch {
    // sessionStorage blocked: reload anyway
  }
  window.location.reload();
  return true;
}
