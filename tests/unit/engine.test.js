import test from "node:test";
import assert from "node:assert/strict";
import { COUNTRIES, COUNTRY_BY_ID, STUDY_LIST_COUNTRIES } from "../../js/data.js";
import { SCHOOL_WORDS, SCHOOL_BY_ID } from "../../js/school.js";
import {
  normalizeAnswer,
  isCorrect,
  makeHint,
  exercisesFor,
  buildSession,
  makeQuestion,
  checkQuestion,
  levelInfo,
  lessonXp,
  xpForAnswer,
  EXERCISES,
  LEVELS,
} from "../../js/engine.js";

test("normalizza maiuscole, spazi, accenti e apostrofi", () => {
  assert.equal(normalizeAnswer("  GeRmAnY  "), "germany");
  assert.equal(normalizeAnswer("Perù"), "peru");
  assert.equal(normalizeAnswer("Costa d'Avorio"), "costa d avorio");
  assert.equal(normalizeAnswer("Costa d Avorio"), "costa d avorio");
  assert.equal(normalizeAnswer("Côte d’Ivoire"), "cote d ivoire");
  assert.equal(normalizeAnswer("the Netherlands"), "netherlands");
  assert.equal(normalizeAnswer("Bosnia & Herzegovina"), "bosnia and herzegovina");
  assert.equal(normalizeAnswer("Sri-Lanka"), "sri lanka");
  assert.equal(normalizeAnswer("  "), "");
  assert.equal(normalizeAnswer(null), "");
});

test("isCorrect accetta la risposta principale e le varianti", () => {
  assert.equal(isCorrect(["German"], "german"), true);
  assert.equal(isCorrect(["German"], "Germans"), false);
  assert.equal(isCorrect(["Nepali", "Nepalese"], "NEPALESE"), true);
  assert.equal(isCorrect(["Argentinian", "Argentine"], "argentine"), true);
  assert.equal(isCorrect(["Peru"], "Perù"), true);
  assert.equal(isCorrect(["the French"], "French"), true);
  assert.equal(isCorrect(["the French"], "the french"), true);
  assert.equal(isCorrect(["German"], ""), false);
});

test("il suggerimento rivela solo iniziale e lunghezza", () => {
  assert.equal(makeHint("German"), "Inizia con “G” · 6 lettere");
  assert.equal(makeHint("the French"), "Inizia con “F” · 6 lettere");
  assert.equal(makeHint("New Zealander"), "Inizia con “N” · 12 lettere");
});

test("gli esercizi si sbloccano con il livello", () => {
  const level1 = exercisesFor("misto", 1).map((e) => e.id);
  assert.ok(level1.includes("paese_it_en"));
  assert.ok(!level1.includes("nazionalita_en_it"));
  assert.ok(!level1.includes("abitanti_en"));

  const level2 = exercisesFor("misto", 2).map((e) => e.id);
  assert.ok(level2.includes("nazionalita_en_it"));
  assert.ok(!level2.includes("abitanti_en"));

  const level3 = exercisesFor("misto", 3).map((e) => e.id);
  assert.ok(level3.includes("abitanti_en"));

  const paesi = exercisesFor("paesi", 9);
  assert.deepEqual(paesi.map((e) => e.id), ["paese_it_en"]);
});

test("ogni esercizio dichiara se il prompt è italiano o inglese", () => {
  const expectedAnswers = {
    paese_it_en: ["Paese", "inglese"],
    nazionalita_it_en: ["Nazionalità", "inglese"],
    paese_en_nazionalita: ["Nazionalità", "inglese"],
    nazionalita_en_it: ["Nazionalità", "italiano"],
    abitanti_en: ["Abitanti", "inglese"],
    oggetto_it_en: ["Parola", "inglese"],
  };
  for (const exercise of EXERCISES) {
    assert.ok(["it", "en"].includes(exercise.promptLang), `${exercise.id}: promptLang mancante`);
    assert.deepEqual([exercise.answerType, exercise.answerLanguage], expectedAnswers[exercise.id], `${exercise.id}: dati risposta mancanti`);
    const sample = exercise.id === "oggetto_it_en" ? SCHOOL_BY_ID.penna : COUNTRY_BY_ID.italia;
    const question = makeQuestion(sample, exercise);
    assert.equal(question.answerType, exercise.answerType);
    assert.equal(question.answerLanguage, exercise.answerLanguage);
  }
  const byId = Object.fromEntries(EXERCISES.map((e) => [e.id, e.promptLang]));
  assert.equal(byId.paese_it_en, "it");
  assert.equal(byId.nazionalita_it_en, "it");
  assert.equal(byId.paese_en_nazionalita, "en");
  assert.equal(byId.nazionalita_en_it, "en");
  assert.equal(byId.abitanti_en, "en");
  assert.equal(byId.oggetto_it_en, "it");
});

test("costruisce 10 domande con paesi unici e campi completi", () => {
  const questions = buildSession({ rng: () => 0.42 });
  assert.equal(questions.length, 10);
  assert.equal(new Set(questions.map((q) => q.countryId)).size, 10);
  for (const question of questions) {
    assert.ok(COUNTRY_BY_ID[question.countryId]);
    assert.ok(question.prompt);
    assert.ok(question.question);
    assert.ok(question.answers.length >= 1);
    assert.ok(question.hint.startsWith("Inizia con"));
    assert.ok(question.tip.length > 20);
    assert.ok(["it", "en"].includes(question.promptLang));
    assert.ok(EXERCISES.some((e) => e.id === question.exerciseId));
  }
});

test("la modalità paesi usa solo il nome del paese", () => {
  const questions = buildSession({ mode: "paesi", level: 9, rng: () => 0.3 });
  assert.ok(questions.every((q) => q.exerciseId === "paese_it_en"));
  const italia = questions.find((q) => q.countryId === "italia");
  if (italia) assert.equal(italia.prompt, "Italia");
});

test("la modalità personalizzata mescola paesi e nazionalità senza domande sugli abitanti", () => {
  const questions = buildSession({ mode: "personalizzato", level: 9, size: 5, pool: COUNTRIES.slice(0, 12), rng: () => 0.3 });
  assert.equal(questions.length, 5);
  assert.ok(questions.every((q) => ["paese_it_en", "nazionalita_it_en", "paese_en_nazionalita", "nazionalita_en_it"].includes(q.exerciseId)));
});

test("la modalità lista verifica resta nel pool della scheda e non chiede gli abitanti", () => {
  const questions = buildSession({ mode: "lista-verifica", level: 9, size: 10, pool: STUDY_LIST_COUNTRIES, rng: () => 0.3 });
  assert.equal(questions.length, 10);
  assert.ok(questions.every((q) => STUDY_LIST_COUNTRIES.some((country) => country.id === q.countryId)));
  assert.ok(questions.every((q) => q.exerciseId !== "abitanti_en"));
});

test("la modalità oggetti chiede la parola inglese partendo da quella italiana", () => {
  const questions = buildSession({ mode: "oggetti", size: 10, pool: SCHOOL_WORDS, rng: () => 0.3 });
  assert.equal(questions.length, 10);
  assert.equal(new Set(questions.map((q) => q.countryId)).size, 10);
  assert.ok(questions.every((q) => q.exerciseId === "oggetto_it_en" && q.promptLang === "it"));

  const [pen] = buildSession({ mode: "oggetti", size: 1, pool: [SCHOOL_BY_ID.penna], rng: () => 0 });
  assert.equal(pen.prompt, "Penna");
  assert.equal(pen.answers[0], "Pen");
  assert.equal(pen.sub, "La parola italiana");
  assert.equal(checkQuestion(pen, "Pen").ok, true);
  assert.equal(checkQuestion(pen, "pen").capitalizationError, true);
  assert.equal(checkQuestion(pen, "Pencil").ok, false);
});

test("la modalità mista verifica mescola paesi della scheda e oggetti con l'esercizio giusto", () => {
  const pool = [...STUDY_LIST_COUNTRIES, ...SCHOOL_WORDS];
  for (const roll of [0.05, 0.3, 0.62, 0.9]) {
    const questions = buildSession({ mode: "misto-verifica", size: 20, pool, rng: () => roll });
    assert.equal(questions.length, 20);
    for (const question of questions) {
      const isWord = Boolean(SCHOOL_BY_ID[question.countryId]);
      assert.equal(question.exerciseId, isWord ? "oggetto_it_en" : question.exerciseId);
      if (!isWord) {
        assert.ok(["paese_it_en", "nazionalita_it_en", "paese_en_nazionalita", "nazionalita_en_it"].includes(question.exerciseId));
      }
      assert.ok(question.prompt);
      assert.ok(question.answers.every(Boolean), `${question.countryId}: risposta mancante`);
    }
  }
});

test("chi ha sbagliato ha priorità su chi ha già padroneggiato", () => {
  const pool = [COUNTRY_BY_ID.italia, COUNTRY_BY_ID.francia];
  const mastery = {
    italia: { seen: 3, box: 0, wrong: 2, correct: 1, due: 0 },
    francia: { seen: 5, box: 5, wrong: 0, correct: 5, due: 0 },
  };
  const [first] = buildSession({ pool, mastery, size: 1, rng: () => 0 });
  assert.equal(first.countryId, "italia");

  const fresh = buildSession({ pool: [COUNTRY_BY_ID.italia, COUNTRY_BY_ID.francia], mastery: {}, size: 1, rng: () => 0 });
  assert.equal(fresh[0].countryId, "italia");
});

test("checkQuestion restituisce esito, risposta data e attesa", () => {
  const question = buildSession({ mode: "paesi", level: 1, rng: () => 0 })[0];
  const ok = checkQuestion(question, `  ${question.answers[0]} `);
  assert.equal(ok.ok, true);
  assert.equal(ok.expected, question.answers[0]);
  const lowercase = checkQuestion(question, question.answers[0].toLowerCase());
  assert.equal(lowercase.ok, false);
  assert.equal(lowercase.capitalizationError, true);
  const uppercase = checkQuestion(question, question.answers[0].toUpperCase());
  assert.equal(uppercase.ok, false);
  const ko = checkQuestion(question, "zzz");
  assert.equal(ko.ok, false);
  assert.equal(ko.capitalizationError, false);
  assert.equal(ko.given, "zzz");

  const italianQuestion = makeQuestion(COUNTRY_BY_ID.italia, EXERCISES.find((e) => e.id === "nazionalita_en_it"));
  assert.equal(checkQuestion(italianQuestion, "ITALIANO").ok, true);
});

test("i livelli seguono le soglie dichiarate", () => {
  assert.equal(levelInfo(0).level, 1);
  assert.equal(levelInfo(0).title, "Curioso");
  assert.equal(levelInfo(99).level, 1);
  assert.equal(levelInfo(100).level, 2);
  assert.equal(levelInfo(249).level, 2);
  assert.equal(levelInfo(250).level, 3);
  assert.equal(levelInfo(2500).level, LEVELS.length);
  assert.equal(levelInfo(99999).level, LEVELS.length);
  assert.equal(levelInfo(50).toNext, 50);
  assert.equal(levelInfo(50).progress, 0.5);
});

test("gli XP premiano costanza e perfezione", () => {
  assert.equal(xpForAnswer(0), 10);
  assert.equal(xpForAnswer(3), 13);
  assert.equal(xpForAnswer(10), 15);
  assert.equal(lessonXp([{ ok: true }, { ok: true }, { ok: true }]), 63);
  assert.equal(lessonXp(Array.from({ length: 10 }, () => ({ ok: true }))), 165);
  assert.equal(lessonXp([{ ok: true }, { ok: false }, { ok: true }]), 30);
});

test("una lezione non produce domande duplicate né esercizi bloccati", () => {
  for (let i = 0; i < 30; i += 1) {
    const questions = buildSession({ level: 1, size: 10, rng: () => i / 30 });
    assert.equal(new Set(questions.map((q) => q.countryId)).size, questions.length);
    assert.ok(questions.every((q) => q.exerciseId !== "abitanti_en"));
  }
});

test("il pool è limitato ai paesi esistenti", () => {
  assert.ok(COUNTRIES.length > 10);
  const questions = buildSession({ pool: COUNTRIES.slice(0, 3), size: 10, rng: () => 0.1 });
  assert.equal(questions.length, 3);
});
