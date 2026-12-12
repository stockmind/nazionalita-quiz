// Pure engine: kana text normalisation, question generation, weighted selection,
// XP. No DOM, so it can be unit-tested with node:test.
import { KANA, HIRAGANA, KATAKANA } from "./kana.js";
import { VOCAB } from "./vocab.js";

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

// ------------------------------------------------------------------ questions
const KANA_LABEL = { hiragana: "Hiragana", katakana: "Katakana" };

function kanaQuestions(item, { rng, withAudio }) {
  const kinds = ["kana_romaji", "kana_romaji", "romaji_kana"];
  if (withAudio) kinds.push("kana_listen");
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
      : vocabQuestions(item, { rng });
    questions.push(makeQuestion(item, exerciseId, { rng }));
  }
  return questions;
}

/** Deck by id: hiragana | katakana | kana | every vocab domain | vocab | all. */
export function deckItems(deck, vocab = VOCAB, kana = KANA) {
  if (deck === "hiragana") return kana.filter((k) => k.script === "hiragana");
  if (deck === "katakana") return kana.filter((k) => k.script === "katakana");
  if (deck === "kana") return kana;
  if (deck === "vocab") return vocab;
  if (deck === "all") return [...kana, ...vocab];
  return vocab.filter((v) => v.domain === deck);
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
