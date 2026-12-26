# Lo studio 3D (`/3d`)

Questa guida spiega come lo studio 3D sta dentro il sito, come si aggiorna e come si fa trovare da
Google. È scritta per Francesco e per chi lavorerà sul codice dopo di lui.

In breve: `www.modolodigitalstudio.ch/3d` apre lo studio in 3D. Non è una pagina di Next.js: è un
pacchetto già costruito, copiato così com'è in `public/3d/`.

## Com'è fatto

- `public/3d/` contiene il pacchetto: `index.html`, i file con l'impronta nel nome in `h/`, le copie
  di alcune immagini del sito in `dati/sito/`, le licenze in `licenze.txt`. Non si modifica a mano.
- `next.config.ts`: la riscrittura `/3d` → `/3d/index.html` e le intestazioni (niente
  indicizzazione, cache di un anno per `h/`).
- `proxy.ts`: il proxy delle lingue salta `/3d`. La lingua arriva con `?l=de`, `?l=it` o `?l=en`.
- `lib/studio3d.ts`: l'indirizzo che usano il pulsante della home, il menu del telefono e il piè di
  pagina. Si collega con un `<a>` normale, mai con `next/link`.
- `.gitattributes`, `eslint.config.mjs` e `app/globals.css` tengono il pacchetto fuori dalla
  conversione degli a capo, da eslint e da Tailwind.

## Aggiornarlo

Il pacchetto nasce nel progetto «Modolo-Atelier», che non sta in questo repository. Lì si
costruisce con l'indirizzo `https://www.modolodigitalstudio.ch/3d` e la base `/3d/`, si prova in
locale e poi si sostituisce l'intero contenuto di `public/3d/`. I file vecchi di `h/` si tolgono:
cambiano nome a ogni modifica.

Quando rifarlo: il pacchetto contiene una copia dei testi del sito (prezzi, recensioni, contatti,
note legali, protezione dei dati) e di alcune immagini. Se una di queste cose cambia sul sito, lo
studio continua a mostrare la versione vecchia finché non si rifà e si ripubblica il pacchetto. La
copia non si aggiorna da sola: in Modolo-Atelier i testi stanno in `src/atelier/sito/contenuti.json`
e vanno riestratti dal sito prima di ricostruire.

Dopo la pubblicazione si controlla che i file serviti siano identici a quelli del pacchetto. Lo fa
`node src/atelier/online/prova-online.mjs https://www.modolodigitalstudio.ch/3d --cartella <cartella del pacchetto>`,
dal progetto Modolo-Atelier.

## Farlo trovare da Google

Per ora `/3d` è escluso dai motori di ricerca in due punti: l'intestazione `X-Robots-Tag` in
`next.config.ts` e il `<meta name="robots">` nel documento. Per farlo indicizzare vanno tolti tutti
e due: l'intestazione qui, il meta rifacendo il pacchetto. `robots.txt` non vieta `/3d` apposta: un
motore che non può leggere la pagina non vede il `noindex`.

## Peso

Circa 48 MB su disco e 26 MB in viaggio alla prima visita. Dopo, i file di `h/` arrivano dalla
cache del browser.
