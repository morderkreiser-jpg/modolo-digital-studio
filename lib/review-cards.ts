// Numbered review cards sold to clients (first run, December 2026: 201-225 counter, 226-250 pocket).
//
// Every card carries its own number, printed and encoded as modolodigitalstudio.ch/c/<number> in the
// QR code and in the NFC chip. The number means nothing until the card is sold: then it is
// linked here to the client's Google review page and the card works at once, with no sticker and no
// phone app. If the client changes listing, one line changes here and the card stays as it is.
//
// Same reasons as lib/review-links.ts: Google has retired link schemes before, listings move, and a
// printed card outlives both. So the card never carries the Google URL itself.
//
// Number blocks: 101-199 Italian cards, 201-299 German cards. The block also picks the homepage an
// unsold card opens. Numbers are never reused: a sold card keeps working for as long as it exists.

export type ReviewCard = {
  /** Who has the card. Server-side only: this file must never be imported by client code. */
  client: string;
  /** Google review link, https://search.google.com/local/writereview?placeid=... */
  url: string;
  /** Date of sale, YYYY-MM-DD. */
  since: string;
};

export const REVIEW_CARDS: Record<string, ReviewCard> = {
  // "101": { client: "…", url: "https://search.google.com/local/writereview?placeid=…", since: "2026-12-…" },
};

// Only Google review pages: a typo here must never turn a sold card into an open redirect.
const REVIEW_HOSTS = new Set(["search.google.com", "www.google.com", "g.page"]);

function isReviewUrl(value: string): boolean {
  try {
    const u = new URL(value);
    return u.protocol === "https:" && REVIEW_HOSTS.has(u.hostname);
  } catch {
    return false;
  }
}

/**
 * Where card `nr` goes: the client's review page if it has been sold, otherwise the studio homepage
 * in the language of its number block. Never a 404: the card may be in somebody's hand.
 */
export function cardTarget(nr: string, cards: Record<string, ReviewCard> = REVIEW_CARDS): string {
  const card = /^\d{3}$/.test(nr) && Object.hasOwn(cards, nr) ? cards[nr] : undefined;
  if (card && isReviewUrl(card.url)) return card.url;
  if (/^1\d\d$/.test(nr)) return "/it";
  if (/^2\d\d$/.test(nr)) return "/de";
  return "/";
}
