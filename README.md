# Nazioni Quest 🌍

Quiz statico e gamificato per imparare in inglese i **paesi** e le **nazionalità**, pensato per una verifica di prima media ma utile a chiunque. Nessun server, nessun account: i progressi restano nel browser.

- 135 paesi su tutti i continenti, con traduzione italiana, nazionalità inglese, forma plurale degli abitanti e un consiglio per ricordarseli.
- 5 tipi di esercizio: paese IT→EN, nazionalità IT→EN, paese EN→nazionalità, nazionalità EN→IT, abitanti EN.
- Gamification: XP, 9 livelli, serie giornaliera, 3 vite a lezione, 9 trofei, ripasso dilazionato, suggerimenti, suoni e coriandoli.
- Interfaccia Duolingo-style, mobile-first, accessibile e senza dipendenze runtime.
- Test unitari (Node) ed end-to-end (Playwright, desktop + mobile).
- Deploy immediato su Netlify (nessuna build).

## Avvio locale

Serve Python 3 (o qualsiasi server statico) e Node 20+ per i test.

```bash
npm install          # solo per i test e2e
npm run serve        # http://127.0.0.1:4173
```

Aprire `index.html` con doppio clic non funziona: i moduli ES richiedono un server HTTP.

## Test

```bash
npm test             # unit: dati, motore, salvataggio (node:test)
npx playwright install chromium
npm run test:e2e     # end-to-end: flusso completo, persistenza, mobile
npm run test:all     # tutto
```

I test unitari verificano anche l'integrità del dataset: campi obbligatori, id unici, traduzioni "insidiose" (Dutch, Swiss, Filipino, Ivorian…) e forme plurali irregolari. Gli e2e coprono home, risposta giusta/sbagliata, suggerimento, 10/10, reload con persistenza, modalità, risposta vuota, azzeramento, ripasso degli errori e overflow su mobile.

## Deploy su Netlify

Il sito è già pronto: `netlify.toml` dichiara `publish = "."` e nessun comando di build.

**Opzione A — da Git (consigliata)**
1. Su Netlify: *Add new site → Import an existing project*.
2. Scegli GitHub e il repository `nazionalita-quiz`.
3. Build command: vuoto. Publish directory: `.` (sono già in `netlify.toml`).
4. Deploy. Ogni push aggiorna il sito.

**Opzione B — da terminale**

```bash
npx netlify-cli deploy --prod --dir .
```

**Opzione C — drag & drop**: trascina la cartella del progetto su <https://app.netlify.com/drop> (escludi `node_modules` e `test-results`).

Dopo il deploy conviene impostare un nome semplice, ad esempio `nazioni-quest.netlify.app`.

## Come è fatto

```text
index.html            guscio dell'app
css/styles.css        stile completo (mobile-first, temi soft)
js/data.js            dataset: un oggetto per paese + consiglio
js/engine.js          normalizzazione risposte, esercizi, selezione, XP
js/store.js           localStorage: XP, serie, padronanza, trofei
js/app.js             schermate e flusso del gioco
tests/unit/           node:test
tests/e2e/            Playwright
```

### Aggiungere un paese

Basta un oggetto in `js/data.js`:

```js
{
  id: "sanmarino", it: "San Marino", en: "San Marino",
  natIt: "sammarinese", natEn: "Sammarinese", peopleEn: "Sammarinese",
  flag: "🇸🇲", continent: "Europa",
  tip: "San Marino → Sammarinese: -ese invariabile, come Maltese.",
}
```

Campi opzionali: `enAlt`, `natEnAlt`, `natItAlt`, `peopleEnAlt` (varianti accettate come risposta). Il test dei dati segnala subito campi mancanti o duplicati.

### Aggiungere un tipo di esercizio

Gli esercizi sono un registro in `js/engine.js`. Un nuovo tipo è un oggetto con `id`, `mode`, `minLevel`, `question`, `prompt(country)`, `sub(country)` e `answers(country)`; va aggiunto anche a `MODE_EXERCISES`. L'interfaccia è generica e lo mostra senza altre modifiche.

### Come funziona il ripasso

Ogni risposta aggiorna una "scatola" da 0 a 5 e una data di scadenza (0, 1, 2, 4, 7, 15 giorni). La lezione pesca prima i paesi mai visti, poi quelli sbagliati, poi quelli scaduti; i paesi padroneggiati (scatola ≥ 4) restano per il ripasso leggero. "Riprova gli errori" ricrea una lezione solo sui paesi sbagliati.

## Dati e verifica

Le nazionalità inglesi sono state confrontate con la voce Wikipedia *List of adjectival and demonymic forms for countries and nations* e con Wiktionary (EN/IT); gli aggettivi italiani dubbi sono stati controllati su Treccani e Wikizionario. Casi particolari coperti dai test:

| Paese | Nazionalità | Perché è insidioso |
| --- | --- | --- |
| Netherlands | Dutch | non "Netherlandish" |
| Denmark | Danish / a Dane | aggettivo ≠ persona |
| Sweden | Swedish / a Swede | aggettivo ≠ persona |
| Finland | Finnish / a Finn | doppia N |
| Poland | Polish / a Pole | aggettivo ≠ persona |
| Turkey | Turkish / a Turk | "turkey" = tacchino |
| Switzerland | Swiss | invariabile |
| Philippines | Filipino | non "Philippinian" |
| Ivory Coast | Ivorian | non "Ivory Coaster" |
| Madagascar | Malagasy | non "Madagascarian" |
| Cyprus | Cypriot | -us → -iot |
| Thailand | Thai | si toglie "-land" |
| Nepal | Nepali / Nepalese | due forme valide |
| Argentina | Argentinian / Argentine | due forme valide |
| UAE | Emirati | non "Emiratian" |

Il controllo delle risposte ignora maiuscole, accenti, spazi doppi, apostrofi, trattini, punteggiatura e un eventuale "the" iniziale: un ragazzino non deve perdere punti per la digitazione.

## Privacy

Tutto è locale: nessuna richiesta di rete a parte il font opzionale di Google Fonts. I progressi stanno in `localStorage` sotto la chiave `nazioni-quest:v1` e si cancellano da *I miei progressi → Azzera*.

## Licenza

MIT — vedi [LICENSE](LICENSE).
