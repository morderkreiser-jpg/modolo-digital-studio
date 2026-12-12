// Homepage copy: Chi siamo (#chi-siamo, FROZEN section, BRIEF §4.1) (en/de/it).
// `cta` has its own key (same label as the hero's primary CTA) so the hero copy can change alone.
// `kicker` is the section number only (SPEC §4.5 / COPY §10: 03 → 05); about.tsx renders
// `{t.kicker} · {t.label}` once the integrator renumbers it. Nothing else here may change.
import type { Locale } from "@/lib/i18n";

export type AboutCopy = {
  kicker: string;
  label: string;
  heading1: string;
  headingAccent: string;
  p1: string;
  cta: string;
  founder: {
    eyebrow: string;
    name: string;
    role: string;
    portraitAlt: string;
    bio1: string;
  };
};

export const ABOUT: Record<Locale, AboutCopy> = {
  en: {
    kicker: "05",
    label: "Who's behind it",
    heading1: "Not an agency. ",
    headingAccent: "And not a one-man show.",
    p1: "Your point of contact is always me, Francesco: I take on just a few projects at a time and see each one through personally, from the first message to the day you go live. I shoot the photos and videos myself too, at your place. So you talk directly to the person who does the work.",
    cta: "Get a fixed-price offer",
    founder: {
      eyebrow: "The founder",
      name: "Francesco Modolo",
      role: "Web Designer & Developer",
      portraitAlt: "Francesco Modolo — Founder of Modolo Digital Studio",
      bio1: "For over four years I've been building websites for small businesses across Switzerland: the code, the design, the SEO, the photos and the videos I do myself. I work on every site as if it were my own, because my name goes on it.",
    },
  },
  de: {
    kicker: "05",
    label: "Wer dahintersteckt",
    heading1: "Keine Agentur. ",
    headingAccent: "Und trotzdem nicht allein.",
    p1: "Deine feste Ansprechperson bin immer ich, Francesco: Ich nehme nur wenige Projekte auf einmal an und betreue jedes einzeln, von der ersten Nachricht bis zum Tag, an dem du online gehst. Auch die Fotos und Videos mache ich selber, bei dir vor Ort. So redest du direkt mit dem, der die Arbeit macht.",
    cta: "Offerte zum Festpreis anfordern",
    founder: {
      eyebrow: "Der Gründer",
      name: "Francesco Modolo",
      role: "Webdesigner & Entwickler",
      portraitAlt: "Francesco Modolo — Gründer von Modolo Digital Studio",
      bio1: "Seit über vier Jahren baue ich Websites für kleine Betriebe in der ganzen Schweiz: Code, Design, SEO, Fotos und Videos mache ich selbst. Ich arbeite an jeder Website, als wäre es meine eigene, schliesslich steht mein Name drauf.",
    },
  },
  it: {
    kicker: "05",
    label: "Chi c'è dietro",
    heading1: "Non un'agenzia. ",
    headingAccent: "E nemmeno da solo.",
    p1: "Il tuo referente sono sempre io, Francesco: prendo pochi progetti alla volta e li seguo uno per uno, dal primo messaggio al giorno in cui vai online. Anche le foto e i video li faccio io, da te. Così parli direttamente con chi fa il lavoro.",
    cta: "Chiedi un'offerta a prezzo fisso",
    founder: {
      eyebrow: "Il fondatore",
      name: "Francesco Modolo",
      role: "Web Designer & Sviluppatore",
      portraitAlt: "Francesco Modolo — Fondatore di Modolo Digital Studio",
      bio1: "Da oltre quattro anni costruisco siti per piccole attività in tutta la Svizzera: il codice, il design, la SEO, le foto e i video li faccio io. Lavoro a ogni sito come se fosse mio, perché sopra c'è il mio nome.",
    },
  },
};
