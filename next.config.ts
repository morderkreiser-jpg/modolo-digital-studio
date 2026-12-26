import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Prefer AVIF (smaller than WebP) for the heavier photographic assets.
    formats: ["image/avif", "image/webp"],
  },
  // Permanent (308, treated as 301 by Google) redirects from the legacy Italian slugs to the
  // localized ones. These run BEFORE the proxy, so the proxy only ever sees the new URLs.
  async redirects() {
    return [
      // English (unprefixed): legacy IT slugs -> localized EN slugs.
      { source: "/servizi/:slug", destination: "/services/:slug", permanent: true },
      { source: "/prezzi", destination: "/pricing", permanent: true },
      // German: legacy IT slugs -> localized DE slugs.
      { source: "/de/servizi/:slug", destination: "/de/leistungen/:slug", permanent: true },
      { source: "/de/prezzi", destination: "/de/preise", permanent: true },
      { source: "/de/privacy", destination: "/de/datenschutz", permanent: true },
      // Italian keeps its slugs; EN /privacy is already canonical — no redirect needed.
    ];
  },
  // A second, file-looking URL for the business card's contact file. Some in-app browsers
  // (WhatsApp's in particular) ignore Content-Disposition and save the download under the last
  // path segment: from /api/vcard that produces a file called "vcard" with no extension, which
  // Android will not hand to Contacts. A URL that already ends in .vcf survives that.
  // The path contains a dot, so proxy.ts's matcher skips it and no locale rewrite interferes.
  //
  // The 3D studio is a prebuilt static bundle in public/3d (index.html plus hashed files), outside
  // the App Router. A folder in public/ is not served at its own path, so /3d is mapped onto its
  // index.html and the address bar keeps /3d. In this array form a rewrite runs after the public
  // files and before the dynamic [lang] route, so /3d never reaches the locale pages. /3d/ gets
  // Next's default 308 to /3d (no trailingSlash), and proxy.ts's matcher leaves both alone.
  async rewrites() {
    return [
      { source: "/francesco-modolo.vcf", destination: "/api/vcard" },
      { source: "/3d", destination: "/3d/index.html" },
    ];
  },
  // The hero film and the work screenshots carry a content hash in every file name
  // (tools/film/build-hero-film.mjs, public/img/work/*-<h8>.*): a changed file gets a new name,
  // so they can be cached for a year. Only these folders: other public files keep their
  // plain names and must stay revalidated.
  //
  // The 3D studio (/3d and everything under it) stays out of search engines for now: the
  // X-Robots-Tag covers the document and every file, the document repeats it in its <meta>, and
  // robots.txt deliberately does NOT disallow /3d (a crawler that may not fetch the page never
  // sees the noindex). frame-ancestors 'self': only the site itself may frame it. Its h/ folder
  // carries a content hash in every file name, like /film; dati/sito/ holds copies of site files
  // under their plain names, so those revalidate after an hour.
  async headers() {
    const immutable = [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }];
    const studio3d = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Content-Security-Policy", value: "frame-ancestors 'self'" },
      { key: "X-Robots-Tag", value: "noindex, nofollow, noarchive" },
    ];
    return [
      { source: "/film/:path*", headers: immutable },
      { source: "/img/work/:path*", headers: immutable },
      // ":path*" is zero or more segments, so this one also covers "/3d" itself.
      { source: "/3d/:path*", headers: studio3d },
      { source: "/3d/h/:path*", headers: immutable },
      { source: "/3d/dati/sito/:path*", headers: [{ key: "Cache-Control", value: "public, max-age=3600, must-revalidate" }] },
    ];
  },
};

export default nextConfig;
