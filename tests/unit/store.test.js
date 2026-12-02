import test from "node:test";
import assert from "node:assert/strict";
import {
  createStore,
  defaultState,
  dateKey,
  masteredCount,
  STORAGE_KEY,
  ACHIEVEMENTS,
} from "../../js/store.js";

function memoryStorage(initial, key = STORAGE_KEY) {
  const map = new Map(initial ? [[key, initial]] : []);
  return {
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => map.set(key, String(value)),
    removeItem: (key) => map.delete(key),
    dump: () => map.get(STORAGE_KEY),
  };
}

const DAY = 24 * 60 * 60 * 1000;

test("parte da zero senza dati salvati", () => {
  const store = createStore(memoryStorage(), () => Date.parse("2026-03-01T12:00:00"));
  const state = store.getState();
  assert.equal(state.xp, 0);
  assert.equal(state.streak.count, 0);
  assert.equal(state.totals.answered, 0);
  assert.deepEqual(state.mastery, {});
  assert.equal(store.getLevel().level, 1);
});

test("registra risposte giuste e sbagliate nel ripasso", () => {
  let clock = Date.parse("2026-03-01T12:00:00");
  const store = createStore(memoryStorage(), () => clock);

  store.recordAnswer({ countryId: "italia", exerciseId: "paese_it_en", ok: true });
  let entry = store.getState().mastery.italia;
  assert.equal(entry.box, 1);
  assert.equal(entry.correct, 1);
  assert.equal(store.getState().totals.answered, 1);
  assert.equal(store.getState().totals.correct, 1);
  assert.ok(entry.due > clock);

  store.recordAnswer({ countryId: "italia", exerciseId: "paese_it_en", ok: false });
  entry = store.getState().mastery.italia;
  assert.equal(entry.box, 0);
  assert.equal(entry.wrong, 1);
  assert.equal(entry.due, 0);
  assert.equal(store.getState().totals.correct, 1);
  assert.equal(store.getState().totals.answered, 2);
});

test("quattro risposte giuste rendono un paese padroneggiato", () => {
  const store = createStore(memoryStorage(), () => Date.now());
  for (let i = 0; i < 4; i += 1) {
    store.recordAnswer({ countryId: "francia", exerciseId: "nazionalita_it_en", ok: true });
  }
  assert.equal(masteredCount(store.getState()), 1);
  assert.equal(store.isMastered("francia"), true);
  assert.equal(store.isMastered("italia"), false);
});

test("chiude una lezione perfetta con XP, trofei e serie", () => {
  let clock = Date.parse("2026-03-01T12:00:00");
  const store = createStore(memoryStorage(), () => clock);
  const results = Array.from({ length: 10 }, () => ({ ok: true }));

  const summary = store.finishLesson(results);
  const state = store.getState();
  assert.equal(summary.gained, 165);
  assert.equal(state.xp, 165);
  assert.equal(state.totals.lessons, 1);
  assert.equal(state.totals.perfectLessons, 1);
  assert.equal(state.streak.count, 1);
  assert.equal(dateKey(clock), state.streak.lastDay);

  const ids = summary.newAchievements.map((a) => a.id);
  assert.ok(ids.includes("prima-missione"));
  assert.ok(ids.includes("perfetto"));
  assert.ok(ids.includes("xp-100"));
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(store.getLevel().level >= 2);

  // Stesso giorno: la serie non aumenta.
  store.finishLesson(results);
  assert.equal(store.getState().streak.count, 1);

  // Giorno dopo: +1.
  clock += DAY;
  store.finishLesson(results);
  assert.equal(store.getState().streak.count, 2);

  // Salto di due giorni: riparte da 1.
  clock += 3 * DAY;
  store.finishLesson(results);
  assert.equal(store.getState().streak.count, 1);
});

test("una lezione sbagliata non sblocca il trofeo perfezione", () => {
  const store = createStore(memoryStorage(), () => Date.now());
  const summary = store.finishLesson([{ ok: true }, { ok: false }], { perfect: false });
  assert.equal(store.getState().totals.lessons, 1);
  assert.ok(!summary.newAchievements.some((a) => a.id === "perfetto"));
});

test("sblocca i trofei geografici quando serve", () => {
  const seeded = defaultState();
  const mastered = [
    "italia", "francia", "germania", "spagna", "portogallo",
    "stati-uniti", "brasile", "cina", "giappone", "egitto", "australia",
  ];
  for (const id of mastered) {
    seeded.mastery[id] = { seen: 5, box: 5, correct: 5, wrong: 0, due: 0, lastExercise: "paese_it_en" };
  }
  const storage = memoryStorage(JSON.stringify(seeded));
  const store = createStore(storage, () => Date.parse("2026-03-01T12:00:00"));
  const summary = store.finishLesson([{ ok: true }], { perfect: false });
  const ids = summary.newAchievements.map((a) => a.id);
  assert.ok(ids.includes("esperto-10"));
  assert.ok(ids.includes("giro-del-mondo"));

  // Tutti i trofei dichiarati esistono davvero.
  for (const id of ids) assert.ok(ACHIEVEMENTS.some((a) => a.id === id), id);
});

test("salva e ricarica i progressi", () => {
  const storage = memoryStorage();
  const first = createStore(storage, () => Date.parse("2026-03-01T12:00:00"));
  first.finishLesson([{ ok: true }]);
  const xp = first.getState().xp;

  const second = createStore(storage, () => Date.parse("2026-03-02T12:00:00"));
  assert.equal(second.getState().xp, xp);
  assert.equal(second.getState().totals.lessons, 1);
});

test("salva e ripropone le impostazioni del quiz su misura", () => {
  const storage = memoryStorage();
  const first = createStore(storage, () => Date.now());
  first.setCustomQuiz({ continents: ["Oceania"], size: 4, kind: "paesi" });

  const second = createStore(storage, () => Date.now());
  assert.deepEqual(second.getState().settings.customQuiz, {
    continents: ["Oceania"],
    source: "continenti",
    size: 4,
    kind: "paesi",
  });
});

test("il quiz su misura salva la lista verifica come set", () => {
  const storage = memoryStorage();
  const first = createStore(storage, () => Date.now());
  first.setCustomQuiz({ source: "lista-verifica", size: 60, kind: "paesi" });

  const second = createStore(storage, () => Date.now());
  assert.equal(second.getState().settings.customQuiz.source, "lista-verifica");
  assert.equal(second.getState().settings.customQuiz.size, 51);
});

test("salva e valida l'ultima modalità da riproporre", () => {
  const storage = memoryStorage();
  const first = createStore(storage, () => Date.now());
  first.setLastChallenge({ mode: "lista-verifica", poolIds: ["italia", "inesistente", "italia"], size: 10 });

  const second = createStore(storage, () => Date.now());
  assert.deepEqual(second.getState().settings.lastChallenge, {
    mode: "lista-verifica",
    poolIds: ["italia"],
    size: 1,
  });
});

test("migra i progressi v1 aggiungendo le nuove impostazioni senza azzerarli", () => {
  const old = defaultState();
  old.version = 1;
  delete old.settings.customQuiz;
  old.xp = 245;
  old.mastery.italia = { seen: 3, box: 2, correct: 2, wrong: 1, due: 0, lastExercise: "paese_it_en" };
  const storage = memoryStorage(JSON.stringify(old), "nazioni-quest:v1");

  const store = createStore(storage, () => Date.now());

  assert.equal(store.getState().version, 4);
  assert.equal(store.getState().xp, 245);
  assert.deepEqual(store.getState().mastery, old.mastery);
  assert.deepEqual(store.getState().settings.customQuiz.continents, ["Europa", "America", "Asia", "Africa", "Oceania"]);
  assert.equal(store.getState().settings.customQuiz.source, "continenti");
  assert.equal(store.getState().settings.lastChallenge, null);
  assert.ok(JSON.parse(storage.dump()));
});

test("azzera tutto", () => {
  const storage = memoryStorage();
  const store = createStore(storage, () => Date.now());
  store.finishLesson([{ ok: true }]);
  store.setSound(false);
  assert.equal(store.getState().settings.sound, false);

  store.reset();
  assert.equal(store.getState().xp, 0);
  assert.equal(store.getState().totals.lessons, 0);
  assert.deepEqual(store.getState().mastery, {});
  assert.equal(store.getState().settings.sound, true);
});

test("un localStorage corrotto o assente non rompe il gioco", () => {
  const corrupt = createStore(memoryStorage("{non-json"), () => Date.now());
  assert.equal(corrupt.getState().xp, 0);

  const broken = createStore(
    {
      getItem() { throw new Error("bloccato"); },
      setItem() { throw new Error("pieno"); },
    },
    () => Date.now(),
  );
  assert.equal(broken.getState().xp, 0);
  assert.doesNotThrow(() => broken.finishLesson([{ ok: true }]));
  assert.equal(broken.getState().xp, 40);
});

test("dateKey usa il giorno locale", () => {
  const noon = new Date(2026, 2, 1, 12, 0, 0).getTime();
  assert.equal(dateKey(noon), "2026-03-01");
  assert.equal(dateKey(noon + 12 * 60 * 60 * 1000), "2026-03-02");
});
