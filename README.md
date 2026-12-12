# Nazioni Quest 🌍

Quiz statico e gamificato per imparare in inglese i **paesi** e le **nazionalità**, pensato per una verifica di prima media ma utile a chiunque. Nessun server, nessun account: i progressi restano nel browser.

Sito live: **https://quixin.netlify.app** · repository: **https://github.com/stockmind/nazionalita-quiz**

- 140 voci tra paesi e aree del Regno Unito, su tutti i continenti, con traduzione italiana, nazionalità inglese, abitanti e un consiglio per ricordarli.
- 80 parole di scuola e di casa (cartellone, astuccio, lavagna…) con la loro traduzione inglese, allenabili nella modalità **Oggetti di scuola** o mescolate ai paesi della scheda in **Misto verifica**.
- 6 tipi di esercizio: paese IT→EN, nazionalità IT→EN, paese EN→nazionalità, nazionalità EN→IT, abitanti EN, parola IT→EN.
- Dopo ogni risposta la spiegazione mostra **paese** e **nazionalità** affiancati, con la traduzione italiana.
- Le risposte inglesi richiedono le maiuscole corrette; gli errori di maiuscola vengono segnalati.
- Quiz su misura: scegli continenti o la lista della verifica, quante domande fare e paesi, nazionalità o entrambi (10 domande all'avvio). Le scelte vengono salvate.
- Partita semplice con le 51 voci della scheda di verifica.
- Pronuncia con un pulsante 🔊 su ogni parola inglese (voce inglese di sistema, `en-GB` preferita; nessun file audio da scaricare).
- Gamification: XP, 9 livelli, serie giornaliera, 3 vite a lezione, 9 trofei, ripasso dilazionato, suggerimenti, suoni e coriandoli.
- Interfaccia Duolingo-style, mobile-first, accessibile e senza dipendenze runtime.
- La consegna evidenzia che cosa scrivere (paese o nazionalità) e in quale lingua; la modalità attiva è indicata durante il quiz. La versione è visibile nel footer e gli asset vengono aggiornati con ogni rilascio.
- Toccando l'etichetta della modalità durante il quiz si apre l'elenco completo dei paesi e delle aree possibili per quella partita.
- Test unitari (Node) ed end-to-end (Playwright, desktop + mobile).
- Deploy immediato su Netlify (nessuna build).
- **Nihongo Quest**, nella cartella `nihongo/` e su `/nihongo/`: trainer di giapponese con 208 kana (hiragana + katakana, compresi dakuten e yōon), 369 parole quotidiane in 9 contesti (negozi, ristorante, indicazioni, viaggi, cartelli, emergenze, vita quotidiana, numeri), esercizi di lettura, scrittura in kana, ascolto, significato, costruzione di frasi (82 frasi), coniugazione dei verbi (30 verbi: ます, て, た, ません), otto brani di lettura graduata e un glossario cercabile e un blocco di scrittura a mano con l'ordine dei tratti (KanjiVG), più la sessione di ripasso degli elementi scaduti. L'input non richiede una tastiera giapponese: il romaji diventa kana mentre scrivi, oppure usa la tastiera a schermo. Interfaccia in inglese. Dettagli e piano del corso in `nihongo/README.md`.

## Avvio locale

Serve Python 3 (o qualsiasi server statico) e Node 20+ per i test.

```bash
npm install          # solo per i test e2e
npm run serve        # http://127.0.0.1:4173
                     # giapponese: http://127.0.0.1:4173/nihongo/
```

Aprire `index.html` con doppio clic non funziona: i moduli ES richiedono un server HTTP.

## Test

```bash
npm test             # unit: dati, motore, salvataggio (node:test)
npx playwright install chromium
npm run test:e2e     # end-to-end: flusso completo, persistenza, mobile
npm run test:all     # tutto
```

I test unitari verificano anche l'integrità del dataset: campi obbligatori, id unici, traduzioni "insidiose" (Dutch, Swiss, Filipino, Ivorian…), forme plurali irregolari, lunghezza e semplicità dei consigli. Gli e2e (36, desktop + mobile) coprono home, maiuscole obbligatorie, partita semplice con la lista della verifica e ripetizione della stessa modalità dopo una sconfitta o un reload, quiz su misura per continenti o lista della verifica e salvataggio delle scelte, suggerimento, 10/10, persistenza, modalità, modalità oggetti di scuola, risposta vuota, pronuncia, azzeramento, ripasso degli errori e overflow su mobile.

## Deploy su Netlify

Il sito è già pronto: `netlify.toml` dichiara `publish = "."` e nessun comando di build. Il repository è collegato a Netlify: ogni push su `main` aggiorna <https://quixin.netlify.app>.

Per ricrearlo da zero:

**Opzione A — da Git (consigliata)**
1. Su Netlify: *Add new site → Import an existing project*.
2. Scegli GitHub e il repository `nazionalita-quiz`.
3. Build command: vuoto. Publish directory: `.` (sono già in `netlify.toml`).
4. Deploy.

**Opzione B — da terminale**

```bash
npx netlify-cli deploy --prod --dir .
```

**Opzione C — drag & drop**: trascina la cartella del progetto su <https://app.netlify.com/drop> (escludi `node_modules` e `test-results`).

## Come è fatto

```text
index.html            guscio dell'app
css/styles.css        stile completo (mobile-first, temi soft)
js/data.js            dataset: un oggetto per paese + consiglio
js/school.js          le 80 parole di scuola e di casa (italiano → inglese)
js/engine.js          normalizzazione risposte, esercizi, selezione, XP
js/store.js           localStorage: XP, serie, padronanza, trofei
js/app.js             schermate e flusso del gioco, pronuncia
tests/unit/           node:test
tests/e2e/            Playwright
AGENTS.md             contesto operativo per agenti che riprendono il progetto
```

### Lessico: paese o nazionalità?

- **Italy / Italia** è il **paese**, cioè il posto.
- **Italian / italiano** è la **nazionalità**, la parola per una persona che viene da lì (e anche l'aggettivo: *Italian food*).
- **Italians / the Italians** sono gli **abitanti**, al plurale.

Il quiz tiene separate le tre cose: gli esercizi "Paese" chiedono il nome del posto, quelli "Nazionalità" chiedono la parola per chi viene da lì, "Abitanti" (dal livello 3) chiede il plurale. Dopo ogni risposta la spiegazione mostra sempre la coppia completa, così il bambino non confonde *Italy* con *Italian*.

La modalità **Su misura** permette di scegliere un set (uno o più continenti oppure la Lista della verifica), il numero di domande e se allenare paesi, nazionalità o entrambi. Parte da 10 domande e può arrivare a tutte le voci del set. Le lezioni personalizzate non includono l'esercizio sugli abitanti.

La modalità **Lista della verifica** pesca solo dalle 51 voci presenti nella scheda inviata, comprese Inghilterra, Scozia, Galles e Irlanda del Nord. **Nuova sfida** ripete modalità, gruppo di paesi e numero di domande dell'ultima partita, anche dopo aver ricaricato la pagina; la home mostra queste opzioni sotto al pulsante. **Sfida classica** avvia invece il misto standard.

La modalità **Oggetti di scuola** usa le 80 parole della scheda sulla classe e sulla stanza (`js/school.js`): esce la parola italiana e si scrive quella inglese. Le parole usano lo stesso motore (XP, vite, suggerimento, ripasso, pronuncia) ma non entrano nel conteggio dei paesi padroneggiati; l'elenco delle voci possibili si apre dall'etichetta della modalità come per i paesi.

La modalità **Misto verifica** mette nella stessa lezione le 51 voci della lista della verifica e le 80 parole di scuola (131 voci, 10 domande): ogni domanda usa l'esercizio adatto alla voce, paese o parola che sia. È la modalità da usare quando la verifica copre entrambe le schede.

### Aggiungere un paese

Basta un oggetto in `js/data.js`:

```js
{
  id: "sanmarino", it: "San Marino", en: "San Marino",
  natIt: "sammarinese", natEn: "Sammarinese", peopleEn: "the Sammarinese",
  flag: "🇸🇲", continent: "Europa",
  tip: "San Marino → Sammarinese: -ese non cambia mai. Attento alla doppia M.",
}
```

Campi opzionali: `enAlt`, `natEnAlt`, `natItAlt`, `peopleEnAlt` (varianti accettate come risposta). Il test dei dati segnala subito campi mancanti, varianti duplicate o consigli troppo lunghi.

### Aggiungere un tipo di esercizio

Gli esercizi sono un registro in `js/engine.js`. Un nuovo tipo è un oggetto con `id`, `mode`, `minLevel`, `question`, `answerType`, `answerLanguage`, `promptLang`, `prompt(country)`, `sub(country)` e `answers(country)`; va aggiunto anche a `MODE_EXERCISES`. L'interfaccia evidenzia `answerType` e `answerLanguage`; `promptLang` (`it` o `en`) decide se mostrare il pulsante di pronuncia sul prompt.

### Come funziona il ripasso

Ogni risposta aggiorna una "scatola" da 0 a 5 e una data di scadenza (0, 1, 2, 4, 7, 15 giorni). La lezione pesca prima i paesi mai visti, poi quelli sbagliati, poi quelli scaduti; i paesi padroneggiati (scatola ≥ 4) restano per il ripasso leggero. "Riprova gli errori" ricrea una lezione solo sui paesi sbagliati.

## Dati e verifica

Le nazionalità inglesi sono state confrontate con la voce Wikipedia *List of adjectival and demonymic forms for countries and nations* e con Wiktionary (EN/IT); gli aggettivi italiani dubbi sono stati controllati su Treccani e Wikizionario (per esempio *srilankese*, *emiratino*, *botswano*, *ivoriano*). I consigli sono brevi (massimo 130 caratteri), in italiano semplice e senza termini tecnici come "invariabile". Casi particolari coperti dai test:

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
| Botswana | Botswanan / Batswana | aggettivo ≠ abitanti |
| Laos | Lao / the Lao | parola invariabile |
| Myanmar | Burmese | il nome del paese è cambiato, la nazionalità no |

Il controllo delle risposte ignora accenti, spazi doppi, apostrofi, trattini, punteggiatura e un eventuale "the" iniziale. Per gli esercizi con risposta inglese richiede anche le maiuscole corrette; quelle italiane restano senza distinzione di maiuscole. Le varianti davvero correnti (`Argentine`, `Nepalese`, `Burkinabe` senza accento…) sono accettate; i test rifiutano varianti duplicate o inutili.

## Pronuncia

Il pulsante 🔊 usa la **Web Speech API** del browser con una voce inglese installata nel sistema (`en-GB` preferita, poi `en-US`). Non ci sono file audio nel repository e non c'è un servizio di sintesi nostro: la qualità dipende dalle voci presenti sul dispositivo. Se il dispositivo non ha voci inglesi, il pulsante resta silenzioso; il resto del quiz funziona normalmente. Il pulsante compare sul prompt solo quando la parola mostrata è già in inglese, così non rivela la risposta.

## Privacy

Tutto è locale: nessuna richiesta di rete a parte il font opzionale di Google Fonts. I progressi e le ultime opzioni stanno in `localStorage` sotto la chiave `nazioni-quest:v4` e si cancellano da *I miei progressi → Azzera*. I dati v1, v2 e v3 vengono migrati senza perdere XP o padronanza. La pronuncia usa le voci del browser/sistema, non un servizio nostro.

## Per chi lavora al codice

Leggi [AGENTS.md](AGENTS.md): contiene obiettivo, target, scelte tecnologiche, mappa dei file, regole sui contenuti, schema dei dati, test e deploys. È il punto di partenza per un agente o uno sviluppatore che riprende il progetto.

## Licenza

MIT — vedi [LICENSE](LICENSE).
