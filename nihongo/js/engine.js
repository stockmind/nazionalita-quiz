// Pure engine: kana text normalisation, question generation, weighted selection,
// XP. No DOM, so it can be unit-tested with node:test.
import { KANA, HIRAGANA, KATAKANA } from "./kana.js";
import { VOCAB } from "./vocab.js";
import { PHRASES } from "./phrases.js";
import { VERBS } from "./verbs.js";

export const LESSON_SIZE = 10;
export const MAX_HEARTS = 3;
export const XP_CORRECT = 10;
export const XP_PERFECT = 20;
export const XP_COMPLETE = 10;

export const LEVELS = [
  { min: 0, title: "Newcomer" },
  { min: 150, title: "Kana starter" },
  { min: 400, title: "Kana reader" },
  { min: 800, title: "Word builder" },
  { min: 1400, title: "Sign reader" },
  { min: 2200, title: "Traveller" },
  { min: 3200, title: "Conversational" },
  { min: 4500, title: "Reader" },
  { min: 6000, title: "Fluency path" },
];

/** Katakana -> hiragana, so either script is accepted when typing a reading. */
export function toHiragana(text) {
  return [...String(text)].map((ch) => {
    const code = ch.codePointAt(0);
    return code >= 0x30a1 && code <= 0x30f6 ? String.fromCodePoint(code - 0x60) : ch;
  }).join("");
}

export function normalizeKana(value) {
  return toHiragana(String(value ?? "").normalize("NFKC"))
    .replace(/[\s・、。,.!?！？「」『』()（）]/g, "")
    .trim();
}

export function normalizeRomaji(value) {
  return String(value ?? "")
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[^a-z]/g, "");
}

// ----------------------------------------------------- romaji -> kana (IME-lite)
// Hepburn and kunrei spellings both type the same kana, so a learner without a
// Japanese keyboard never hits a dead key.
const SYLLABLES = {
  a: "あ", i: "い", u: "う", e: "え", o: "お",
  ka: "か", ki: "き", ku: "く", ke: "け", ko: "こ",
  ga: "が", gi: "ぎ", gu: "ぐ", ge: "げ", go: "ご",
  sa: "さ", si: "し", shi: "し", su: "す", se: "せ", so: "そ",
  za: "ざ", zi: "じ", ji: "じ", zu: "ず", ze: "ぜ", zo: "ぞ",
  ta: "た", ti: "ち", chi: "ち", tu: "つ", tsu: "つ", te: "て", to: "と",
  da: "だ", di: "ぢ", du: "づ", de: "で", do: "ど",
  na: "な", ni: "に", nu: "ぬ", ne: "ね", no: "の",
  ha: "は", hi: "ひ", hu: "ふ", fu: "ふ", he: "へ", ho: "ほ",
  ba: "ば", bi: "び", bu: "ぶ", be: "べ", bo: "ぼ",
  pa: "ぱ", pi: "ぴ", pu: "ぷ", pe: "ぺ", po: "ぽ",
  ma: "ま", mi: "み", mu: "む", me: "め", mo: "も",
  ya: "や", yu: "ゆ", yo: "よ",
  ra: "ら", ri: "り", ru: "る", re: "れ", ro: "ろ",
  wa: "わ", wo: "を", wi: "ゐ", we: "ゑ",
  kya: "きゃ", kyu: "きゅ", kyo: "きょ",
  gya: "ぎゃ", gyu: "ぎゅ", gyo: "ぎょ",
  sha: "しゃ", shu: "しゅ", sho: "しょ", sya: "しゃ", syu: "しゅ", syo: "しょ",
  ja: "じゃ", ju: "じゅ", jo: "じょ", jya: "じゃ", jyu: "じゅ", jyo: "じょ",
  zya: "じゃ", zyu: "じゅ", zyo: "じょ",
  cha: "ちゃ", chu: "ちゅ", cho: "ちょ", tya: "ちゃ", tyu: "ちゅ", tyo: "ちょ",
  nya: "にゃ", nyu: "にゅ", nyo: "にょ",
  hya: "ひゃ", hyu: "ひゅ", hyo: "ひょ",
  bya: "びゃ", byu: "びゅ", byo: "びょ",
  pya: "ぴゃ", pyu: "ぴゅ", pyo: "ぴょ",
  mya: "みゃ", myu: "みゅ", myo: "みょ",
  rya: "りゃ", ryu: "りゅ", ryo: "りょ",
};

/**
 * Converts romaji to hiragana. A trailing incomplete syllable stays as typed
 * while the learner is still typing; pass `final` to commit a lone "n" as ん.
 */
export function romajiToKana(value, { final = false } = {}) {
  const text = String(value ?? "").toLowerCase();
  let out = "";
  let i = 0;
  while (i < text.length) {
    const ch = text[i];
    const next = text[i + 1];
    if (ch === "n") {
      if (next === undefined) { out += final ? "ん" : "n"; i += 1; continue; }
      if (next === "n") {
        // "nna" is んな, not んあ; "nn" elsewhere is ん.
        const third = text[i + 2];
        if (third && "aiueoy".includes(third)) { out += "ん"; i += 1; continue; }
        out += "ん"; i += 2; continue;
      }
      if (next === "'") { out += "ん"; i += 2; continue; }
      if (!"aiueoy".includes(next)) { out += "ん"; i += 1; continue; }
    }
    if (ch === next && !"aiueon".includes(ch)) {
      out += "っ"; i += 1; continue;
    }
    const three = text.slice(i, i + 3);
    if (SYLLABLES[three]) { out += SYLLABLES[three]; i += 3; continue; }
    const two = text.slice(i, i + 2);
    if (SYLLABLES[two]) { out += SYLLABLES[two]; i += 2; continue; }
    if (SYLLABLES[ch]) { out += SYLLABLES[ch]; i += 1; continue; }
    out += ch; i += 1;
  }
  return out;
}

/** Same as convertLiveRomaji, but commits a trailing "n" as ん before checking. */
export function finalizeKana(value) {
  const text = String(value ?? "");
  const match = /[A-Za-z]+$/.exec(text);
  if (!match) return text;
  return text.slice(0, match.index) + romajiToKana(match[0], { final: true });
}

/** Converts only the latin run at the end, so committed kana is never rewritten. */
export function convertLiveRomaji(value) {
  const text = String(value ?? "");
  const match = /[A-Za-z]+$/.exec(text);
  if (!match) return text;
  const kana = romajiToKana(match[0]);
  return text.slice(0, match.index) + kana;
}

// ------------------------------------------------------------------ questions
const KANA_LABEL = { hiragana: "Hiragana", katakana: "Katakana" };

function kanaQuestions(item, { rng, withAudio }) {
  const kinds = ["kana_romaji", "kana_romaji", "romaji_kana"];
  if (withAudio) kinds.push("kana_listen");
  return kinds[Math.floor(rng() * kinds.length)];
}

function verbQuestions({ rng }) {
  const kinds = ["verb_te", "verb_te", "verb_ta", "verb_masu", "verb_neg"];
  return kinds[Math.floor(rng() * kinds.length)];
}

function vocabQuestions(item, { rng }) {
  const kinds = ["vocab_meaning", "vocab_meaning", "vocab_recall"];
  if (item.kanji) kinds.push("vocab_reading", "vocab_reading");
  return kinds[Math.floor(rng() * kinds.length)];
}

function shuffle(list, rng) {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function pickDistractors(pool, item, count, rng) {
  const candidates = pool.filter((candidate) => candidate.id !== item.id);
  return shuffle(candidates, rng).slice(0, count);
}

function makeOptions(correct, wrong, rng) {
  return shuffle([correct, ...wrong.map((w) => w.label)], rng);
}

export function makeQuestion(item, exerciseId, { rng = Math.random } = {}) {
  if (item.kind === "kana") {
    const scriptPool = item.script === "katakana" ? KATAKANA : HIRAGANA;
    const siblings = scriptPool.filter((k) => k.group === item.group);
    const base = {
      itemId: item.id,
      itemKind: "kana",
      exerciseId,
      item,
      answerKind: "text",
      answers: [item.romaji],
      hint: "",
    };
    if (exerciseId === "kana_listen") {
      const wrong = pickDistractors(siblings.length > 4 ? siblings : scriptPool, item, 3, rng);
      return {
        ...base,
        instruction: `Listen and pick the ${item.script}`,
        prompt: "🔊",
        promptLabel: KANA_LABEL[item.script],
        sub: "Tap to listen",
        answerKind: "choice",
        answers: [item.glyph],
        options: makeOptions(item.glyph, wrong.map((w) => ({ label: w.glyph })), rng),
        hint: `It is in the “${item.row}” row.`,
        speak: item.glyph,
      };
    }
    if (exerciseId === "romaji_kana") {
      return {
        ...base,
        instruction: `Type the ${item.script}`,
        prompt: item.romaji,
        promptLabel: "Romaji",
        sub: `${KANA_LABEL[item.script]} · row ${item.row}`,
        answerType: "kana",
        answers: [item.glyph],
        hint: `Row: ${item.row}`,
        speak: item.glyph,
      };
    }
    const letters = item.romaji.replace(/[^a-z]/g, "");
    return {
      ...base,
      instruction: "Read the kana: type romaji",
      prompt: item.glyph,
      promptLabel: KANA_LABEL[item.script],
      sub: `Row ${item.row}`,
      answerType: "romaji",
      answers: item.accepted,
      hint: `Starts with “${letters[0]}” · ${letters.length} letters`,
      speak: item.glyph,
    };
  }

  if (item.kind === "verb") {
    const forms = {
      verb_masu: { label: "Type the polite form (ます)", answer: item.masu },
      verb_neg: { label: "Type the polite negative (ません)", answer: item.neg },
      verb_te: { label: "Type the て-form", answer: item.te },
      verb_ta: { label: "Type the た-form (past)", answer: item.ta },
    };
    const form = forms[exerciseId] ?? forms.verb_te;
    return {
      itemId: item.id,
      itemKind: "verb",
      exerciseId: Object.keys(forms).find((key) => forms[key] === form),
      item,
      instruction: form.label,
      prompt: item.dict,
      promptLabel: "Dictionary form",
      sub: item.en,
      answerType: "kana",
      answerKind: "text",
      answers: [form.answer],
      hint: item.group === "ichidan"
        ? "Ichidan: drop る, then add the ending."
        : item.group === "irregular" ? "Irregular verb: the て/た forms are special." : "Godan: the ending changes with the sound.",
      speak: form.answer,
    };
  }

  if (item.kind === "phrase") {
    return {
      itemId: item.id,
      itemKind: "phrase",
      exerciseId: "phrase_order",
      item,
      instruction: "Build the sentence",
      prompt: item.en,
      promptLabel: "English",
      sub: "Tap the chunks in order",
      answerKind: "order",
      options: shuffle([...item.tokens], rng),
      answers: [item.kana],
      hint: `It starts with “${item.tokens[0]}”.`,
      speak: item.kana,
    };
  }

  const domainPool = VOCAB.filter((v) => v.domain === item.domain);
  const written = item.written;
  const kanaAnswers = [item.kana, ...item.kanaAlt];
  const base = {
    itemId: item.id,
    itemKind: "vocab",
    exerciseId,
    item,
    answerKind: "text",
    answers: kanaAnswers,
    hint: "",
    speak: item.kana,
  };

  if (exerciseId === "vocab_meaning") {
    const wrong = pickDistractors(domainPool.length > 3 ? domainPool : VOCAB, item, 3, rng);
    return {
      ...base,
      instruction: "What does it mean?",
      prompt: written,
      promptLabel: item.kanji ? "Kanji" : "Kana",
      sub: item.kana,
      answerKind: "choice",
      answers: [item.en],
      options: makeOptions(item.en, wrong.map((w) => ({ label: w.en })), rng),
      hint: `It is a ${item.domain} word.`,
    };
  }
  if (exerciseId === "vocab_reading") {
    return {
      ...base,
      instruction: "Type the reading in kana",
      prompt: item.kanji,
      promptLabel: "Kanji",
      sub: `${item.en}`,
      answerType: "kana",
      answers: kanaAnswers,
      hint: `Starts with “${[...item.kana][0]}” · ${[...item.kana].length} kana`,
    };
  }
  return {
    ...base,
    instruction: "Say it in Japanese: type the kana",
    prompt: item.en,
    promptLabel: "English",
    sub: `${item.domain}`,
    answerType: "kana",
    answers: kanaAnswers,
    hint: `Starts with “${[...item.kana][0]}” · ${[...item.kana].length} kana`,
  };
}

export function checkQuestion(question, value) {
  const given = String(value ?? "").trim();
  if (!given) return { ok: false, given, expected: question.answers[0] };
  if (question.answerKind === "choice") {
    return { ok: question.answers.includes(given), given, expected: question.answers[0] };
  }
  if (question.answerKind === "order") {
    return { ok: normalizeKana(given) === normalizeKana(question.answers[0]), given, expected: question.answers[0] };
  }
  const normalized = question.answerType === "kana" ? normalizeKana(given) : normalizeRomaji(given);
  const ok = question.answers.some((answer) => (
    question.answerType === "kana" ? normalizeKana(answer) === normalized : normalizeRomaji(answer) === normalized
  ));
  return { ok, given, expected: question.answers[0] };
}

// ------------------------------------------------------------------- session
function baseWeight(entry) {
  if (!entry || !entry.seen) return 6;
  if (entry.box >= 4) return 1;
  if (entry.wrong > 0) return 4;
  return 2.5;
}

function weightedPick(pool, weights, rng) {
  const total = weights.reduce((a, b) => a + b, 0);
  let roll = rng() * total;
  for (let i = 0; i < pool.length; i += 1) {
    roll -= weights[i];
    if (roll <= 0) return i;
  }
  return pool.length - 1;
}

/** Unique items, hardest/least seen first, one generated question each. */
export function buildSession({
  items,
  mastery = {},
  size = LESSON_SIZE,
  rng = Math.random,
  withAudio = false,
} = {}) {
  if (!items?.length) return [];
  const candidates = [...items];
  const weights = candidates.map((item) => baseWeight(mastery[item.id]));
  const questions = [];
  const used = new Set();
  const maxSize = Math.min(size, candidates.length);

  while (questions.length < maxSize) {
    let index = weightedPick(candidates, weights, rng);
    let guard = 0;
    while (used.has(candidates[index].id) && guard < candidates.length) {
      index = (index + 1) % candidates.length;
      guard += 1;
    }
    const item = candidates[index];
    used.add(item.id);
    weights[index] = 0;
    const exerciseId = item.kind === "kana"
      ? kanaQuestions(item, { rng, withAudio })
      : item.kind === "phrase"
        ? "phrase_order"
        : item.kind === "verb"
          ? verbQuestions({ rng })
          : vocabQuestions(item, { rng });
    questions.push(makeQuestion(item, exerciseId, { rng }));
  }
  return questions;
}

/** Deck by id: hiragana | katakana | kana | a vocab domain | vocab | phrases | all. */
export function deckItems(deck, vocab = VOCAB, kana = KANA, phrases = PHRASES, verbs = VERBS) {
  if (deck === "hiragana") return kana.filter((k) => k.script === "hiragana");
  if (deck === "katakana") return kana.filter((k) => k.script === "katakana");
  if (deck === "kana") return kana;
  if (deck === "vocab") return vocab;
  if (deck === "phrases") return phrases;
  if (deck === "verbs") return verbs;
  if (deck === "all") return [...kana, ...vocab, ...phrases, ...verbs];
  return vocab.filter((v) => v.domain === deck);
}

// ---------------------------------------------------------------- lookup
const KANA_BY_ID = Object.fromEntries(KANA.map((item) => [item.id, item]));
const VOCAB_BY_ID = Object.fromEntries(VOCAB.map((item) => [item.id, item]));

/**
 * Resolves a popover key: "v:<vocab id>", "k:<kana id>" or "c:<kanji>".
 * A kanji lists the deck words that contain it, so the reading is always real
 * usage rather than a dictionary reading pulled out of context.
 */
export function lookupJapanese(key, vocab = VOCAB, kana = KANA) {
  const [kind, id] = [String(key).slice(0, 1), String(key).slice(2)];
  if (kind === "v") {
    const item = vocab === VOCAB ? VOCAB_BY_ID[id] : vocab.find((entry) => entry.id === id);
    return item ? { type: "word", item, words: [] } : null;
  }
  if (kind === "k") {
    const item = kana === KANA ? KANA_BY_ID[id] : kana.find((entry) => entry.id === id);
    return item ? { type: "kana", item, words: [] } : null;
  }
  if (kind === "c") {
    const char = String(key).slice(2);
    const words = vocab.filter((entry) => entry.kanji?.includes(char)).slice(0, 6);
    return words.length ? { type: "kanji", char, words } : null;
  }
  return null;
}

/** Deck words that appear in a passage, matched on the kana text. */
export function passageWords(passage, vocab = VOCAB) {
  const text = normalizeKana(passage.sentences.map((sentence) => sentence.kana).join(""));
  return vocab.filter((item) => {
    const kana = normalizeKana(item.kana);
    return kana.length >= 2 && text.includes(kana);
  });
}

/** Items seen before whose review date has passed. */
export function dueItems(items, mastery = {}, now = Date.now()) {
  return items.filter((item) => {
    const entry = mastery[item.id];
    return Boolean(entry?.seen) && (entry.due ?? 0) <= now;
  });
}

// --------------------------------------------------------------- level / XP
export function levelInfo(xp) {
  let index = 0;
  while (index + 1 < LEVELS.length && xp >= LEVELS[index + 1].min) index += 1;
  const current = LEVELS[index];
  const next = LEVELS[index + 1] ?? null;
  return {
    level: index + 1,
    title: current.title,
    min: current.min,
    next: next?.min ?? null,
    toNext: next ? next.min - xp : 0,
    progress: next ? Math.min(1, Math.max(0, (xp - current.min) / (next.min - current.min))) : 1,
  };
}

export function lessonXp(results) {
  let base = 0;
  results.forEach((result, index) => {
    if (!result.ok) return;
    let streak = 0;
    for (let i = index - 1; i >= 0 && results[i].ok; i -= 1) streak += 1;
    base += XP_CORRECT + Math.min(streak, 5);
  });
  const perfect = results.length > 0 && results.every((r) => r.ok);
  return base + XP_COMPLETE + (perfect ? XP_PERFECT : 0);
}
