# Nihongo Quest 🇯🇵

A Japanese trainer that lives in the same repo and the same Netlify site as
Nazioni Quest: **https://quixin.netlify.app/nihongo/**

Same constraints as the main app: static files, ES modules, no build, no server,
no account, progress in `localStorage`. Interface and glosses in English, because
the deck is the standard beginner-Japanese one (kana → everyday words → kanji in
context) and the target is surviving daily life in Japan.

## The course (what to learn, in what order)

The plan is frequency-first: the smallest set of items that unlocks real text,
ordered so nothing is learned before it can be used.

| Stage | Content | Size | Result |
| --- | --- | --- | --- |
| 0. Kana | 46 base hiragana + 25 voiced + 33 yōon, mirrored in katakana | **208 glyphs** | Read any kana word, including menus and shop signs |
| 1. Core words | N5 everyday vocabulary, grouped by situation | **~800** (807 shipped) | Order food, shop, ask directions, read signs |
| 2. Kanji | N5 kanji taught inside words, never as isolated shapes | **80** (566 already appear in words) | Recognise the kanji of words you already know |
| 3. Phrases | Survival sentence patterns, built chunk by chunk | **~120** (120 shipped) | Handle a shop, a restaurant, a station, a hotel |
| 3b. Verb forms | ます, て, た, ません, drilled per verb | **30 verbs** | Say what happened, ask someone to do something |
| 4. N4 | 300 kanji, ~1,500 words, basic grammar | | Simple articles, instructions, forms |
| 5. N3 | 650 kanji, ~3,700 words | | **Basic novels and manga with a dictionary** |

Two honest notes:

- **N3 is the threshold for "basic novels".** The full jōyō list is 2,136 kanji
  and is *not* required to read a light novel: roughly 650 kanji and 3,700 words
  cover the great majority of running text in that genre. Everything below N3 is
  survival and reading announcements, not literature.
- **This deck is month one, not fluency.** 208 kana + 807 words + 120 sentences +
  30 verbs + 8 passages is the first rung. The data file is built to grow to 800 words and 80 kanji without
  touching the engine.

### Order inside the course

1. **Hiragana first**, row by row (a/ka/sa/ta/na/ha/ma/ya/ra/wa), then dakuten,
   then yōon. Each row is learned as a block because the sounds are a grid.
2. **Katakana immediately after**, same order: it is the same sound system, and
   loanwords are the easiest first words on Japanese signage.
3. **Words before isolated kanji.** A kanji is taught as part of a word you can
   already say (水 in みず, 出口 in でぐち). Isolated kanji drills are the classic
   beginner trap: you can "know" a kanji and still not read a sentence.
4. **Recognition before production.** Reading (kana → sound) comes before typing
   (sound → kana) in the weights, and speaking/listening do not block progress.
5. **Situations, not alphabetical lists.** Shopping, restaurant, directions,
   travel, signs, help, daily life, numbers: the same nine contexts are used for
   lessons and for progress bars.

## Exercises

Chosen for retrieval practice on a phone, each with immediate correction:

| Exercise | Prompt | Answer |
| --- | --- | --- |
| Read the kana | kana (big) | romaji, typed |
| Type the kana | romaji | kana, typed (hiragana or katakana accepted) |
| Listen and pick | spoken kana | 4 kana options (only when the device has a Japanese voice) |
| What does it mean? | written word (kanji + kana) | 4 English glosses |
| Type the reading | kanji | kana, typed |
| Say it in Japanese | English | kana, typed |
| Build the sentence | English + scrambled chunks | tap the chunks in order |
| Conjugate | dictionary form | ます, ません, て or た form, typed |
| Writing pad | real stroke guides on canvas | trace with a finger, scored by coverage |

Answer rules:

- romaji accepts Hepburn and kunrei (`shi`/`si`, `chi`/`ti`, `tsu`/`tu`, `ji`/`zi`,
  `wo`/`o`), case-insensitive;
- kana answers accept either script (`すし` = `スシ`), spaces and punctuation are
  ignored;
- multiple-choice options always come from the same domain, so the wrong answers
  are plausible rather than absurd.

The writing pad draws **real stroke paths** from KanjiVG (all 208 kana and every
kanji in the deck, 526 glyphs, `data/kanji-strokes.json`). "Show order" replays
them one at a time; scoring is still shape coverage and precision on a 32×32
grid, so a wobbly hand passes and a wrong shape does not.

Typing does not need a Japanese keyboard:

- **romaji → kana**: whatever latin tail you type is converted live (`ka` → か,
  `kya` → きゃ, `kakkou` → かっこう, `konnichiha` → こんにちは). A trailing `n`
  becomes ん when you leave the field or check.
- **on-screen kana pad**: hiragana, dakuten and small kana, with backspace, for
  phones without an IME. Katakana answers accept hiragana input, so one pad is
  enough.

## Session and spacing

- 10 items per session, unique, 3 hearts, about 3 minutes.
- **Due for review**: when items reach their review date, the home screen offers a
  mixed session with only those (kana, words and sentences together).
- Item selection weight: never seen 6, answered wrong 4, due 2.5, mastered 1.
- Mastery boxes 0–5, intervals 0, 1, 2, 4, 7, 15 days. Correct +1 box, wrong −1
  and due immediately. Box ≥ 4 counts as mastered in the progress bars.
- XP: 10 per correct answer + up to 5 streak bonus, +20 perfect session, +10 for
  finishing. Levels every few hundred XP.

## Install and offline

The app is a PWA, and it is deliberately dependency-free:

- **Install**: open `https://quixin.netlify.app/nihongo/` on the phone. Android/Chrome shows “Install app” (or *⋮ → Add to Home screen*); iPhone/Safari uses *Share → Add to Home Screen*. It opens standalone, with the あ icon.
- **Offline**: `sw.js` precaches the shell, every JS module, the stylesheets, the icons and `data/kanji-strokes.json`, so lessons, kana, sentences, verbs, the word list and the writing pad work with no connection. Progress lives in `localStorage`, so it survives too.
- **Fonts**: the app tries Noto Sans JP from Google Fonts; offline it falls back to the system Japanese font. Nothing breaks.
- **Speech**: synthesis uses the phone's voices, so it keeps working offline as long as the language pack is installed.
- **Updates**: the service worker is cache-first for assets and network-first for navigation, with a `VERSION` constant in `sw.js`. Bump it whenever the precache list changes; old caches are deleted on activate.

## Screens

- **Home**: kana decks, the nine word domains with per-deck progress, writing pad,
  level ring, streak.
- **Session**: progress bar, hearts, instruction ("Read the kana"), big prompt,
  typed answer or four choices, one hint, then a feedback card with written form,
  reading, romaji, meaning, pronunciation button and a one-line note.
- **Result**: score, XP, level-up, missed items, retry-misses, next session.
- **Writing pad**: script switch, glyph navigation, guided canvas, clear/check.
- **Reading**: eight short passages, tap a line for the meaning, speaker button
  per line, and a per-passage "read" mark stored locally. Each passage shows how
  many of its words you have already mastered, and a filter hides passages you
  know less than 60% of.
- **Word list**: every word, searchable in English, romaji or kana, filterable by
  topic, with the mastery box and pronunciation. A dictionary for when a lesson
  leaves you with a question.
- **Lookup popovers**: tap any kana glyph, word or kanji (reader word chips,
  writing pad, glossary) to get its reading, romaji, meaning, a tip and audio.
  A kanji shows the deck words that contain it, so the reading is real usage.
- **Rōmaji on demand**: a toggle in the reader and in the sentence builder. It
  stays hidden by default so the kana does the work, and is there when a sentence
  is still too dense.
- **Trivia**: a short “did you know?” about writing and kana on the home screen.
- **Progress**: per-deck bars, badges, sound toggle, reset.

## Files

| File | Responsibility |
| --- | --- |
| `index.html` | Shell, fonts (Nunito + Noto Sans JP), screens |
| `css/nihongo.css` | Only what the shared `../css/styles.css` does not provide |
| `js/kana.js` | Kana source of truth: hiragana rows; katakana derived by `+0x60` |
| `js/vocab.js` | Word deck: `[domain, kana, romaji, English, kanji, tip]` |
| `js/phrases.js` | Sentence deck: chunks whose join is the sentence |
| `js/verbs.js` | Verb table: dictionary, ます, ません, て, た, group |
| `js/reader.js` | Graded passages with kana, romaji and English; kanji must exist in the word deck |
| `data/kanji-strokes.json` | KanjiVG stroke paths, licensed CC BY-SA 3.0 |
| `tools/build-kanji-strokes.mjs` | Rebuilds that JSON from KanjiVG |
| `js/engine.js` | Pure: normalisation, question generation, weighted selection, XP |
| `js/store.js` | `localStorage` `nihongo-quest:v1`, boxes, badges, streak |
| `js/app.js` | Screens, events, speech, canvas tracing |
| `tests/unit/nihongo.test.js` | Data and engine contract |
| `tests/e2e/nihongo.spec.js` | Full session, persistence, writing pad |

Run the same commands as the root project (`npm test`, `npm run test:e2e`), then
open `http://127.0.0.1:4173/nihongo/`.

## Adding content

1. **Words**: append a tuple to `RAW` in `js/vocab.js`; keep `kana` as the true
   reading and `kanji` optional. New ids are positional per domain, so append at
   the end of a domain. Glosses must be unique inside a domain (the unit test
   enforces it, they are the multiple-choice options).
2. **Kanji**: do not add a separate kanji list. Add the word that contains it, put
   the kanji in the `kanji` field and the reading in `kana`. `vocab_reading`
   exercises appear automatically.
3. **Kana**: only edit `HIRAGANA_ROWS`; katakana is generated. If a row is added,
   the counts in the test must be updated deliberately.
4. Sources: Wiktionary and Wikipedia *List of adjectival and demonymic forms* are
   not relevant here — use JMdict/Jisho for readings and meanings, and NHK or a
   beginner textbook word list for N5 ordering.

## Limits and next steps

- Deck is 807 words / 9 domains, 120 sentences, 30 verbs and 8 passages: stage 1
  and stage 3 content are complete.
- No grammar explanations beyond the one-line note; conjugation is drilled as
  forms, not taught as a system (no ない/た/conditional chain).
- Verbs outside the 30 in `js/verbs.js` are not drilled; adding one means adding
  its five forms to the table.
- Listening needs a Japanese system voice; there is a fallback (the exercise is
  not generated) but no recorded audio.
- Kanji are still taught through words: there is no kanji-only deck, no radicals
  and no reading-theory drill (on'yomi vs kun'yomi).
- Only Chromium is tested (desktop + Pixel 5 emulation), including an offline reload through the service worker.
- Offline install is covered on Chromium; iOS Safari installs fine but is not part of the automated suite.
- Next, in value order: more graded passages (the reader has 8); an N4 deck (300
  kanji, ~1,500 words) grown from the same data rules; listening exercises built
  on the sentence deck; kanji readings grouped by word family.

## Third-party data

Stroke paths: [KanjiVG](https://kanjivg.tagaini.net/) by Ulrich Apel, Creative
Commons Attribution-ShareAlike 3.0. Licence text in
`data/KanjiVG-COPYING.txt`. Regenerate with
`node nihongo/tools/build-kanji-strokes.mjs` (network needed at build time only).

## Data honesty

The kana table is complete and mechanical; the word list is a curated starter
set, not a corpus export. If a reading looks wrong, fix the data and add the case
to `tests/unit/nihongo.test.js` rather than patching the engine.
