// Local progress for the Japanese trainer. Same shape as the main app's store,
// separate localStorage key, same tolerant merge rules.
import { lessonXp } from "./engine.js";

export const STORAGE_KEY = "nihongo-quest:v1";
const BOX_DAYS = [0, 1, 2, 4, 7, 15];

export const ACHIEVEMENTS = [
  { id: "first-lesson", icon: "🎉", title: "First lesson", desc: "Finish one session" },
  { id: "kana-20", icon: "あ", title: "Kana starter", desc: "Master 20 kana" },
  { id: "kana-100", icon: "🈁", title: "Kana reader", desc: "Master 100 kana" },
  { id: "words-50", icon: "📖", title: "Word builder", desc: "Master 50 words" },
  { id: "streak-7", icon: "🔥", title: "One week in", desc: "Practise 7 days in a row" },
  { id: "perfect", icon: "💯", title: "Perfect set", desc: "Answer 10 of 10 in one session" },
];

export function defaultState() {
  return {
    version: 2,
    xp: 0,
    streak: { count: 0, lastDay: null },
    totals: { answered: 0, correct: 0, lessons: 0, perfectLessons: 0 },
    mastery: {},
    achievements: {},
    reader: {},
    settings: { sound: true, lastDeck: "hiragana", kanaInput: true, readerKnownOnly: false },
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

function mergeState(raw) {
  const base = defaultState();
  if (!raw || typeof raw !== "object") return base;
  const state = {
    ...base,
    ...raw,
    version: 2,
    streak: { ...base.streak, ...(raw.streak ?? {}) },
    totals: { ...base.totals, ...(raw.totals ?? {}) },
    settings: { ...base.settings, ...(raw.settings ?? {}) },
    mastery: raw.mastery && typeof raw.mastery === "object" ? raw.mastery : {},
    achievements: raw.achievements && typeof raw.achievements === "object" ? raw.achievements : {},
    reader: raw.reader && typeof raw.reader === "object" ? raw.reader : {},
  };
  state.xp = Number.isFinite(state.xp) ? state.xp : 0;
  if (typeof state.settings.lastDeck !== "string") state.settings.lastDeck = "hiragana";
  state.settings.kanaInput = state.settings.kanaInput !== false;
  state.settings.readerKnownOnly = state.settings.readerKnownOnly === true;
  return state;
}

export function masteredIds(state) {
  return Object.entries(state.mastery).filter(([, m]) => (m?.box ?? 0) >= 4).map(([id]) => id);
}

export function createStore(storage = globalThis.localStorage, now = () => Date.now()) {
  let state = defaultState();

  const save = () => {
    try {
      storage?.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Full or disabled storage: the trainer still works for this session.
    }
  };

  const load = () => {
    try {
      const raw = storage?.getItem(STORAGE_KEY);
      if (raw) state = mergeState(JSON.parse(raw));
    } catch {
      state = defaultState();
    }
    return state;
  };

  const unlock = () => {
    const mastered = masteredIds(state);
    const kanaMastered = mastered.filter((id) => /^(hiragana|katakana)-/.test(id)).length;
    const wordsMastered = mastered.filter((id) => !/^(hiragana|katakana)-/.test(id)).length;
    const rules = {
      "first-lesson": state.totals.lessons >= 1,
      "kana-20": kanaMastered >= 20,
      "kana-100": kanaMastered >= 100,
      "words-50": wordsMastered >= 50,
      "streak-7": state.streak.count >= 7,
      perfect: state.totals.perfectLessons >= 1,
    };
    const fresh = [];
    for (const [id, done] of Object.entries(rules)) {
      if (done && !state.achievements[id]) {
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

  const recordAnswer = ({ itemId, ok }) => {
    const entry = state.mastery[itemId] ?? { seen: 0, box: 0, correct: 0, wrong: 0, due: 0 };
    entry.seen += 1;
    if (ok) {
      entry.correct += 1;
      entry.box = Math.min(5, entry.box + 1);
      entry.due = now() + (BOX_DAYS[entry.box] ?? 15) * 24 * 60 * 60 * 1000;
    } else {
      entry.wrong += 1;
      entry.box = Math.max(0, entry.box - 1);
      entry.due = 0;
    }
    state.mastery[itemId] = entry;
    state.totals.answered += 1;
    if (ok) state.totals.correct += 1;
    unlock();
    save();
    return entry;
  };

  const finishLesson = (results) => {
    const gained = lessonXp(results);
    state.xp += gained;
    state.totals.lessons += 1;
    if (results.length && results.every((r) => r.ok)) state.totals.perfectLessons += 1;
    touchDay();
    const fresh = unlock();
    save();
    return { gained, newAchievements: fresh.map((id) => ACHIEVEMENTS.find((a) => a.id === id)) };
  };

  const setSound = (on) => {
    state.settings.sound = Boolean(on);
    save();
  };

  const markPassageRead = (id) => {
    if (!id) return;
    state.reader[id] = now();
    save();
  };

  const setReaderKnownOnly = (on) => {
    state.settings.readerKnownOnly = Boolean(on);
    save();
  };

  const setKanaInput = (on) => {
    state.settings.kanaInput = Boolean(on);
    save();
  };

  const setLastDeck = (deck) => {
    if (typeof deck === "string") state.settings.lastDeck = deck;
    save();
  };

  const reset = () => {
    state = defaultState();
    save();
    return state;
  };

  load();

  return {
    getState: () => state,
    recordAnswer,
    finishLesson,
    setSound,
    setKanaInput,
    setReaderKnownOnly,
    markPassageRead,
    setLastDeck,
    reset,
    save,
    load,
  };
}
