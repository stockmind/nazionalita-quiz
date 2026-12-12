# Nazioni Quest — contesto per chi riprende il progetto

App statica per allenare **paesi e nazionalità in inglese**. Pubblico: un ragazzino italiano di ~11 anni che deve preparare una verifica, e i suoi amici. Lingua dell'interfaccia: italiano. Lingua degli esercizi: inglese.

- Live: https://quixin.netlify.app
- Repo: https://github.com/stockmind/nazionalita-quiz
- Produzione: branch `main`, deploy automatico Netlify.

## Goal, target, argomento

**Goal.** Far memorizzare la coppia paese/nazionalità con esercizi brevi, correzione immediata e spiegazioni comprensibili. Deve funzionare da solo, senza account né server, anche su un telefono modesto. Il bambino deve poter dire "Italy è il paese, Italian è chi viene dall'Italia" senza confondere i due nomi.

**Target.** 10-12 anni, italiano madrelingua, scuola media. Sa usare il telefono, non è un utente tecnico. Una lezione dura 3 minuti, 10 domande, 3 vite. Frequenza: pochi minuti al giorno, soprattutto prima di una verifica. Deve reggere l'uso da parte di più amici sullo stesso dispositivo senza conflitti (progressi separati per browser/profilo).

**Argomento.** Nomi inglesi di paesi, nazionalità (aggettivo/singolare) e abitanti (plurale/collettivo), con traduzione italiana. Non è un corso di geografia: niente capitali, bandiere da riconoscere o nozioni enciclopediche. La bandiera è solo un aiuto visivo.

**Non-goal.** Backend, login, classifica online, social, PWA offline, audio preregistrato. Non aggiungere queste cose senza una richiesta esplicita.

## Scelte tecnologiche (e perché)

| Scelta | Motivo |
| --- | --- |
| HTML + CSS + **ES modules vanilla** | Zero build, zero runtime dependency. Netlify pubblica la cartella così com'è; il progetto resta leggibile e longevo. |
| Nessun framework | L'app è un piccolo state machine; React/Vue aggiungerebbero build e churn senza benefici. |
| CSS custom, mobile-first | Controllo totale dello stile Duolingo-like; nessun Tailwind/CDN. |
| `node:test` | Test unitari senza dipendenze. |
| Playwright | E2E in Chromium reale, desktop + Pixel 5 emulato. Unica devDependency pesante. |
| `localStorage` | Progressi solo sul dispositivo, nessun dato personale, nessun server. |
| Web Speech API | Pronuncia senza file audio né servizi esterni; voce inglese di sistema. |
| Netlify | Hosting statico gratuito, deploy da Git, `publish = "."`. |
| Google Fonts (Nunito) | Unica richiesta esterna; c'è il fallback `system-ui`. |

Regola: **niente nuove dipendenze runtime**. Se una proposta ne richiede una, spiega perché il problema non si risolve con piattaforma/stdlib e mantieni il deploy senza build.

## Avvio, test, deploy

```bash
npm install            # solo devDependencies (Playwright)
npm run serve          # http://127.0.0.1:4173
npm test               # unit: 33 test
npm run test:e2e       # e2e: 18 test (9 scenari × desktop/mobile)
npm run test:all
```

Criterio di completamento: `npm test` e `npm run test:e2e` entrambi verdi. Non dichiarare "fatto" senza averli eseguiti.

Deploy: commit su `main` + `git push`. Netlify ha build command vuoto e publish directory `.`; ogni push ricostruisce. **Non usare la Netlify CLI di questo ambiente**: è autenticata a un account diverso da quello del sito. Il deploy passa solo da GitHub.

La versione visibile nel footer corrisponde a `package.json`. A ogni rilascio, incrementa quella versione e aggiorna lo stesso `?v=` su CSS e su tutti gli URL degli ES modules in `index.html` e negli import JS. `Cache-Control: no-cache, must-revalidate` in `netlify.toml` fa rivalidare le risorse; i nuovi URL evitano di riusare i file della versione precedente.

Verifica post-deploy: apri https://quixin.netlify.app, controlla che il titolo sia "Nazioni Quest", avvia una lezione, rispondi e ricarica per vedere i progressi. Se serve, confronta il commit con `git log -1`.

## Mappa dei file

| File | Responsabilità |
| --- | --- |
| `index.html` | Guscio, meta tag, font, screen containers. |
| `css/styles.css` | Tutto lo stile: palette, card, bottoni 3D, responsive, animazioni, reduced-motion. |
| `js/data.js` | Dataset: 140 voci paese/area, lista verifica, `CONTINENTS` e `COUNTRY_BY_ID`. |
| `js/school.js` | 80 parole di scuola/casa italiano → inglese (`SCHOOL_WORDS`, `SCHOOL_BY_ID`). |
| `js/engine.js` | Puro, senza DOM: normalizzazione risposte, registro esercizi, selezione lezione, XP/livelli, hint. |
| `js/store.js` | `localStorage`: XP, streak, padronanza, trofei, merge tollerante. |
| `js/app.js` | Schermate, eventi, rendering, feedback, pronuncia, preferenze. |
| `tests/unit/*.test.js` | Contratto su dati, motore, store. |
| `tests/e2e/app.spec.js` | Flussi reali in browser. |
| `netlify.toml` | Publish `.`, header di sicurezza, nessuna build. |

## Dati (`js/data.js`)

Campi obbligatori per ogni paese:

```js
{
  id: "italia",            // slug unico
  it: "Italia",            // nome del PAESE in italiano
  en: "Italy",             // nome del PAESE in inglese
  natIt: "italiano",       // NAZIONALITÀ in italiano, maschile singolare
  natEn: "Italian",        // NAZIONALITÀ in inglese (aggettivo/singolare)
  peopleEn: "Italians",    // ABITANTI in inglese (plurale o collettivo: "the French")
  flag: "🇮🇹",
  continent: "Europa",     // Europa | America | Asia | Africa | Oceania
  tip: "…",                 // consiglio breve, in italiano
}
```

Campi opzionali: `enAlt`, `natEnAlt`, `natItAlt`, `peopleEnAlt` = varianti accettate come risposta.

Regole:

- **Paese ≠ nazionalità ≠ abitanti.** `natEn` è la parola per una persona / l'aggettivo (`Italian`, `French`, `Swiss`). `peopleEn` è il plurale o il collettivo (`Italians`, `the French`, `the Swiss`, `Batswana`). Non scambiarli.
- `natIt` è il maschile singolare (`tedesco`, non `tedeschi`). Se l'italiano corrente usa una locuzione, va in `natItAlt` (`di Capo Verde`).
- **Consigli**: massimo 130 caratteri, italiano semplice, nessun termine tecnico (`invariabile` è bandito: scrivi "non cambia mai"). Parti dalla parola inglese, spiega la trasformazione in una frase e aggiungi un solo aggancio memoria. Niente aneddoti inventati.
- **Varianti**: solo forme reali e correnti. La normalizzazione ignora accenti, apostrofi, trattini e un `the` iniziale; la verifica degli esercizi inglesi richiede le maiuscole corrette. Non aggiungere alias che collassano sulla stessa forma normalizzata (il test li rifiuta).
- **Fonti**: per ogni nuova nazionalità inglese controlla la lista Wikipedia *List of adjectival and demonymic forms for countries and nations* e Wiktionary; per l'italiano Treccani e Wikizionario. Se l'aggettivo italiano è dubbio o raro, non inventarlo: usa una locuzione accettata o non aggiungere il paese.
- **Copertura**: 140 voci in tutti i continenti: i 135 paesi iniziali più Gran Bretagna e le quattro parti del Regno Unito per la lista della verifica. Sono esclusi microstati con demonimi rari o contestati.
- I casi insidiosi sono bloccati in `tests/unit/data.test.js` (Dutch, Swiss, Filipino, Ivorian, Malagasy, Cypriot, Thai, Batswana…). Quella tabella è il contratto: se un dato legittimo la fa fallire, correggi il test solo dopo aver verificato la forma.

### Aggiungere un paese

1. Aggiungi l'oggetto con tutti i campi, tip incluso.
2. Verifica le fonti (sopra).
3. `npm test`: devono passare anche unicità, lunghezza tip, varianti, minuscole italiane.
4. Aggiorna il conteggio nel README se cambia.
5. Commit separato, messaggio Conventional Commits.

## Dati (`js/school.js`)

Le parole della scheda "oggetti di scuola" stanno in un file separato: `{ id, it, en }` più `enAlt` opzionale. Regole:

- `it` è la parola scritta sulla scheda (`Cartellone`, `Cavi`, `Pennarello indelebile`); `en` è la traduzione della scheda, con la maiuscola iniziale (`Poster`, `Felt tip pen`, `Tipp ex`).
- L'inglese deve seguire la scheda anche quando l'uso corrente è diverso (`Squadra → Square`, `Cassa → Speaker`, `Tenda → Blind`): la verifica è su quello che il bambino ha sul foglio. Le varianti correnti vere vanno in `enAlt` (`Rubber`/`Eraser`, `Watercolor`/`Watercolour`).
- Niente campi `tip`, `flag` o `continent`: non sono paesi. `js/app.js` usa `ITEM_BY_ID` per unire i due dataset; gli id non devono collidere (test dedicato).
- La padronanza delle parole usa la stessa mappa `mastery` dello store, ma `masteredCount()` conta solo i paesi.
- Le parole non entrano nei quiz su misura né nelle modalità paesi/nazionalità: si allenano solo con la modalità `oggetti`.
- I casi insidiosi sono fissati in `tests/unit/school.test.js`.

## Esercizi e flusso

Registro `EXERCISES` in `js/engine.js`. Ogni esercizio ha `id`, `mode`, `minLevel`, `label`, `question`, `answerType`, `answerLanguage`, `promptLang` (`it`/`en`), `prompt(country)`, `sub(country)`, `answers(country)`. `answerType` e `answerLanguage` alimentano l'istruzione grande sopra la domanda, così il bambino vede se deve rispondere con paese/nazionalità/abitanti e in quale lingua. Le modalità sono `misto`, `paesi`, `nazionalita`, `oggetti`, `misto-verifica`, `personalizzato`, `ripasso`, `lista-verifica`; la mappa `MODE_EXERCISES` decide quali esercizi entrano. Ogni esercizio dichiara `kind` (`country` o `word`) e `chooseExercise` sceglie solo quelli adatti alla voce estratta: è così che `misto-verifica` (51 paesi della scheda + 80 oggetti) può contenere esercizi su paesi ed esercizi sulle parole. La modalità personalizzata mescola solo esercizi su paesi e nazionalità, senza abitanti.

- `paese_it_en`: prompt italiano, risposta = nome del paese inglese.
- `nazionalita_it_en`: prompt italiano, risposta = nazionalità inglese.
- `paese_en_nazionalita`: prompt inglese, risposta = nazionalità.
- `nazionalita_en_it`: prompt inglese, risposta = italiano.
- `oggetto_it_en`: prompt italiano (parola della scheda), risposta = parola inglese. Unico esercizio della modalità `oggetti`, usato anche in `misto-verifica` per le voci di `js/school.js`.
- `abitanti_en`: livello ≥ 3, prompt inglese, risposta = abitanti.

`promptLang` controlla anche il pulsante di pronuncia sul prompt: si mostra solo se la parola è già inglese, per non regalare la risposta.

Dopo ogni risposta `renderFeedback` mostra sempre:
1. esito e risposta corretta; un errore dovuto alle maiuscole inglesi va segnalato come risposta sbagliata e spiegato;
2. **coppia Paese/Nazionalità** con traduzione italiana (o Paese/Abitanti; per le parole di scuola la coppia Italiano/Inglese);
3. una nota di una riga che spiega la differenza;
4. il consiglio mnemonico (le parole di scuola non lo hanno: la loro nota è la frase "«Poster» è la parola inglese per «cartellone»");
5. i pulsanti 🔊 per ascoltare le parole inglesi.
Le risposte inglesi richiedono le maiuscole corrette; gli errori di maiuscola fanno perdere una vita e mostrano la spiegazione dedicata. Le risposte italiane restano senza distinzione di maiuscole.

Se cambi il feedback, mantieni la coppia e la nota: sono il requisito didattico principale.

## Pronuncia

`js/app.js` usa `speechSynthesis` + `SpeechSynthesisUtterance`:

- voce preferita: Google UK English, poi qualsiasi `en-GB`, poi Google US, poi `en-US`, poi qualsiasi `en`;
- `rate = 0.9`, `lang` inglese, `cancel()` prima di parlare;
- niente autoplay: parte solo al click sul pulsante;
- se il dispositivo non ha voci inglesi il pulsante può restare silenzioso; non aggiungere audio finto o servizi esterni;
- non pronunciare mai un prompt italiano con voce inglese.

## Nihongo Quest (`nihongo/`)

Seconda app statica nello stesso repo, servita su `/nihongo/` (stesso deploy Netlify, nessuna build). Interfaccia e glosse in inglese; pubblico: chi deve sopravvivere alla vita quotidiana in Giappone e leggere testi semplici.

- **Kana**: `js/kana.js` è la fonte unica (hiragana); il katakana si deriva con `+0x60`. 46 base + 25 dakuten/handakuten + 33 yōon per script = 208 glifi. Non aggiungere righe di katakana a mano.
- **Parole**: `js/vocab.js`, tuple `[domain, kana, romaji, English, kanji, tip]`. `kana` è sempre la lettura, `kanji` solo la forma scritta; le glosse devono essere uniche per dominio (sono le opzioni del quiz a scelta multipla). 9 domini: greetings, shopping, restaurant, directions, travel, signs, emergency, daily, numbers.
- **Kanji**: non esiste un elenco separato, si imparano dentro le parole (`vocab_reading` compare solo se `kanji` è presente). È una scelta didattica, non una scorciatoia da correggere.
- **Frasi**: `js/phrases.js`, i `tokens` devono ricomporre `kana`; l'esercizio `phrase_order` fa toccare i blocchi nell'ordine giusto. Le particelle sono token separati.
- **Verbi**: `js/verbs.js` è una tabella scritta a mano (dizionario, ます, ません, て, た, gruppo). L'esercizio chiede una forma sola; il feedback mostra tutte. Aggiungere un verbo = aggiungere le cinque forme, non generarle a runtime.
- **Lettura**: `js/reader.js`, otto brani brevi con `jp`, `kana` ed `en`. Il test verifica che ogni kanji del brano esista già nel deck delle parole: il lettore non può correre più del corso. L'avanzamento è in `state.reader` (stessa chiave, `version: 2`).
- **Elenco parole**: schermata glossario con ricerca live in inglese/romaji/kana e filtro per dominio; nessuna SRS, è una consultazione.
- **Parole note nei brani**: `passageWords()` in `engine.js` confronta il testo kana con le voci del deck; il lettore mostra "you know X of Y". Niente tokenizzatore: è un match per sottostringa, sufficiente perché i brani sono scritti con parole del deck.
- **Ingresso kana**: `romajiToKana`/`convertLiveRomaji`/`finalizeKana` in `engine.js` (Hepburn e kunrei, sokuon, ん pendente) più la tastiera a schermo. Non aggiungere una libreria IME.
- **Ripasso**: `dueItems(items, mastery, now)` alimenta la sessione "review" della home; scatole 0-5 con scadenze 0/1/2/4/7/15 giorni e chiave `localStorage` `nihongo-quest:v1` separata da quella dell'app principale.
- **Tratti**: `data/kanji-strokes.json` è generato da KanjiVG (CC BY-SA 3.0, `data/KanjiVG-COPYING.txt`) con `nihongo/tools/build-kanji-strokes.mjs`; copre 208 kana e tutti i kanji del deck. Il punteggio resta la copertura della forma, non la sequenza dei tratti.
- **Esercizi** (`js/engine.js`): kana→romaji, romaji→kana, ascolto→kana (solo con voce `ja`), significato (scelta multipla), kanji→lettura, inglese→kana, ordine dei blocchi (`phrase_order`), forme verbali (`verb_masu`, `verb_neg`, `verb_te`, `verb_ta`). Risposte romaji in Hepburn o kunrei; risposte kana in qualsiasi script.
- **Scrittura**: canvas con i path reali di KanjiVG, "Show order" anima i tratti, verifica per copertura/precisione su griglia 32×32. L'ordine viene mostrato, non imposto: il commento `ponytail:` in `app.js` segnala il limite.
- **Test**: `tests/unit/nihongo.test.js` (dati, normalizzazione, sessioni, verbi, lettura, store) e `tests/e2e/nihongo.spec.js` (sessione completa, persistenza, writing pad, frasi, verbi, lettore, glossario). `npm test` li esegue insieme agli altri.
- Piano del corso, numeri e prossimi passi: `nihongo/README.md`. Non gonfiare il deck con parole senza fonte (JMdict/Jisho, liste N5); meglio poche voci corrette.

## Logica di gioco

- **XP**: 10 per risposta corretta + bonus streak fino a +5; +20 se la lezione è perfetta; +10 a lezione conclusa. `lessonXp()` è la fonte di verità.
- **Livelli**: soglie in `LEVELS` (0, 100, 250, 450, 700, 1000, 1400, 1900, 2500). Titoli in italiano.
- **Vite**: 3 per lezione, non globali. A 0 la lezione si chiude e si può riprovare subito.
- **Streak**: giorni consecutivi in cui si conclude una lezione; si aggiorna in `finishLesson`.
- **Padronanza**: scatola 0-5; corretta +1, sbagliata -1; scadenze 0, 1, 2, 4, 7, 15 giorni; `box >= 4` = padroneggiato.
- **Selezione**: 10 paesi unici; peso 6 mai visti, 4 sbagliati, 2.5 scaduti, 1 padroneggiati. Esercizio scelto dal registro; "abitanti" è raro (15%) e solo dal livello 3.
- **Quiz su misura**: usa continenti scelti oppure la Lista della verifica; parte da 10 domande e permette di estendere la lezione fino a tutte le voci del set. Contenuti: paesi, nazionalità o entrambi. Salva set, continenti, numero e argomento in `settings.customQuiz`.
- **Lista della verifica**: 51 voci della scheda in `STUDY_LIST_COUNTRY_IDS`, partita standard da 10 domande su paesi e nazionalità.
- **Nuova sfida**: ripete modalità, gruppo di paesi e quantità dell'ultima partita, anche dopo reload; la home lo mostra esplicitamente e offre **Sfida classica** come alternativa.
- **Trofei**: definiti in `store.js` (`ACHIEVEMENTS`), sbloccati in `unlock()`.

## Storage

Chiave `nazioni-quest:v4` (migra automaticamente v1, v2 e v3 preservando progressi e XP):

```js
{
  version: 4,
  xp: 0,
  streak: { count: 0, lastDay: "YYYY-MM-DD" },
  totals: { answered, correct, lessons, perfectLessons },
  mastery: { [countryId]: { seen, box, correct, wrong, due, lastExercise } },
  achievements: { [id]: timestamp },
  settings: {
    sound: true,
    customQuiz: { source: "continenti", continents: ["Europa", "America", "Asia", "Africa", "Oceania"], size: 10, kind: "entrambi" },
    lastChallenge: { mode: "lista-verifica", poolIds: ["italia", "francia"], size: 10 }
  }
}
```

`createStore(storage, now)` permette test deterministici. `mergeState` tollera JSON corrotto e campi mancanti. Se cambi lo schema: bumpa `version` e aggiungi una migrazione; non azzerare mai XP o padronanza dell'utente in silenzio. Non usare `sessionStorage` per i progressi.

## UI e accessibilità

- Mobile-first; su desktop griglia a due colonne nella home, quiz centrato.
- Bottoni con bordo inferiore 3D; focus visibile; `prefers-reduced-motion` rispettato.
- Testi dinamici sempre con `escapeHtml` (le risposte digitate finiscono nel feedback).
- Il feedback ha `role="status"`; il focus va sul pulsante "Continua"; il main riceve il focus al cambio schermata.
- Contratti e2e: `data-testid` = `prompt-card`, `prompt`, `quiz-mode`, `quiz-pool-list`, `question-instruction`, `question-kind`, `question-language`, `answer`, `check`, `hint`, `feedback`, `feedback-answer`, `capitalization-tip`, `custom-start`, `explain`, `next`, `hearts`, `score`, `xp-gained`, `mistakes`. L'etichetta modalità apre la lista completa della pool. Non rinominarli senza aggiornare i test.
- Il prompt ha `data-country`, `data-exercise`, `data-prompt-lang`; gli e2e li usano per calcolare la risposta attesa dal dataset.

## Test

- Unit (`tests/unit`): integrità dati, normalizzazione grafie, maiuscole inglesi, lista della verifica, esercizi e sblocco, selezione pesata, XP/livelli, store, impostazioni custom, streak, trofei, localStorage corrotto, dati e casi insidiosi delle parole di scuola (`school.test.js`).
- E2E (`tests/e2e`): home, maiuscole obbligatorie, partita semplice con la lista della verifica e nuova sfida nella stessa modalità, pool visibile dal quiz, quiz su misura (continenti o lista della verifica, oltre 10 domande e scelte salvate), hint, 10/10 + persistenza al reload, modalità, modalità oggetti di scuola (parola italiana → inglese, maiuscole, pool completo), risposta vuota, pronuncia (speechSynthesis stubbata), reset, ripasso errori, overflow mobile.
- I test e2e girano contro `python3 -m http.server` avviato da Playwright; non serve un server già attivo.
- Aggiungi un test per ogni comportamento nuovo; per i dati, estendi la tabella dei casi insidiosi invece di testare solo la lunghezza.

## Limiti noti e prossimi passi

- Il ripasso degli errori sceglie la modalità in base agli errori: solo paesi → `ripasso`, solo parole → `oggetti`, mescolati → `misto-verifica`.

- 140 voci: i cinque termini relativi a Gran Bretagna/Regno Unito sono inclusi per la scheda scolastica; mancano ancora molti microstati e stati con demonimi discussi.
- La pronuncia dipende dalle voci del dispositivo; niente IPA, niente audio versionato.
- E2E solo Chromium; mobile emulato, non dispositivo fisico.
- Le bandiere emoji di Inghilterra, Scozia e Galles usano sequenze regionali che alcuni dispositivi possono mostrare come bandiera nera.
- Nessuna PWA/offline: il font è su Google Fonts (fallback di sistema) e il sito richiede rete al primo caricamento.
- Progressi solo `localStorage`: niente sync tra dispositivi, niente classifica.
- Il badge Netlify è del piano gratuito.

Possibili estensioni, in ordine di valore: completare i 195 paesi con fonti; aggiungere IPA alle parole; test WebKit/Firefox; PWA con cache; modalità "ripasso prima della verifica" con foglio riassuntivo; condivisione del punteggio.

## Convenzioni

- Commit Conventional Commits, una riga, in italiano o inglese coerente con la history (`feat:`, `fix:`, `docs:`, `test:`).
- Non committare `node_modules`, `test-results`, `playwright-report`, `.netlify`.
- Non inserire token, URL di account, IP o credenziali.
- Mantieni l'interfaccia in italiano e le parole target in inglese.
- Se cambi comportamento, aggiorna README e questo file nello stesso commit.
