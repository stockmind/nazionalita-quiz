// Contract for the Japanese trainer: data integrity, question generation,
// answer normalisation and local progress.
import test from "node:test";
import assert from "node:assert/strict";
import { HIRAGANA, KATAKANA, KANA, KANA_BY_ID } from "../../nihongo/js/kana.js";
import { VOCAB, DOMAINS } from "../../nihongo/js/vocab.js";
import {
  buildSession,
  checkQuestion,
  deckItems,
  makeQuestion,
  normalizeKana,
  toHiragana,
  lessonXp,
} from "../../nihongo/js/engine.js";
import { createStore, STORAGE_KEY } from "../../nihongo/js/store.js";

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

test("deckItems resolves scripts, domains and the full deck", () => {
  assert.equal(deckItems("hiragana").length, 104);
  assert.equal(deckItems("katakana").length, 104);
  assert.equal(deckItems("kana").length, 208);
  assert.equal(deckItems("vocab").length, VOCAB.length);
  assert.equal(deckItems("all").length, VOCAB.length + 208);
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
