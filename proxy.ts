import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  DEFAULT_LOCALE,
  isLocale,
  localizedHref,
  canonicalizeSlugPath,
  type Locale,
} from "@/lib/i18n";
import { REGION_COOKIE, DEFAULT_REGION, isRegion } from "@/lib/region";

// Locale routing (Next 16 renamed "middleware" → "proxy").
// URL scheme: default locale (en) is served WITHOUT a prefix at the root; de/it are prefixed.
// Public slugs are localized (/de/leistungen, /pricing, ...) while the physical route folders
// stay canonical (servizi/prezzi/privacy); canonicalizeSlugPath maps public → physical.
//   /              -> negotiate, else rewrite to /en          (clean English URL)
//   /pricing       -> rewrite to /en/prezzi
//   /de/leistungen -> rewrite to /de/servizi                  (public slug → physical folder)
//   /en, /en/...   -> 308 redirect to the unprefixed equivalent (canonicalize the default locale)
// First visit with NO stored choice: Accept-Language decides. German (de/de-CH) is the primary
// experience on the .ch domain; anything else (incl. crawlers with no header) stays on English,
// which remains the clean-URL fallback / x-default. An EXPLICIT choice (NEXT_LOCALE cookie,
// even =en) always suppresses negotiation.

const COOKIE = "NEXT_LOCALE";
const ONE_YEAR = 60 * 60 * 24 * 365;

// Best supported locale from an Accept-Language header, honouring q-values. Returns `fallback`
// when nothing matches — DEFAULT_LOCALE (en) everywhere except the business card, see CARD_PATH.
function negotiateLocale(header: string | null, fallback: Locale = DEFAULT_LOCALE): Locale {
  if (!header) return fallback;
  const ranked = header
    .split(",")
    .map((part) => {
      const [tag, ...params] = part.trim().split(";");
      const q = params.find((p) => p.trim().startsWith("q="));
      const weight = q ? Number.parseFloat(q.split("=")[1]) : 1;
      return { base: tag.trim().toLowerCase().split("-")[0], weight: Number.isNaN(weight) ? 0 : weight };
    })
    .filter((x) => x.weight > 0)
    .sort((a, b) => b.weight - a.weight);
  for (const { base } of ranked) {
    if (isLocale(base)) return base; // "de-ch" -> "de", "it-it" -> "it", "en-us" -> "en"
  }
  return fallback;
}

// The digital business card (canonical segment; public slugs are /card, /de/visitenkarte,
// /it/biglietto). It is the ONE page where an unrecognised phone language should land on German
// rather than English: it is handed over in person in Winterthur, and a large share of the trades
// there run their phone in Albanian, Portuguese, Turkish or Serbian while doing every bit of
// business in German. Sending those people to an English business card is the wrong guess, and
// unlike the rest of the site there is no second chance — the card is read once, on the spot.
// Scoped deliberately to this path: the rest of the site keeps English as its clean-URL fallback,
// which is what is already indexed.
const CARD_PATH = "/biglietto";

// The region cookie follows the visitor's CURRENT country (Vercel geo header): IT -> "it" (the
// Italian WhatsApp number and address), everyone else -> "ch". Prices are CHF for every region.
// It is re-checked on every request: the CHF/EUR toggle that once made a stored choice worth keeping
// was removed in July 2026, and a cookie kept from a visit in Italy showed the Italian number for a
// year to someone back in Switzerland. Without a geo header (local dev) a valid cookie stays.
function ensureRegion(request: NextRequest, res: NextResponse) {
  const country = request.headers.get("x-vercel-ip-country");
  const current = request.cookies.get(REGION_COOKIE)?.value;
  const region = country
    ? country === "IT"
      ? "it"
      : DEFAULT_REGION
    : current && isRegion(current)
      ? current
      : DEFAULT_REGION;
  if (current !== region) {
    res.cookies.set(REGION_COOKIE, region, {
      path: "/",
      maxAge: ONE_YEAR,
      sameSite: "lax",
    });
  }
  return res;
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const firstSegment = pathname.split("/")[1];

  // 1) Canonicalize the default locale: /en or /en/... -> strip the prefix.
  if (firstSegment === DEFAULT_LOCALE) {
    const url = request.nextUrl.clone();
    url.pathname = pathname.slice(DEFAULT_LOCALE.length + 1) || "/";
    const res = NextResponse.redirect(url, 308);
    res.cookies.set(COOKIE, DEFAULT_LOCALE, { path: "/", maxAge: ONE_YEAR, sameSite: "lax" });
    return res;
  }

  // 2) Explicitly-prefixed non-default locale (/de, /it): map the public slug to the physical
  //    folder and serve, remembering the choice. /de/leistungen -> rewrite to /de/servizi.
  if (isLocale(firstSegment)) {
    const rest = pathname.slice(firstSegment.length + 1) || "/"; // drop "/de"
    const canon = canonicalizeSlugPath(rest); // /leistungen/web -> /servizi/web
    const url = request.nextUrl.clone();
    url.pathname = `/${firstSegment}${canon === "/" ? "" : canon}`;
    const res = canon === rest ? NextResponse.next() : NextResponse.rewrite(url);
    res.cookies.set(COOKIE, firstSegment, { path: "/", maxAge: ONE_YEAR, sameSite: "lax" });
    return ensureRegion(request, res);
  }

  // 3) Unprefixed path = default-locale (en) territory.
  const cookieLocale = request.cookies.get(COOKIE)?.value;

  // 3a) Explicit stored choice (de/it) -> redirect to its localized, prefixed URL.
  if (isLocale(cookieLocale) && cookieLocale !== DEFAULT_LOCALE) {
    const url = request.nextUrl.clone();
    url.pathname = localizedHref(cookieLocale, canonicalizeSlugPath(pathname));
    return NextResponse.redirect(url, 307);
  }

  // 3b) No stored choice -> negotiate Accept-Language (German primary on .ch). Redirect only to
  //     a prefixed locale (/de|/it), which re-enters via case 1/2, never case 3 — so no loop.
  if (!cookieLocale) {
    const isCard = canonicalizeSlugPath(pathname).replace(/\/$/, "") === CARD_PATH;
    const preferred = negotiateLocale(request.headers.get("accept-language"), isCard ? "de" : DEFAULT_LOCALE);
    if (preferred !== DEFAULT_LOCALE) {
      const url = request.nextUrl.clone();
      url.pathname = localizedHref(preferred, canonicalizeSlugPath(pathname));
      return NextResponse.redirect(url, 307); // 307 temporary: never pins "/" → /de in a cache
    }
  }

  // 3c) Fallback: serve English on the clean URL by rewriting to the internal /en tree.
  const canon = canonicalizeSlugPath(pathname); // /pricing -> /prezzi
  const url = request.nextUrl.clone();
  url.pathname = `/${DEFAULT_LOCALE}${canon === "/" ? "" : canon}`;
  return ensureRegion(request, NextResponse.rewrite(url));
}

export const config = {
  // Run on everything except Next internals, API routes, the two printed-QR review redirects,
  // the numbered review cards under /c/ ("c/" with the slash, so /contact is not excluded)
  // (route handlers with no locale dimension: the proxy would rewrite them into the /en tree and
  // 404 the card that was just scanned), the 3D studio at /3d and /3d/... ("3d/|3d$": exactly that
  // segment, so /3dx and /3d-anything stay ordinary site URLs; it is a prebuilt static bundle in
  // public/3d that picks its own language from ?l=, so a locale redirect or rewrite would break it,
  // and the locale and region cookies would be set by a page that never reads them), and files
  // with an extension (/_next/*, /sitemap.xml, /robots.txt, /og-image.png, /favicon.ico, ...).
  matcher: ["/((?!_next|api|bewertung|recensione|c/|3d/|3d$|.*\\..*).*)"],
};
