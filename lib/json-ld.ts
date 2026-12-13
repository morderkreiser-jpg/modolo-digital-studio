// Builders for schema.org structured data graphs. Plain module (server-importable).
// Each graph is emitted in the locale of the page it is rendered on, so the FAQ rich
// results and entity URLs match what the visitor (and crawler) actually sees.
import { SITE } from "./site";
import { FAQS, SERVICE_META } from "./site-data";
import type { ServiceSlug } from "./site";
import { localizedHref, type Locale } from "./i18n";
import { WEBSITES, CARE, BRANDING, PRICING_UI } from "./pricing";
import { DEFAULT_REGION, type Region } from "./region";
import { LOCAL_AREAS, type CitySlug } from "./local-seo";
import { googleProfileUrl } from "./review-links";

// Absolute URL for a locale-aware path. abs("/") -> SITE.url ; abs("/de") -> SITE.url + "/de".
const abs = (path: string) => SITE.url + (path === "/" ? "" : path);

const postalAddress = {
  "@type": "PostalAddress",
  streetAddress: SITE.address.street,
  postalCode: SITE.address.postalCode,
  addressLocality: SITE.address.locality,
  addressRegion: SITE.address.region,
  addressCountry: SITE.address.country,
};

const postalAddressIt = {
  "@type": "PostalAddress",
  streetAddress: SITE.addressIt.street,
  postalCode: SITE.addressIt.postalCode,
  addressLocality: SITE.addressIt.locality,
  addressRegion: SITE.addressIt.region,
  addressCountry: SITE.addressIt.country,
};

// Name of the /prezzi page as the page itself shows it (its H1), per locale: "Leistungen & Preise".
const pricingPageName = (locale: Locale) => PRICING_UI[locale].heading1 + PRICING_UI[locale].headingAccent;

// The cities on the service area of the Winterthur Google Business Profile.
const SERVICE_AREA_CH = ["Winterthur", "Zürich", "St. Gallen", "Schaffhausen", "Frauenfeld"];

// Mon-Fri 9-18: the hours on the Winterthur Google Business Profile (checked 12 Dec 2026).
// There is no geo on purpose: the profile hides the street address, so the pin must not be published.
const OPENING_HOURS_CH = [
  {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
    opens: "09:00",
    closes: "18:00",
  },
];

// Google Business Profile URL, if configured — appended to sameAs where it belongs.
const googleBusinessSameAs = SITE.googleBusiness ? [SITE.googleBusiness] : [];

// The Winterthur Google Business Profile as a Maps place URL (place_id form, lib/review-links.ts).
// Emitted as `hasMap` on the Winterthur business and in Organization.sameAs. It is independent of
// NEXT_PUBLIC_GOOGLE_BUSINESS_URL on purpose: that variable also switches on the placeholder geo
// and opening hours below, which must first be replaced with the real pin and hours (seo-perf §4).
const googleMapUrl = googleProfileUrl();
// Same form for the San Vendemiano profile (place_id).
const googleItMapUrl = googleProfileUrl("it");
const organizationSameAs = [...new Set([SITE.instagram, SITE.facebook, googleMapUrl, ...googleBusinessSameAs])];

// Opening hours are only emitted once the Google Business Profile is configured
// (NEXT_PUBLIC_GOOGLE_BUSINESS_URL). They are the real ones from the profile; keep them in step
// with it if they ever change.
const verifiedLocalData = SITE.googleBusiness
  ? { openingHoursSpecification: OPENING_HOURS_CH }
  : {};

// Emette SEMPRE nulla, e non e' una svista: e' la regola di Google, non una cautela nostra.
//
// "Review snippet" structured data guidelines:
//   "If the entity that's being reviewed controls the reviews about itself, their pages that use
//    LocalBusiness or any other type of Organization structured data are ineligible for star
//    review feature. For example, a review about entity A is placed on the website of entity A,
//    either directly in their structured data or through an embedded third-party widget (for
//    example, Google Business reviews or Facebook reviews widget)."
//
// Le recensioni in data/reviews.ts sono autentiche e verificabili sulla scheda Google, ma sono
// ospitate sul dominio dell'azienda recensita: per Google restano "self-serving" QUALUNQUE sia il
// loro numero. Quindi niente aggregateRating e niente Review qui — le stelle nei risultati di
// ricerca arrivano dalla scheda Google Business, che e' il canale legittimo per ottenerle.
//
// Restano visibili ai visitatori in components/testimonials.tsx: quello e' lecito, ed e' anche il
// posto dove servono davvero, perche' le legge una persona che sta decidendo se scriverti.
//
// NON reintrodurre un aggregateRating "adesso che le recensioni sono tante": il numero non c'entra.
function aggregateReviewFields() {
  return {};
}

// The Winterthur business node (#business-ch), shared by the home graph and the city pages so
// every {"@id": ".../#business-ch"} reference resolves inside the page that uses it.
function businessChNode(locale: Locale) {
  return {
    "@type": "ProfessionalService",
    "@id": `${SITE.url}/#business-ch`,
    name: SITE.name,
    url: SITE.url,
    image: `${SITE.url}/og-image.png`,
    telephone: SITE.phone,
    email: SITE.email,
    address: postalAddress,
    hasMap: googleMapUrl,
    ...verifiedLocalData,
    areaServed: SERVICE_AREA_CH.map((name) => ({ "@type": "City", name })),
    knowsLanguage: ["de", "it", "en"],
    priceRange: "CHF 190-7400",
    inLanguage: locale,
    ...(googleBusinessSameAs.length ? { sameAs: googleBusinessSameAs } : {}),
    ...aggregateReviewFields(),
    parentOrganization: { "@id": `${SITE.url}/#organization` },
  };
}

export function homeGraph(locale: Locale) {
  const homeUrl = abs(localizedHref(locale, "/"));
  // The Italian business entity (EUR, IT address) only belongs on the Italian pages; on /de and
  // the English root the graph carries just the Swiss entity, keeping the local focus clean.
  const includeIt = locale === "it";
  const businessIt = {
    "@type": "ProfessionalService",
    "@id": `${SITE.url}/#business-it`,
    name: SITE.name,
    url: SITE.url,
    image: `${SITE.url}/og-image.png`,
    telephone: SITE.phoneIt,
    email: SITE.email,
    address: postalAddressIt,
    hasMap: googleItMapUrl,
    sameAs: [googleItMapUrl],
    // The San Vendemiano profile shows its address to everyone, and from 12.12.2026 so does the footer
    // of the Italian pages (Francesco's choice). Pin and hours as on that profile (Google Maps, 12.12.2026).
    geo: { "@type": "GeoCoordinates", latitude: 45.8876428, longitude: 12.3272145 },
    openingHoursSpecification: OPENING_HOURS_CH,
    areaServed: { "@type": "Country", name: "Italy" },
    knowsLanguage: ["it"],
    parentOrganization: { "@id": `${SITE.url}/#organization` },
  };
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE.url}/#organization`,
        name: SITE.name,
        url: SITE.url,
        logo: `${SITE.url}/logo-icon.png`,
        image: `${SITE.url}/og-image.png`,
        email: SITE.email,
        telephone: SITE.phone,
        contactPoint: {
          "@type": "ContactPoint",
          telephone: SITE.phone,
          contactType: "customer service",
          availableLanguage: ["German", "Italian", "English"],
        },
        address: postalAddress,
        location: [
          { "@id": `${SITE.url}/#business-ch` },
          ...(includeIt ? [{ "@id": `${SITE.url}/#business-it` }] : []),
        ],
        sameAs: organizationSameAs,
        founder: { "@type": "Person", name: SITE.founder },
      },
      businessChNode(locale),
      ...(includeIt ? [businessIt] : []),
      {
        "@type": "WebSite",
        "@id": `${homeUrl}#website`,
        url: homeUrl,
        name: SITE.name,
        inLanguage: locale,
        publisher: { "@id": `${SITE.url}/#organization` },
      },
      {
        "@type": "FAQPage",
        "@id": `${homeUrl}#faq`,
        inLanguage: locale,
        mainEntity: FAQS[locale].map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      },
    ],
  };
}

export function serviceGraph(slug: ServiceSlug, locale: Locale) {
  const s = SERVICE_META[locale][slug];
  const url = abs(localizedHref(locale, `/servizi/${slug}`));
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Organization", "@id": `${SITE.url}/#organization`, name: SITE.name, url: SITE.url, logo: `${SITE.url}/logo-icon.png` },
      {
        "@type": "Service",
        "@id": `${url}#service`,
        name: s.title,
        description: s.description,
        url,
        serviceType: s.title,
        inLanguage: locale,
        provider: { "@id": `${SITE.url}/#organization` },
        areaServed: [
          { "@type": "Country", name: "Switzerland" },
          { "@type": "Country", name: "Italy" },
        ],
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: abs(localizedHref(locale, "/")) },
          { "@type": "ListItem", position: 2, name: pricingPageName(locale), item: abs(localizedHref(locale, "/prezzi")) },
          { "@type": "ListItem", position: 3, name: s.title, item: url },
        ],
      },
    ],
  };
}

// Structured data for a local-SEO area page (/webdesign/[city]): a WebPage that is "about" the
// one Winterthur business (#business-ch). The business node is emitted here too, so the
// reference resolves inside the page; there is no second business with another name.
export function localAreaGraph(slug: CitySlug, locale: Locale) {
  const area = LOCAL_AREAS[slug];
  const url = abs(localizedHref(locale, `/webdesign/${slug}`));
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Organization", "@id": `${SITE.url}/#organization`, name: SITE.name, url: SITE.url, logo: `${SITE.url}/logo-icon.png` },
      businessChNode(locale),
      {
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url,
        inLanguage: locale,
        about: { "@id": `${SITE.url}/#business-ch` },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: abs(localizedHref(locale, "/")) },
          { "@type": "ListItem", position: 2, name: area.h1accent[locale], item: url },
        ],
      },
    ],
  };
}

const PRICING_LABEL: Record<Locale, string> = { en: "Pricing", de: "Preise", it: "Prezzi" };

function priceSpec(price: number, from: boolean, recurring: boolean, region: Region) {
  const spec: Record<string, unknown> = {
    "@type": "UnitPriceSpecification",
    priceCurrency: region === "it" ? "EUR" : "CHF",
  };
  if (from) spec.minPrice = price;
  else spec.price = price;
  if (recurring) spec.referenceQuantity = { "@type": "QuantitativeValue", value: 1, unitCode: "MON" };
  return spec;
}

function offer(name: string, description: string | undefined, price: number, from: boolean, recurring: boolean, region: Region) {
  return {
    "@type": "Offer",
    name,
    ...(description ? { description } : {}),
    itemOffered: { "@type": "Service", name, ...(description ? { description } : {}) },
    priceSpecification: priceSpec(price, from, recurring, region),
    availability: "https://schema.org/InStock",
    seller: { "@id": `${SITE.url}/#organization` },
  };
}

// Structured data for the /prezzi page. Emits the visitor's resolved pricing region (CHF/EUR;
// defaults to CH), matching the server-rendered HTML; amounts are plain Numbers (page formats).
export function pricingGraph(locale: Locale, region: Region = DEFAULT_REGION) {
  const url = abs(localizedHref(locale, "/prezzi"));
  const items = [
    ...WEBSITES.items.map((it) => offer(it.name[locale], it.desc[locale], it.price[region], it.from, false, region)),
    ...CARE.plans.map((p) => offer(p.name, undefined, p.price[region], false, true, region)),
    ...BRANDING.items.map((it) => offer(it.name[locale], it.desc[locale], it.price[region], it.from, it.recurring === true, region)),
  ];
  return {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Organization", "@id": `${SITE.url}/#organization`, name: SITE.name, url: SITE.url, logo: `${SITE.url}/logo-icon.png` },
      {
        "@type": "OfferCatalog",
        "@id": `${url}#pricing`,
        name: `${SITE.name} — ${PRICING_LABEL[locale]}`,
        url,
        inLanguage: locale,
        provider: { "@id": `${SITE.url}/#organization` },
        itemListElement: items,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: abs(localizedHref(locale, "/")) },
          { "@type": "ListItem", position: 2, name: PRICING_LABEL[locale], item: url },
        ],
      },
    ],
  };
}
