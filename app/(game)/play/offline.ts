const built = "/_next/static/";
const path = (address: string) => {
  const url = new URL(address, location.origin);
  return url.origin === location.origin && url.pathname.startsWith(built) ? url.pathname + url.search : null;
};
const ours = (addresses: string[]) => [...new Set(addresses.map(path).filter((p) => p !== null))];

/** The scripts that came with this page. Call it before loading the game. */
export const pageScripts = () => ours([...document.scripts].map((s) => s.src).filter(Boolean));

/**
 * Asks public/sw.js to keep the game on this device, now that it is running and we
 * know every file it needs. The game plays the same if this fails.
 */
export async function keepForOffline(scripts: string[]) {
  if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
  await navigator.serviceWorker.register("/sw.js", { scope: "/play" });
  const [{ active }] = await Promise.all([navigator.serviceWorker.ready, document.fonts.ready]);
  const files = ours(performance.getEntriesByType("resource").map((r) => r.name));
  active?.postMessage({ type: "keep", scripts, files });
}
