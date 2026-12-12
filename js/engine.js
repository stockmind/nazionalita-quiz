// Motore puro, senza DOM: normalizzazione risposte, esercizi, selezione e punteggi.
import { COUNTRIES } from "./data.js?v=1.2.0";

export const LEVELS = [
  { min: 0, title: "Curioso" },
  { min: 100, title: "Esploratore" },
  { min: 250, title: "Viaggiatore" },
  { min: 450, title: "Globetrotter" },
  { min: 700, title: "Poliglotta" },
  { min: 1000, title: "Ambasciatore" },
  { min: 1400, title: "Mago delle nazionalità" },
  { min: 1900, title: "Leggenda" },
  { min: 2500, title: "Campione del mondo" },
];

export const LESSON_SIZE = 10;
export const MAX_HEARTS = 3;
export const XP_CORRECT = 10;
export const XP_PERFECT = 20;
export const XP_COMPLETE = 10;

/** Normalizza grafie equivalenti; checkQuestion verifica a parte le maiuscole inglesi. */
export function normalizeAnswer(value) {
  return String(value ?? "")
    .normalize("NFKD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[’'`´]/g, " ")
    .replace(/&/g, " and ")
    .replace(/[-–—]/g, " ")
    .replace(/[.,!?;:"]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^the /, "");
}

export function isCorrect(answers, value) {
  const given = normalizeAnswer(value);
  if (!given) return false;
  return answers.some((answer) => normalizeAnswer(answer) === given);
}

/** "Inizia con G · 6 lettere" — un aiuto senza regalare la risposta. */
export function makeHint(answer) {
  const clean = String(answer).replace(/^the /i, "");
  const letters = clean.replace(/[^\p{L}]/gu, "");
  if (!letters) return "Riprova a scrivere la risposta.";
  const first = clean.trim()[0]?.toUpperCase() ?? "";
  return `Inizia con “${first}” · ${letters.length} lettere`;
}

// ------------------------------------------------------------------ esercizi
// Registro: aggiungere un tipo di esercizio = aggiungere un oggetto qui.
// Ogni esercizio espone prompt(), answers() e le sue regole di sblocco.
export const EXERCISES = [
  {
    id: "paese_it_en",
    mode: "paesi",
    kind: "country",
    minLevel: 1,
    label: "Paese: italiano → inglese",
    answerType: "Paese",
    answerLanguage: "inglese",
    question: "Traduci in inglese il nome del paese",
    prompt: (c) => c.it,
    promptLang: "it",
    sub: () => "Il paese",
    answers: (c) => [c.en, ...(c.enAlt ?? [])],
  },
  {
    id: "nazionalita_it_en",
    mode: "nazionalita",
    kind: "country",
    minLevel: 1,
    label: "Nazionalità: italiano → inglese",
    answerType: "Nazionalità",
    answerLanguage: "inglese",
    question: "Traduci in inglese la nazionalità",
    prompt: (c) => c.natIt,
    promptLang: "it",
    sub: () => "La nazionalità",
    answers: (c) => [c.natEn, ...(c.natEnAlt ?? [])],
  },
  {
    id: "paese_en_nazionalita",
    mode: "nazionalita",
    kind: "country",
    minLevel: 1,
    label: "Paese inglese → nazionalità",
    answerType: "Nazionalità",
    answerLanguage: "inglese",
    question: "Scrivi in inglese la nazionalità di chi vive qui",
    prompt: (c) => c.en,
    promptLang: "en",
    sub: () => "Il paese",
    answers: (c) => [c.natEn, ...(c.natEnAlt ?? [])],
  },
  {
    id: "nazionalita_en_it",
    mode: "nazionalita",
    kind: "country",
    minLevel: 2,
    label: "Nazionalità: inglese → italiano",
    answerType: "Nazionalità",
    answerLanguage: "italiano",
    question: "Traduci in italiano la nazionalità",
    prompt: (c) => c.natEn,
    promptLang: "en",
    sub: () => "La nazionalità",
    answers: (c) => [c.natIt, ...(c.natItAlt ?? [])],
  },
  {
    id: "oggetto_it_en",
    mode: "oggetti",
    kind: "word",
    minLevel: 1,
    label: "Parola: italiano → inglese",
    answerType: "Parola",
    answerLanguage: "inglese",
    question: "Scrivi in inglese questa parola",
    prompt: (w) => w.it,
    promptLang: "it",
    sub: () => "La parola italiana",
    answers: (w) => [w.en, ...(w.enAlt ?? [])],
  },
  {
    id: "abitanti_en",
    mode: "misto",
    kind: "country",
    minLevel: 3,
    label: "Gli abitanti in inglese",
    answerType: "Abitanti",
    answerLanguage: "inglese",
    question: "Scrivi in inglese come si chiamano gli abitanti",
    prompt: (c) => c.en,
    promptLang: "en",
    sub: () => "Gli abitanti",
    answers: (c) => [c.peopleEn, ...(c.peopleEnAlt ?? [])],
  },
];

export const EXERCISE_BY_ID = Object.fromEntries(EXERCISES.map((e) => [e.id, e]));

const MODE_EXERCISES = {
  misto: ["paese_it_en", "nazionalita_it_en", "paese_en_nazionalita", "nazionalita_en_it", "abitanti_en"],
  paesi: ["paese_it_en"],
  nazionalita: ["nazionalita_it_en", "paese_en_nazionalita", "nazionalita_en_it"],
  personalizzato: ["paese_it_en", "nazionalita_it_en", "paese_en_nazionalita", "nazionalita_en_it"],
  "lista-verifica": ["paese_it_en", "nazionalita_it_en", "paese_en_nazionalita", "nazionalita_en_it"],
  oggetti: ["oggetto_it_en"],
  "misto-verifica": ["paese_it_en", "nazionalita_it_en", "paese_en_nazionalita", "nazionalita_en_it", "oggetto_it_en"],
  ripasso: ["paese_it_en", "nazionalita_it_en", "paese_en_nazionalita", "nazionalita_en_it", "abitanti_en"],
};

export function exercisesFor(mode, level) {
  return (MODE_EXERCISES[mode] ?? MODE_EXERCISES.misto)
    .map((id) => EXERCISE_BY_ID[id])
    .filter((e) => level >= e.minLevel);
}

// ------------------------------------------------------------- livelli / XP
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

export function xpForAnswer(correctStreakBefore) {
  return XP_CORRECT + Math.min(correctStreakBefore, 5);
}

/** XP totale di una lezione conclusa (bonus perfezione incluso). */
export function lessonXp(results) {
  const correct = results.filter((r) => r.ok).length;
  const base = results.reduce((sum, r, i) => {
    if (!r.ok) return sum;
    const priorStreak = countPriorStreak(results, i);
    return sum + xpForAnswer(priorStreak);
  }, 0);
  const perfect = results.length > 0 && correct === results.length;
  return base + XP_COMPLETE + (perfect ? XP_PERFECT : 0);
}

function countPriorStreak(results, index) {
  let streak = 0;
  for (let i = index - 1; i >= 0 && results[i].ok; i -= 1) streak += 1;
  return streak;
}

// ---------------------------------------------------------------- selezione
function baseWeight(entry) {
  if (!entry || !entry.seen) return 6; // mai visti: massima priorità
  if (entry.box >= 4) return 1; // padroneggiati: solo ripasso leggero
  if (entry.wrong > 0) return 4; // sbagliati: tornano presto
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

function chooseExercise(mode, level, previousId, rng, item) {
  // Le parole di scuola e i paesi hanno esercizi diversi: vale il tipo della voce.
  const kind = item.natEn ? "country" : "word";
  const allowed = exercisesFor(mode, level).filter((exercise) => exercise.kind === kind);
  if (!allowed.length) return EXERCISES.find((exercise) => exercise.kind === kind) ?? EXERCISES[0];
  if (previousId && allowed.some((e) => e.id === previousId) && rng() < 0.4) {
    return allowed.find((e) => e.id === previousId);
  }
  // Gli "abitanti" sono un bonus: circa una domanda su sette, solo dal livello 3.
  const people = allowed.find((e) => e.id === "abitanti_en");
  if (people && rng() < 0.15) return people;
  const core = allowed.filter((e) => e.id !== "abitanti_en");
  const pickFrom = core.length ? core : allowed;
  return pickFrom[Math.floor(rng() * pickFrom.length)];
}

/**
 * Costruisce una lezione: countries unici, esercizio per paese, priorità
 * a chi non è mai stato visto o è stato sbagliato.
 */
export function buildSession({
  mode = "misto",
  level = 1,
  mastery = {},
  size = LESSON_SIZE,
  rng = Math.random,
  pool = COUNTRIES,
} = {}) {
  const candidates = [...pool];
  const weights = candidates.map((c) => baseWeight(mastery[c.id]));
  const questions = [];
  const used = new Set();

  const maxSize = Math.min(size, candidates.length);
  while (questions.length < maxSize) {
    let index = weightedPick(candidates, weights, rng);
    // Evita duplicati: cerca il prossimo candidato disponibile.
    let guard = 0;
    while (used.has(candidates[index].id) && guard < candidates.length) {
      index = (index + 1) % candidates.length;
      guard += 1;
    }
    const country = candidates[index];
    used.add(country.id);
    const exercise = chooseExercise(mode, level, mastery[country.id]?.lastExercise, rng, country);
    questions.push(makeQuestion(country, exercise));
    weights[index] = 0;
  }
  return questions;
}

export function makeQuestion(country, exercise) {
  const answers = exercise.answers(country);
  return {
    countryId: country.id,
    exerciseId: exercise.id,
    question: exercise.question,
    answerType: exercise.answerType,
    answerLanguage: exercise.answerLanguage,
    prompt: exercise.prompt(country),
    promptLang: exercise.promptLang,
    sub: exercise.sub(country),
    flag: country.flag ?? "",
    answers,
    hint: makeHint(answers[0]),
    tip: country.tip,
    countryIt: country.it,
    countryEn: country.en,
  };
}

export function checkQuestion(question, value) {
  const spellingOk = isCorrect(question.answers, value);
  const capitalizationOk = question.exerciseId === "nazionalita_en_it"
    || hasExpectedCapitalization(question.answers, value);
  return {
    ok: spellingOk && capitalizationOk,
    capitalizationError: spellingOk && !capitalizationOk,
    given: String(value ?? "").trim(),
    expected: question.answers[0],
  };
}

function hasExpectedCapitalization(answers, value) {
  const answer = answers.find((candidate) => normalizeAnswer(candidate) === normalizeAnswer(value));
  if (!answer) return false;
  const words = (text) => String(text)
    .normalize("NFKD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/^the\s+/i, "")
    .match(/\p{L}+/gu) ?? [];
  const expectedWords = words(answer);
  const givenWords = words(value);
  return expectedWords.length === givenWords.length
    && expectedWords.every((word, index) => word === givenWords[index]);
}

export function answerWithoutArticle(answer) {
  return String(answer).replace(/^the /i, "");
}
