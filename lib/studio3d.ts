import type { Locale } from "@/lib/i18n";

// The 3D studio is a prebuilt static bundle in public/3d, served at /3d by a rewrite in
// next.config.ts and skipped by proxy.ts: it never sees the locale routing, so it is told the
// page's language with ?l= (otherwise it guesses from the browser). The bare `studio` flag says the
// visitor already chose to enter: it skips its own entry button and opens once it has loaded.
// Link to it with a plain <a>, never next/link: it is a file outside the router, so a client-side
// navigation or a prefetch has nothing to load.
export function studio3dHref(lang: Locale): string {
  return `/3d?l=${lang}&studio`;
}
