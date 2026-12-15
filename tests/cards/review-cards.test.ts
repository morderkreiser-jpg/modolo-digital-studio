// node --import ./tests/assistant/register.mjs --test tests/cards/review-cards.test.ts   (same "@/" loader as the assistant tests)
import test from "node:test";
import assert from "node:assert/strict";
import { cardTarget, REVIEW_CARDS, type ReviewCard } from "@/lib/review-cards";

const google = "https://search.google.com/local/writereview?placeid=ChIJLfH5iSWZmkcR04-71ASOXUI";
const cards: Record<string, ReviewCard> = {
  "101": { client: "Prova", url: google, since: "2026-12-15" },
  "102": { client: "Link sbagliato", url: "https://example.com/phishing", since: "2026-12-15" },
  "103": { client: "http senza s", url: "http://search.google.com/local/writereview?placeid=x", since: "2026-12-15" },
};

test("sold card opens the client's review page", () => assert.equal(cardTarget("101", cards), google));
test("a link outside Google is never followed", () => assert.equal(cardTarget("102", cards), "/it"));
test("plain http is refused", () => assert.equal(cardTarget("103", cards), "/it"));
test("unsold cards open the homepage in their language", () => {
  assert.equal(cardTarget("110", cards), "/it");
  assert.equal(cardTarget("205", cards), "/de");
});
test("anything else goes to the homepage, never a 404", () => {
  for (const nr of ["999", "1", "1011", "abc", "__proto__", "constructor", "١٠١"]) assert.equal(cardTarget(nr, cards), "/");
});
test("every real card points to a Google review page", () => {
  for (const [nr, c] of Object.entries(REVIEW_CARDS)) assert.equal(cardTarget(nr), c.url, `card ${nr}`);
});
