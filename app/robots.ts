import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    // Technical routes and the redirects behind the printed review QR codes. /preview has noindex already.
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/bewertung", "/recensione", "/c/"] },
    sitemap: `${SITE.url}/sitemap.xml`,
  };
}
