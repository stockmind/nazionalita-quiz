// Progressi locali (localStorage). Nessun server, nessun account.
import { COUNTRIES, COUNTRY_BY_ID, CONTINENTS, STUDY_LIST_COUNTRIES } from "./data.js?v=1.2.0";
import { SCHOOL_BY_ID } from "./school.js?v=1.2.0";
import { LESSON_SIZE, levelInfo, lessonXp } from "./engine.js?v=1.2.0";

const ITEM_BY_ID = { ...COUNTRY_BY_ID, ...SCHOOL_BY_ID };

export const STORAGE_KEY = "nazioni-quest:v4";
const LEGACY_STORAGE_KEYS = ["nazioni-quest:v3", "nazioni-quest:v2", "nazioni-quest:v1"];

// Intervalli del ripasso dilazionato, in giorni, per scatola 0..5.
const BOX_DAYS = [0, 1, 2, 4, 7, 15];

export const ACHIEVEMENTS = [
  { id: "prima-missione", icon: "🎉", title: "Prima missione", desc: "Completa una lezione" },
  { id: "perfetto", icon: "💯", title: "Perfetto!", desc: "Fai 10 su 10 in una lezione" },
  { id: "serie-3", icon: "🔥", title: "In fiamme", desc: "Gioca 3 giorni di fila" },
  { id: "serie-7", icon: "🚀", title: "Costante", desc: "Gioca 7 giorni di fila" },
  { id: "xp-100", icon: "⭐", title: "Cento di questi", desc: "Raggiungi 100 XP" },
  { id: "xp-500", icon: "🌟", title: "Stella", desc: "Raggiungi 500 XP" },
  { id: "esperto-10", icon: "🧠", title: "Dieci su dieci", desc: "Padroneggia 10 paesi" },
  { id: "esperto-50", icon: "🏆", title: "Enciclopedia", desc: "Padroneggia 50 paesi" },
  { id: "giro-del-mondo", icon: "🌍", title: "Giro del mondo", desc: "Padroneggia un paese per ogni continente" },
];

function normalizeCustomQuiz(raw) {
  const continents = Array.isArray(raw?.continents)
    ? [...new Set(raw.continents.filter((continent) => CONTINENTS.includes(continent)))]
    : [];
  const selectedContinents = continents.length ? continents : [...CONTINENTS];
  const source = raw?.source === "lista-verifica" ? "lista-verifica" : "continenti";
  const available = source === "lista-verifica"
    ? STUDY_LIST_COUNTRIES.length
    : COUNTRIES.filter((country) => selectedContinents.includes(country.continent)).length;
  const size = Number(raw?.size);
  return {
    continents: selectedContinents,
    source,
    size: Math.max(1, Math.min(Number.isInteger(size) ? size : LESSON_SIZE, available)),
    kind: ["paesi", "nazionalita", "entrambi"].includes(raw?.kind) ? raw.kind : "entrambi",
  };
}

function normalizeLastChallenge(raw) {
  if (!raw || !["misto", "paesi", "nazionalita", "ripasso", "personalizzato", "lista-verifica", "oggetti", "misto-verifica"].includes(raw.mode)) return null;
  const ids = Array.isArray(raw.poolIds) ? [...new Set(raw.poolIds.filter((id) => ITEM_BY_ID[id]))] : null;
  const poolIds = ids?.length ? ids : null;
  const size = Number(raw.size);
  return {
    mode: raw.mode,
    poolIds,
    size: Math.max(1, Math.min(Number.isInteger(size) ? size : LESSON_SIZE, poolIds?.length || COUNTRIES.length)),
  };
}

export function defaultState() {
  return {
    version: 4,
    xp: 0,
    streak: { count: 0, lastDay: null },
    totals: { answered: 0, correct: 0, lessons: 0, perfectLessons: 0 },
    mastery: {},
    achievements: {},
    settings: { sound: true, customQuiz: normalizeCustomQuiz(), lastChallenge: null },
  };
}

export function dateKey(timestamp) {
  const d = new Date(timestamp);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function previousDayKey(timestamp) {
  const d = new Date(timestamp);
  d.setDate(d.getDate() - 1);
  return dateKey(d.getTime());
}

export function masteredCount(state) {
  // Conta solo i paesi: le parole di scuola vivono nella stessa mappa ma non sono paesi.
  return Object.entries(state.mastery).filter(([id, m]) => m.box >= 4 && COUNTRY_BY_ID[id]).length;
}

function unlockedAchievements(state) {
  const unlocked = [];
  const mastered = masteredCount(state);
  const continentsDone = CONTINENTS.filter((continent) =>
    Object.entries(state.mastery).some(([id, m]) => m.box >= 4 && COUNTRY_BY_ID[id]?.continent === continent),
  );
  if (state.totals.lessons >= 1) unlocked.push("prima-missione");
  if (state.totals.perfectLessons >= 1) unlocked.push("perfetto");
  if (state.streak.count >= 3) unlocked.push("serie-3");
  if (state.streak.count >= 7) unlocked.push("serie-7");
  if (state.xp >= 100) unlocked.push("xp-100");
  if (state.xp >= 500) unlocked.push("xp-500");
  if (mastered >= 10) unlocked.push("esperto-10");
  if (mastered >= 50) unlocked.push("esperto-50");
  if (continentsDone.length === CONTINENTS.length) unlocked.push("giro-del-mondo");
  return unlocked;
}

function mergeState(raw) {
  const base = defaultState();
  if (!raw || typeof raw !== "object") return base;
  const state = {
    ...base,
    ...raw,
    version: 4,
    streak: { ...base.streak, ...(raw.streak ?? {}) },
    totals: { ...base.totals, ...(raw.totals ?? {}) },
    settings: {
      ...base.settings,
      ...(raw.settings ?? {}),
      customQuiz: normalizeCustomQuiz(raw.settings?.customQuiz),
      lastChallenge: normalizeLastChallenge(raw.settings?.lastChallenge),
    },
    mastery: raw.mastery && typeof raw.mastery === "object" ? raw.mastery : {},
    achievements: raw.achievements && typeof raw.achievements === "object" ? raw.achievements : {},
  };
  state.totals.perfectLessons = Number(raw.totals?.perfectLessons ?? 0);
  state.xp = Number.isFinite(state.xp) ? state.xp : 0;
  return state;
}

export function createStore(storage = globalThis.localStorage, now = () => Date.now()) {
  let state;

  const load = () => {
    try {
      const raw = storage?.getItem(STORAGE_KEY);
      if (raw) {
        state = mergeState(JSON.parse(raw));
        return state;
      }
    } catch {
      // Una versione corrotta non deve impedire il recupero dei dati precedenti.
    }
    for (const key of LEGACY_STORAGE_KEYS) {
      try {
        const legacy = storage?.getItem(key);
        if (!legacy) continue;
        state = mergeState(JSON.parse(legacy));
        save();
        return state;
      } catch { /* Prova la versione precedente disponibile. */ }
    }
    state = defaultState();
    return state;
  };

  const save = () => {
    try {
      storage?.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // localStorage pieno o disabilitato: il quiz continua a funzionare.
    }
  };

  const unlock = () => {
    const fresh = [];
    for (const id of unlockedAchievements(state)) {
      if (!state.achievements[id]) {
        state.achievements[id] = now();
        fresh.push(id);
      }
    }
    return fresh;
  };

  const touchDay = () => {
    const today = dateKey(now());
    if (state.streak.lastDay === today) return;
    state.streak.count = state.streak.lastDay === previousDayKey(now()) ? state.streak.count + 1 : 1;
    state.streak.lastDay = today;
  };

  const recordAnswer = ({ countryId, exerciseId, ok }) => {
    const entry = state.mastery[countryId] ?? {
      seen: 0,
      box: 0,
      correct: 0,
      wrong: 0,
      due: 0,
      lastExercise: null,
    };
    entry.seen += 1;
    entry.lastExercise = exerciseId ?? entry.lastExercise;
    if (ok) {
      entry.correct += 1;
      entry.box = Math.min(5, entry.box + 1);
    } else {
      entry.wrong += 1;
      entry.box = Math.max(0, entry.box - 1);
      entry.due = 0; // torna subito in coda
    }
    if (ok) {
      const days = BOX_DAYS[entry.box] ?? 15;
      entry.due = now() + days * 24 * 60 * 60 * 1000;
    }
    state.mastery[countryId] = entry;
    state.totals.answered += 1;
    if (ok) state.totals.correct += 1;
    unlock();
    save();
    return entry;
  };

  const finishLesson = (results, { perfect } = {}) => {
    const gained = lessonXp(results);
    state.xp += gained;
    state.totals.lessons += 1;
    if (perfect ?? results.every((r) => r.ok)) state.totals.perfectLessons += 1;
    touchDay();
    const newAchievements = unlock();
    save();
    return { gained, newAchievements: newAchievements.map((id) => ACHIEVEMENTS.find((a) => a.id === id)) };
  };

  const setSound = (on) => {
    state.settings.sound = Boolean(on);
    save();
  };

  const setCustomQuiz = (settings) => {
    state.settings.customQuiz = normalizeCustomQuiz(settings);
    save();
  };

  const setLastChallenge = (settings) => {
    state.settings.lastChallenge = normalizeLastChallenge(settings);
    save();
  };

  const reset = () => {
    state = defaultState();
    save();
    return state;
  };

  const getState = () => state;
  const getLevel = () => levelInfo(state.xp);
  const isMastered = (countryId) => (state.mastery[countryId]?.box ?? 0) >= 4;

  load();

  return { getState, getLevel, isMastered, recordAnswer, finishLesson, setSound, setCustomQuiz, setLastChallenge, reset, save, load };
}
