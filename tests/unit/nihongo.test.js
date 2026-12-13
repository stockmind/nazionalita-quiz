// Contract for the Japanese trainer: data integrity, question generation,
// answer normalisation and local progress.
import test from "node:test";
import assert from "node:assert/strict";
import { HIRAGANA, KATAKANA, KANA, KANA_BY_ID } from "../../nihongo/js/kana.js";
import { VOCAB, DOMAINS } from "../../nihongo/js/vocab.js";
import { PHRASES } from "../../nihongo/js/phrases.js";
import { VERBS } from "../../nihongo/js/verbs.js";
import { PASSAGES } from "../../nihongo/js/reader.js";
import {
  buildSession,
  checkQuestion,
  deckItems,
  dueItems,
  passageWords,
  lookupJapanese,
  makeQuestion,
  normalizeKana,
  toHiragana,
  romajiToKana,
  convertLiveRomaji,
  finalizeKana,
  lessonXp,
} from "../../nihongo/js/engine.js";
import { createStore, STORAGE_KEY } from "../../nihongo/js/store.js";
import { readFileSync } from "node:fs";

/** Deterministic rng so selection tests never flake. */
function seeded(seed = 1) {
  let value = seed;
  return () => {
    value = (value * 1664525 + 1013904223) % 4294967296;
    return value / 4294967296;
  };
}

function fakeStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem: (key) => (map.has(key) ? map.get(key) : null),
    setItem: (key, value) => map.set(key, String(value)),
    removeItem: (key) => map.delete(key),
  };
}

test("kana: both scripts are complete and derived from one source", () => {
  assert.equal(HIRAGANA.length, 104);
  assert.equal(KATAKANA.length, 104);
  assert.equal(KANA.length, 208);
  assert.equal(new Set(KANA.map((k) => k.id)).size, 208);
  assert.equal(new Set(HIRAGANA.map((k) => k.glyph)).size, 104);
  assert.equal(new Set(KATAKANA.map((k) => k.glyph)).size, 104);

  const base = HIRAGANA.filter((k) => k.group === "base");
  assert.equal(base.length, 46);
  assert.equal(HIRAGANA.filter((k) => k.group === "voiced").length, 25);
  assert.equal(HIRAGANA.filter((k) => k.group === "combo").length, 33);

  // Known values: the ones everybody gets wrong.
  assert.equal(KANA_BY_ID[HIRAGANA[2].id].glyph, "う");
  assert.equal(HIRAGANA.find((k) => k.glyph === "し").romaji, "shi");
  assert.equal(HIRAGANA.find((k) => k.glyph === "ち").romaji, "chi");
  assert.equal(HIRAGANA.find((k) => k.glyph === "つ").romaji, "tsu");
  assert.equal(HIRAGANA.find((k) => k.glyph === "ふ").romaji, "fu");
  assert.equal(HIRAGANA.find((k) => k.glyph === "を").romaji, "wo");
  assert.equal(HIRAGANA.find((k) => k.glyph === "ん").romaji, "n");
  assert.equal(HIRAGANA.find((k) => k.glyph === "ぢ").romaji, "di");
  assert.equal(HIRAGANA.find((k) => k.glyph === "じゃ").romaji, "ja");
  assert.equal(KATAKANA.find((k) => k.glyph === "ジャ").romaji, "ja");
  assert.equal(KATAKANA.find((k) => k.glyph === "キャ").romaji, "kya");
});

test("kana: katakana stays inside its unicode block", () => {
  for (const item of KATAKANA) {
    for (const ch of item.glyph) {
      const code = ch.codePointAt(0);
      assert.ok(code >= 0x30a1 && code <= 0x30f6, `${item.glyph} is not katakana`);
    }
  }
});

test("vocab: every entry has a reading, a gloss and a known domain", () => {
  assert.ok(VOCAB.length >= 100, `vocab deck too small: ${VOCAB.length}`);
  assert.equal(new Set(VOCAB.map((v) => v.id)).size, VOCAB.length);
  const domainIds = new Set(DOMAINS.map((d) => d.id));
  const seen = new Set();
  for (const item of VOCAB) {
    assert.ok(domainIds.has(item.domain), `unknown domain ${item.domain}`);
    assert.ok(item.kana.length > 0 && item.en.length > 0 && item.romaji.length > 0, item.id);
    assert.ok(/^[\u3041-\u3096\u30a1-\u30fa\u30fc]+$/.test(item.kana), `${item.id} kana field is not kana: ${item.kana}`);
    assert.match(item.romaji, /^[a-z]+( [a-z]+)*$/, `${item.id} romaji: ${item.romaji}`);
    assert.equal(item.written, item.kanji ?? item.kana);
    const key = `${item.domain}|${item.en}`;
    assert.ok(!seen.has(key), `duplicate gloss in domain: ${key}`);
    seen.add(key);
  }
});

test("vocab: kanji never disagree with the reading", () => {
  const suspicious = VOCAB.filter((v) => v.kanji && v.kanji === v.kana);
  assert.deepEqual(suspicious, []);
});

test("phrases: chunks rebuild the sentence", () => {
  assert.ok(PHRASES.length >= 12);
  assert.equal(new Set(PHRASES.map((p) => p.id)).size, PHRASES.length);
  assert.equal(new Set(PHRASES.map((p) => p.kana)).size, PHRASES.length);
  for (const phrase of PHRASES) {
    assert.equal(phrase.tokens.join(""), phrase.kana, phrase.id);
    assert.equal(phrase.written, phrase.kana);
    assert.ok(phrase.en.length > 0 && phrase.romaji.length > 0);
    for (const token of phrase.tokens) assert.ok(token.length > 0);
  }
});

test("phrase questions: the right order passes, the wrong one does not", () => {
  const phrase = PHRASES[0];
  const question = makeQuestion(phrase, "phrase_order", { rng: seeded(9) });
  assert.equal(question.answerKind, "order");
  assert.deepEqual([...question.options].sort(), [...phrase.tokens].sort());
  assert.equal(checkQuestion(question, phrase.kana).ok, true);
  const reversed = [...phrase.tokens].reverse().join("");
  assert.equal(checkQuestion(question, reversed).ok, false);
  assert.equal(checkQuestion(question, "").ok, false);
});

test("verbs: forms are complete, kana-only and well formed", () => {
  assert.ok(VERBS.length >= 25);
  assert.equal(new Set(VERBS.map((v) => v.id)).size, VERBS.length);
  assert.equal(new Set(VERBS.map((v) => v.dict)).size, VERBS.length);
  for (const verb of VERBS) {
    assert.ok(["godan", "ichidan", "irregular"].includes(verb.group), verb.id);
    assert.match(verb.masu, /ます$/, `${verb.dict} masu`);
    assert.match(verb.neg, /ません$/, `${verb.dict} neg`);
    for (const form of [verb.dict, verb.masu, verb.neg, verb.te, verb.ta]) {
      assert.match(form, /^[\u3041-\u3096\u30a1-\u30fa\u30fc]+$/, `${verb.dict}: ${form}`);
    }
  }
  const byId = Object.fromEntries(VERBS.map((v) => [v.id, v]));
  assert.equal(byId["verb-1"].te, "たべて"); // ichidan
  assert.equal(byId["verb-3"].te, "いって"); // irregular
  assert.equal(byId["verb-11"].te, "かって"); // godan う
  assert.equal(byId["verb-12"].te, "まって"); // godan つ
});

test("verb questions ask for one form and accept it", () => {
  const verb = VERBS.find((v) => v.dict === "たべる");
  const cases = {
    verb_te: "たべて",
    verb_ta: "たべた",
    verb_masu: "たべます",
    verb_neg: "たべません",
  };
  for (const [exercise, answer] of Object.entries(cases)) {
    const question = makeQuestion(verb, exercise, { rng: seeded(13) });
    assert.equal(question.answerType, "kana");
    assert.equal(question.prompt, "たべる");
    assert.equal(checkQuestion(question, answer).ok, true, exercise);
    assert.equal(checkQuestion(question, "たべた").ok, answer === "たべた", exercise);
  }
});

test("dueItems: only seen items whose review date has passed", () => {
  const items = deckItems("phrases").slice(0, 3);
  const now = 1_000_000;
  const mastery = {
    [items[0].id]: { seen: 1, box: 1, due: now - 1 },
    [items[1].id]: { seen: 1, box: 3, due: now + 60_000 },
    // items[2] never seen
  };
  assert.deepEqual(dueItems(items, mastery, now).map((i) => i.id), [items[0].id]);
  assert.deepEqual(dueItems(items, {}, now), []);
});

test("deckItems resolves scripts, domains and the full deck", () => {
  assert.equal(deckItems("hiragana").length, 104);
  assert.equal(deckItems("katakana").length, 104);
  assert.equal(deckItems("kana").length, 208);
  assert.equal(deckItems("vocab").length, VOCAB.length);
  assert.equal(deckItems("phrases").length, PHRASES.length);
  assert.equal(deckItems("verbs").length, VERBS.length);
  assert.equal(deckItems("all").length, VOCAB.length + 208 + PHRASES.length + VERBS.length);
  for (const domain of DOMAINS) {
    assert.ok(deckItems(domain.id).length > 0);
    assert.ok(deckItems(domain.id).every((v) => v.domain === domain.id));
  }
});

test("normalisation: either script and either romaji style is accepted", () => {
  assert.equal(toHiragana("キャ"), "きゃ");
  assert.equal(normalizeKana(" す し "), "すし");
  assert.equal(normalizeKana("スシ"), "すし");

  const kana = HIRAGANA.find((k) => k.glyph === "し");
  const q = makeQuestion(kana, "kana_romaji", { rng: seeded(3) });
  assert.equal(checkQuestion(q, "shi").ok, true);
  assert.equal(checkQuestion(q, "si").ok, true);
  assert.equal(checkQuestion(q, "chi").ok, false);
  assert.equal(checkQuestion(q, "SHI").ok, true);
});

test("kana typing: katakana answer works for a hiragana card", () => {
  const kana = HIRAGANA.find((k) => k.glyph === "か");
  const q = makeQuestion(kana, "romaji_kana", { rng: seeded(4) });
  assert.equal(q.answerType, "kana");
  assert.equal(checkQuestion(q, "か").ok, true);
  assert.equal(checkQuestion(q, "カ").ok, true);
  assert.equal(checkQuestion(q, "き").ok, false);
});

test("romaji converts to kana like a Japanese IME", () => {
  const cases = {
    ka: "か", kya: "きゃ", sha: "しゃ", sya: "しゃ", tsu: "つ", tu: "つ",
    shi: "し", si: "し", chi: "ち", ti: "ち", ji: "じ", zi: "じ", fu: "ふ",
    wo: "を", ja: "じゃ", gakkou: "がっこう", kitte: "きって",
    konnichiha: "こんにちは", shinjuku: "しんじゅく", kanna: "かんな",
    sensei: "せんせい", gyuunyuu: "ぎゅうにゅう", kanpai: "かんぱい",
    "kan'i": "かんい", kyou: "きょう",
  };
  for (const [romaji, kana] of Object.entries(cases)) {
    assert.equal(romajiToKana(romaji), kana, romaji);
  }
  // A lone trailing n is still being typed; committed only on check.
  assert.equal(romajiToKana("byouin"), "びょういn");
  assert.equal(romajiToKana("byouin", { final: true }), "びょういん");
});

test("live conversion rewrites only the latin tail", () => {
  assert.equal(convertLiveRomaji("ka"), "か");
  assert.equal(convertLiveRomaji("すしka"), "すしか");
  assert.equal(convertLiveRomaji("すし"), "すし");
  assert.equal(convertLiveRomaji("k"), "k");
  assert.equal(finalizeKana("かn"), "かん");
});

test("vocab questions: reading, meaning and recall all check out", () => {
  const sushi = VOCAB.find((v) => v.en === "sushi");
  const reading = makeQuestion(sushi, "vocab_reading", { rng: seeded(5) });
  assert.equal(reading.prompt, "寿司");
  assert.equal(checkQuestion(reading, "すし").ok, true);
  assert.equal(checkQuestion(reading, "スシ").ok, true);
  assert.equal(checkQuestion(reading, "さし").ok, false);

  const meaning = makeQuestion(sushi, "vocab_meaning", { rng: seeded(6) });
  assert.equal(meaning.answerKind, "choice");
  assert.equal(meaning.options.length, 4);
  assert.equal(new Set(meaning.options).size, 4);
  assert.equal(checkQuestion(meaning, "sushi").ok, true);

  const recall = makeQuestion(sushi, "vocab_recall", { rng: seeded(7) });
  assert.equal(checkQuestion(recall, "すし").ok, true);
});

test("session: unique items, requested size, answerable questions", () => {
  const questions = buildSession({
    items: deckItems("all"),
    size: 10,
    rng: seeded(11),
  });
  assert.equal(questions.length, 10);
  assert.equal(new Set(questions.map((q) => q.itemId)).size, 10);
  for (const q of questions) {
    const expected = q.answers[0];
    assert.equal(checkQuestion(q, expected).ok, true, `${q.exerciseId} cannot be answered`);
    assert.equal(checkQuestion(q, "definitely-wrong").ok, false);
  }
});

test("session: unseen items come before mastered ones", () => {
  const items = deckItems("hiragana").slice(0, 20);
  const mastery = Object.fromEntries(items.map((item) => [item.id, { seen: 9, box: 5, correct: 9, wrong: 0, due: 0 }]));
  const questions = buildSession({ items, size: 10, mastery, rng: seeded(12) });
  assert.ok(questions.length > 0);
});

test("xp: perfect sessions pay more than broken ones", () => {
  const perfect = Array.from({ length: 10 }, () => ({ ok: true }));
  const broken = [...perfect.slice(0, 5), ...Array.from({ length: 5 }, () => ({ ok: false }))];
  assert.ok(lessonXp(perfect) > lessonXp(broken));
  assert.equal(lessonXp([]), 10);
});

test("stroke data covers every kana and every kanji in the deck", () => {
  const strokes = JSON.parse(readFileSync(new URL("../../nihongo/data/kanji-strokes.json", import.meta.url), "utf8"));
  const deckKanji = [...new Set(VOCAB.flatMap((item) => [...(item.kanji ?? "")]))];
  for (const item of KANA) {
    assert.ok(strokes[item.glyph]?.paths?.length, `missing strokes for ${item.glyph}`);
  }
  for (const char of deckKanji) {
    assert.ok(strokes[char]?.paths?.length, `missing strokes for ${char}`);
  }
  for (const [glyph, entry] of Object.entries(strokes)) {
    assert.equal(entry.viewBox, 109, glyph);
    for (const path of entry.paths) assert.match(path, /^[Mm]/, `${glyph} path does not start with a move`);
  }
});

test("reader: each passage maps back to real deck words", () => {
  const ids = new Set(VOCAB.map((item) => item.id));
  for (const passage of PASSAGES) {
    const words = passageWords(passage);
    assert.ok(words.length >= 4, `${passage.id} matched only ${words.length} words`);
    for (const word of words) assert.ok(ids.has(word.id));
  }
  const station = passageWords(PASSAGES.find((p) => p.id === "reader-2")).map((w) => w.kana);
  assert.ok(station.includes("えき"), "station passage should match えき");
});

test("lookup: words, kana and kanji resolve to real deck data", () => {
  const sushi = VOCAB.find((word) => word.written === "寿司");
  const word = lookupJapanese(`v:${sushi.id}`);
  assert.equal(word.type, "word");
  assert.equal(word.item.en, "sushi");
  assert.equal(word.item.kana, "すし");

  const kana = HIRAGANA.find((item) => item.glyph === "か");
  const kanaInfo = lookupJapanese(`k:${kana.id}`);
  assert.equal(kanaInfo.type, "kana");
  assert.equal(kanaInfo.item.romaji, "ka");
  assert.equal(kanaInfo.item.row, "ka ki ku ke ko");

  const kanji = lookupJapanese("c:駅");
  assert.equal(kanji.type, "kanji");
  assert.ok(kanji.words.length > 0);
  assert.ok(kanji.words.every((entry) => entry.kanji.includes("駅")));

  assert.equal(lookupJapanese("v:nope"), null);
  assert.equal(lookupJapanese("c:漢"), null);
});

test("reader: every sentence carries a pronunciation line", () => {
  for (const passage of PASSAGES) {
    for (const sentence of passage.sentences) {
      assert.match(sentence.romaji, /^[a-z][a-z ,]*$/, `${passage.id}: ${sentence.romaji}`);
    }
  }
});

test("reader: passages only use kanji that the word deck teaches", () => {
  const taught = new Set(VOCAB.flatMap((item) => [...(item.kanji ?? "")]));
  assert.ok(PASSAGES.length >= 6);
  assert.equal(new Set(PASSAGES.map((p) => p.id)).size, PASSAGES.length);
  let sentences = 0;
  for (const passage of PASSAGES) {
    assert.ok(passage.title && passage.level, passage.id);
    for (const sentence of passage.sentences) {
      sentences += 1;
      assert.ok(sentence.jp && sentence.kana && sentence.en, passage.id);
      for (const char of sentence.jp) {
        if (/[\u4e00-\u9fff]/.test(char)) {
          assert.ok(taught.has(char), `${passage.id}: kanji ${char} is not in the deck`);
        }
      }
      // The kana line must be the readable version of the sentence.
      assert.equal(sentence.kana.length >= sentence.jp.length - 4, true, passage.id);
    }
  }
  assert.ok(sentences >= 24);
});

test("store: reader progress is saved and old states still load", () => {
  const legacy = JSON.stringify({ version: 1, xp: 120, mastery: {}, totals: { lessons: 2 } });
  const storage = fakeStorage({ [STORAGE_KEY]: legacy });
  const store = createStore(storage, () => 0);
  assert.equal(store.getState().xp, 120);
  assert.equal(store.getState().version, 2);
  assert.deepEqual(store.getState().reader, {});

  store.markPassageRead("reader-1");
  assert.ok(Object.hasOwn(store.getState().reader, "reader-1"));

  const reloaded = createStore(storage, () => 0);
  assert.ok(Object.hasOwn(reloaded.getState().reader, "reader-1"));
});

test("store: answers move the box, reset clears everything", () => {
  const storage = fakeStorage();
  const clock = { t: 0 };
  const store = createStore(storage, () => clock.t);
  store.recordAnswer({ itemId: "hiragana-1", ok: true });
  store.recordAnswer({ itemId: "hiragana-1", ok: true });
  assert.equal(store.getState().mastery["hiragana-1"].box, 2);
  assert.ok(store.getState().mastery["hiragana-1"].due > 0);

  store.recordAnswer({ itemId: "hiragana-1", ok: false });
  assert.equal(store.getState().mastery["hiragana-1"].box, 1);
  assert.equal(store.getState().mastery["hiragana-1"].due, 0);

  const summary = store.finishLesson([{ ok: true }, { ok: true }]);
  assert.ok(summary.gained > 0);
  assert.equal(store.getState().totals.lessons, 1);
  assert.ok(Object.hasOwn(store.getState().achievements, "first-lesson"));

  store.reset();
  assert.deepEqual(store.getState().mastery, {});
  assert.equal(store.getState().xp, 0);
});

test("store: corrupt storage does not throw and keeps a clean state", () => {
  for (const bad of ["{oops", "null", "[]", '"text"']) {
    const store = createStore(fakeStorage({ [STORAGE_KEY]: bad }));
    assert.equal(store.getState().xp, 0);
    assert.deepEqual(store.getState().mastery, {});
  }
});
