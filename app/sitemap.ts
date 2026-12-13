import type { MetadataRoute } from "next";
import { SITE, SERVICE_SLUGS } from "@/lib/site";
import { LOCALES, localizedHref } from "@/lib/i18n";
import { LOCAL_CITIES } from "@/lib/local-seo";

// Absolute URL for a locale-aware path. abs("/") -> SITE.url ; abs("/de") -> SITE.url + "/de".
const abs = (path: string) => SITE.url + (path === "/" ? "" : path);

// Locale-agnostic base paths with the date their content last really changed (YYYY-MM-DD).
// Fixed on purpose: a date that moves with every build tells Google nothing. Update a date only
// when the content of that page changes; get it with `git log -1 --format=%cs -- <files>`:
//   home      content/home/*, components/home/*, app/[lang]/page.tsx, HOME_META + FAQS in lib/site-data.ts
//   prezzi    components/pricing-page.tsx, lib/pricing.ts
//   servizi   components/service-page.tsx, SERVICE_META in lib/site-data.ts
//   webdesign components/local-page.tsx, lib/local-seo.ts
//   legal     components/legal-page.tsx, app/[lang]/impressum, app/[lang]/privacy
const PAGES: { path: string; lastModified: string }[] = [
  { path: "/", lastModified: "2026-12-12" },
  { path: "/prezzi", lastModified: "2026-12-12" },
  ...SERVICE_SLUGS.map((slug) => ({ path: `/servizi/${slug}`, lastModified: "2026-12-12" })),
  ...LOCAL_CITIES.map((city) => ({ path: `/webdesign/${city}`, lastModified: "2026-12-12" })),
  { path: "/impressum", lastModified: "2026-11-17" },
  { path: "/privacy", lastModified: "2026-11-17" },
];

function languagesFor(path: string) {
  return {
    en: abs(localizedHref("en", path)),
    de: abs(localizedHref("de", path)),
    it: abs(localizedHref("it", path)),
    // Swiss-first: keep consistent with buildAlternates() in lib/i18n.ts.
    "x-default": abs(localizedHref("de", path)),
  };
}

export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.flatMap((p) =>
    LOCALES.map((locale) => ({
      url: abs(localizedHref(locale, p.path)),
      lastModified: p.lastModified,
      alternates: { languages: languagesFor(p.path) },
    }))
  );
}
