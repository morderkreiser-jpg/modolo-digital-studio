// Where the printed QR codes land.
//
// The cards carry /bewertung (Winterthur) and /recensione (San Vendemiano), NOT the Google URL
// itself. Three reasons, and they are the difference between a card that lasts and dead paper:
//
//   - the `g.page/r/…/review` short-link format is undocumented and Google has retired link
//     schemes before (generic goo.gl links stopped resolving on 25 Aug 2025). A printed card
//     outlives a URL scheme;
//   - the target can be re-pointed without reprinting — a merged listing, a second location, a
//     re-verified profile all become an env change instead of a discarded run;
//   - it is the only place a scan can ever be counted. The Google link tells us nothing.
//
// A review lands on whichever profile the link names and CANNOT be moved afterwards, so the two
// routes are deliberately separate and must never be collapsed into one.
import { SITE } from "@/lib/site";

export type ReviewProfile = "ch" | "it";

const LOCALITY: Record<ReviewProfile, string> = {
  ch: SITE.address.locality,
  it: SITE.addressIt.locality,
};

// The profile's own "ask for reviews" short link, taken from the Google Business Profile panel
// (Demander des avis / Chiedi recensioni). Not a secret — it is meant to be handed to strangers —
// so it lives in the code rather than in an env var, and the card works on a plain deploy.
// GOOGLE_REVIEW_CH / _IT still override it, which is how it gets changed without a commit.
//
// Verified 14 Sep 2026: g.page/r/CdOPu9QEjl1CEBM/review resolves to
// search.google.com/local/writereview?placeid=ChIJLfH5iSWZmkcR04-71ASOXUI — the Winterthur
// profile, review box first, no intermediate tap for a signed-in phone.
//
// San Vendemiano uses the same writereview format, built from its place id (checked on Google Maps
// on 12 Dec 2026: "Modolo Digital Studio", Via Toniolo 17, 31020 San Vendemiano TV). If the panel's
// own g.page link is ever preferred, set GOOGLE_REVIEW_IT (see below) or replace it here.
const DEFAULT_LINK: Record<ReviewProfile, string | undefined> = {
  ch: "https://g.page/r/CdOPu9QEjl1CEBM/review",
  it: "https://search.google.com/local/writereview?placeid=ChIJIRYYT0sVeUcRZpotKwN7Sdk",
};

/**
 * The review URL for a profile. Prefers the configured Google link; falls back to a Maps search
 * for the business so a scanned card is never a dead end.
 *
 * Set in the Vercel project (Production + Preview), then redeploy:
 *   GOOGLE_REVIEW_CH = https://g.page/r/…/review     (profilo Winterthur)
 *   GOOGLE_REVIEW_IT = https://g.page/r/…/review     (profilo San Vendemiano)
 *
 * Read per request rather than at module scope: the value must be changeable by editing the
 * environment, which is the whole point of routing the QR through our own domain.
 */
export function reviewTarget(profile: ReviewProfile): string {
  const configured = (profile === "ch" ? process.env.GOOGLE_REVIEW_CH : process.env.GOOGLE_REVIEW_IT)?.trim();
  if (configured) return configured;

  const known = DEFAULT_LINK[profile];
  if (known) return known;

  // Fallback: the profile's own Maps entry. One extra tap ("Write a review") rather than a 404 —
  // worse than the direct link, and infinitely better than a card that goes nowhere.
  const query = encodeURIComponent(`${SITE.name} ${LOCALITY[profile]}`);
  return `https://www.google.com/maps/search/?api=1&query=${query}`;
}

// The Winterthur profile's Google place id, from the verified writereview URL above.
const PLACE_ID_CH = "ChIJLfH5iSWZmkcR04-71ASOXUI";
// The San Vendemiano profile's Google place id, from the writereview URL above.
const PLACE_ID_IT = "ChIJIRYYT0sVeUcRZpotKwN7Sdk";

/**
 * Where to send someone to READ the reviews — not to write one.
 *
 * The distinction matters and is easy to get wrong: reviewTarget() opens the review COMPOSER,
 * which is the right thing on a printed card handed to a finished client and exactly the wrong
 * thing on the business card of someone you met five minutes ago. Asking a stranger to rate you
 * before you have done anything for them is the one move that makes the four real reviews look
 * worse than none.
 *
 * `?q=place_id:` is Google's documented Maps URL form and survives link-scheme changes better
 * than the g.page short links; SITE.googleBusiness (env) overrides it when set.
 */
export function googleProfileUrl(profile: ReviewProfile = "ch"): string {
  // The env override names the Winterthur profile only.
  const configured = profile === "ch" ? process.env.NEXT_PUBLIC_GOOGLE_BUSINESS_URL?.trim() : undefined;
  if (configured) return configured;
  return `https://www.google.com/maps/place/?q=place_id:${profile === "ch" ? PLACE_ID_CH : PLACE_ID_IT}`;
}

/** True when a real Google review link exists (env or built in) rather than the Maps fallback. */
export function isReviewLinkConfigured(profile: ReviewProfile): boolean {
  const v = (profile === "ch" ? process.env.GOOGLE_REVIEW_CH : process.env.GOOGLE_REVIEW_IT)?.trim();
  return Boolean(v || DEFAULT_LINK[profile]);
}
