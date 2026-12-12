// Interfaccia e flusso del gioco. Tutto statico, progressi in localStorage.
import { COUNTRIES, COUNTRY_BY_ID, CONTINENTS, STUDY_LIST_COUNTRIES } from "./data.js?v=1.2.0";
import { SCHOOL_WORDS, SCHOOL_BY_ID } from "./school.js?v=1.2.0";
import {
  buildSession,
  checkQuestion,
  levelInfo,
  xpForAnswer,
  MAX_HEARTS,
  LESSON_SIZE,
} from "./engine.js?v=1.2.0";
import { createStore, ACHIEVEMENTS, masteredCount } from "./store.js?v=1.2.0";

const ITEM_BY_ID = { ...COUNTRY_BY_ID, ...SCHOOL_BY_ID };

const APP_VERSION = new URL(import.meta.url).searchParams.get("v") ?? "dev";
const store = createStore();
let soundOn = store.getState().settings.sound;
let session = null;
let replaySession = store.getState().settings.lastChallenge ?? { mode: "misto", poolIds: null, size: LESSON_SIZE };
let lastMistakes = [];

const $ = (selector, root = document) => root.querySelector(selector);
const screens = {
  home: $("#screen-home"),
  quiz: $("#screen-quiz"),
  result: $("#screen-result"),
  stats: $("#screen-stats"),
};

const MODES = {
  misto: { icon: "🎲", title: "Misto", desc: "Paesi e nazionalità insieme" },
  paesi: { icon: "🗺️", title: "Paesi", desc: "Il nome del paese in inglese" },
  nazionalita: { icon: "🧑‍🤝‍🧑", title: "Nazionalità", desc: "Il nome di chi viene dal paese" },
  oggetti: { icon: "🎒", title: "Oggetti di scuola", desc: "Parole italiane da tradurre in inglese" },
  "misto-verifica": { icon: "🧩", title: "Misto verifica", desc: "Paesi della scheda e oggetti insieme" },
  ripasso: { icon: "🔁", title: "Ripasso", desc: "Le cose che hai sbagliato" },
  personalizzato: { icon: "🎛️", title: "Su misura", desc: "Scegli aree, argomento e domande" },
  "lista-verifica": { icon: "📋", title: "Lista della verifica", desc: "Solo le parole della scheda" },
};

// Tasti 1-5 dalla home: i modi che partono con un click solo.
const QUICK_MODES = ["misto", "paesi", "nazionalita", "oggetti", "ripasso"];

/** Le parole di scuola usano lo stesso motore dei paesi: cambia solo il pool. */
function isVocabMode(mode) {
  return mode === "oggetti";
}

function poolFor(mode, poolIds) {
  const items = poolIds?.length ? poolIds.map((id) => ITEM_BY_ID[id]).filter(Boolean) : [];
  if (items.length) return items;
  if (isVocabMode(mode)) return SCHOOL_WORDS;
  if (mode === "misto-verifica") return [...STUDY_LIST_COUNTRIES, ...SCHOOL_WORDS];
  return COUNTRIES;
}

/** Etichetta dell'unità della partita: paesi, parole o voci mescolate. */
function poolUnit(mode) {
  if (isVocabMode(mode)) return "parole";
  return mode === "misto-verifica" ? "voci" : "paesi";
}

const PRAISE = ["Bravissimo!", "Perfetto!", "Colpo da maestro!", "Ci sei!", "Ottimo lavoro!", "Wow!"];

const MASCOT = `
<svg class="mascot" viewBox="0 0 200 200" role="img" aria-label="Un globo sorridente">
  <defs>
    <clipPath id="globe-clip"><circle cx="100" cy="100" r="70"/></clipPath>
  </defs>
  <circle cx="100" cy="104" r="82" fill="#e6f8ff"/>
  <circle cx="100" cy="100" r="70" fill="#1cb0f6"/>
  <g clip-path="url(#globe-clip)" fill="#58cc02">
    <path d="M40 64c14-10 26-6 32 2 5 7-2 15 4 22 6 8 2 16-8 17-12 1-22-8-27-17-4-8-8-17-1-24Z"/>
    <path d="M124 34c16-3 30 6 33 18 2 9-7 12-13 18-6 5-7 14-16 14-9 1-14-8-12-17 2-8-5-14 0-22 2-5 4-10 8-11Z"/>
    <path d="M116 108c10-6 24-2 28 8 4 9-2 19-12 24-9 4-20 2-24-6-4-9 1-21 8-26Z"/>
    <path d="M44 118c8-4 16 2 18 9 2 8-4 15-12 15-9 0-15-7-14-14 1-4 4-8 8-10Z"/>
  </g>
  <g>
    <circle cx="78" cy="92" r="12" fill="#fff"/>
    <circle cx="124" cy="92" r="12" fill="#fff"/>
    <circle cx="80" cy="94" r="6" fill="#2c2c3c"/>
    <circle cx="122" cy="94" r="6" fill="#2c2c3c"/>
    <circle cx="82" cy="91" r="2" fill="#fff"/>
    <circle cx="124" cy="91" r="2" fill="#fff"/>
    <path d="M84 118c8 8 24 8 32 0" fill="none" stroke="#2c2c3c" stroke-width="5" stroke-linecap="round"/>
    <circle cx="66" cy="112" r="7" fill="#ffb3c7" opacity=".75"/>
    <circle cx="136" cy="112" r="7" fill="#ffb3c7" opacity=".75"/>
  </g>
</svg>`;

// --------------------------------------------------------------- utilities
function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function toast(message, good = false) {
  const box = $("#toasts");
  const node = document.createElement("div");
  node.className = `toast${good ? " good" : ""}`;
  node.textContent = message;
  box.append(node);
  setTimeout(() => {
    node.style.opacity = "0";
    node.style.transition = "opacity .3s ease";
    setTimeout(() => node.remove(), 320);
  }, 2600);
}

function confetti(count = 12) {
  const layer = $("#confetti");
  const colors = ["#58cc02", "#1cb0f6", "#ffc800", "#ce82ff", "#ff4b4b", "#8ce23a"];
  for (let i = 0; i < count; i += 1) {
    const piece = document.createElement("i");
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.background = colors[Math.floor(Math.random() * colors.length)];
    piece.style.setProperty("--drift", `${Math.random() * 160 - 80}px`);
    piece.style.animationDuration = `${1 + Math.random() * 0.8}s`;
    piece.style.animationDelay = `${Math.random() * 0.15}s`;
    layer.append(piece);
    setTimeout(() => piece.remove(), 2200);
  }
}

const SPEAKER_SVG = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>`;

// Pronuncia: voce inglese di sistema (en-GB preferita), nessun servizio esterno.
const speechOk =
  typeof window !== "undefined" &&
  "speechSynthesis" in window &&
  "SpeechSynthesisUtterance" in window;
let englishVoice = null;

function refreshVoices() {
  if (!speechOk) return;
  try {
    const voices = window.speechSynthesis.getVoices() ?? [];
    englishVoice =
      voices.find((voice) => /Google UK English/i.test(voice.name)) ??
      voices.find((voice) => /^en[-_]GB/i.test(voice.lang)) ??
      voices.find((voice) => /Google US English/i.test(voice.name)) ??
      voices.find((voice) => /^en[-_]US/i.test(voice.lang)) ??
      voices.find((voice) => /^en/i.test(voice.lang)) ??
      null;
  } catch {
    englishVoice = null;
  }
}

if (speechOk) {
  refreshVoices();
  window.speechSynthesis.onvoiceschanged = refreshVoices;
}

function speak(text) {
  if (!speechOk) {
    toast("La pronuncia non è disponibile su questo dispositivo.");
    return;
  }
  const clean = String(text).replace(/^the /i, "").trim();
  if (!clean) return;
  try {
    if (!englishVoice) refreshVoices();
    const utterance = new SpeechSynthesisUtterance(clean);
    if (englishVoice) utterance.voice = englishVoice;
    utterance.lang = englishVoice?.lang || "en-GB";
    utterance.rate = 0.9;
    utterance.pitch = 1;
    utterance.onerror = (event) => {
      if (event.error !== "interrupted" && event.error !== "canceled") {
        toast("Pronuncia non disponibile. Riprova.");
      }
    };
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  } catch {
    toast("Pronuncia non disponibile. Riprova.");
  }
}

function speakButton(text, label = "Ascolta la pronuncia") {
  if (!speechOk) return "";
  return `<button class="speak-btn" type="button" data-speak="${escapeHtml(text)}" aria-label="${escapeHtml(label)}: ${escapeHtml(text)}" title="${escapeHtml(label)}">${SPEAKER_SVG}</button>`;
}

let audioCtx;
function playTone(ok) {
  if (!soundOn) return;
  try {
    audioCtx ??= new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    const now = audioCtx.currentTime;
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.type = "sine";
    if (ok) {
      osc.frequency.setValueAtTime(660, now);
      osc.frequency.exponentialRampToValueAtTime(990, now + 0.12);
    } else {
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(150, now + 0.18);
    }
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
    osc.start(now);
    osc.stop(now + 0.24);
  } catch {
    // audio non disponibile: nessun problema
  }
}

function showScreen(name) {
  for (const [key, node] of Object.entries(screens)) node.hidden = key !== name;
  window.scrollTo({ top: 0, behavior: "instant" });
  const main = $("#main");
  main.focus({ preventScroll: true });
}

function refreshTop() {
  const state = store.getState();
  const level = store.getLevel();
  $("#stat-streak").textContent = state.streak.count;
  $("#stat-xp").textContent = state.xp;
  $("#stat-level").textContent = level.level;
  $("#stat-level").parentElement.title = `Livello ${level.level} · ${level.title}`;
}

// -------------------------------------------------------------------- home
function renderHome() {
  const state = store.getState();
  const customQuiz = state.settings.customQuiz;
  const level = store.getLevel();
  const mastered = masteredCount(state);
  const total = COUNTRIES.length;
  const replayMode = MODES[replaySession.mode]?.title ?? "Misto";
  const replayPoolSize = poolFor(replaySession.mode, replaySession.poolIds).length;
  const replayUnit = poolUnit(replaySession.mode);
  const accuracy = state.totals.answered
    ? Math.round((state.totals.correct / state.totals.answered) * 100)
    : 0;
  const earned = ACHIEVEMENTS.filter((a) => state.achievements[a.id]);
  const nextLevel = level.next ? `${level.toNext} XP al livello ${level.level + 1}` : "Livello massimo!";

  screens.home.innerHTML = `
    <div class="home-grid">
      <section class="hero card">
        ${MASCOT}
        <p class="eyebrow">Missione inglese</p>
        <h1>Paesi &amp; <em>nazionalità</em></h1>
        <p class="lead">Due cose diverse da imparare: il nome del paese e il nome di chi ci vive. Dieci domande, suggerimenti e XP a ogni risposta giusta.</p>
        <div class="hero-example" aria-label="Esempio">
          <span><b>Italy</b> = il paese</span>
          <span><b>Italian</b> = chi viene dall'Italia</span>
        </div>
        <button class="btn btn-primary btn-xl" type="button" data-action="replay-session">
          Nuova sfida <span aria-hidden="true">→</span>
        </button>
        <p class="hero-replay-note">La prossima partita usa: ${escapeHtml(replayMode)} · ${replayPoolSize} ${replayUnit} · ${replaySession.size} domande</p>
        <button class="btn btn-ghost" type="button" data-start="misto">Sfida classica</button>
        <div class="hero-meta">
          <span>⏱️ 3 minuti</span>
          <span>🎯 10 domande</span>
          <span>❤️ 3 vite</span>
        </div>
      </section>

      <aside class="home-side">
        <section class="card panel">
          <div class="panel-head">
            <h2>Il tuo livello</h2>
            <span>${escapeHtml(level.title)}</span>
          </div>
          <div class="level-row">
            <div class="level-ring" style="--value:${Math.round(level.progress * 100)}">
              <div><b>${level.level}</b><small>livello</small></div>
            </div>
            <div class="level-copy">
              <strong>${mastered} / ${total} paesi</strong>
              <span>padroneggiati</span>
              <div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${mastered}">
                <i style="width:${Math.round((mastered / total) * 100)}%"></i>
              </div>
            </div>
          </div>
          <div class="stat-grid">
            <div class="stat"><b>${state.streak.count}</b><span>giorni di fila</span></div>
            <div class="stat"><b>${accuracy}%</b><span>risposte giuste</span></div>
            <div class="stat"><b>${state.xp}</b><span>XP totali</span></div>
          </div>
          <div class="bar" style="margin-top:12px" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(level.progress * 100)}">
            <i style="width:${Math.round(level.progress * 100)}%"></i>
          </div>
          <p style="margin-top:8px;font-size:12px;color:var(--muted);font-weight:800">${nextLevel}</p>
        </section>

        <button class="btn btn-ghost" type="button" data-nav="stats">📊 I miei progressi</button>
      </aside>
    </div>

    <h2 class="section-title">Scegli l'allenamento</h2>
    <div class="mode-grid">
      ${Object.entries(MODES)
        .map(
          ([id, mode]) => `
        <button class="mode" type="button" ${id === "personalizzato" ? 'data-action="toggle-custom" aria-controls="custom-config" aria-expanded="false"' : `data-start="${id}"`}>
          <span class="mode-icon" aria-hidden="true">${mode.icon}</span>
          <span class="mode-copy"><strong>${mode.title}</strong><span>${mode.desc}</span></span>
        </button>`,
        )
        .join("")}
    </div>

    <section id="custom-config" class="custom-config card" aria-label="Quiz su misura" hidden>
      <form id="custom-form">
        <fieldset>
          <legend>Set di domande</legend>
          <div class="custom-options">
            <label><input type="radio" name="custom-source" value="continenti"${customQuiz.source === "continenti" ? " checked" : ""}><span>Per aree geografiche</span></label>
            <label><input type="radio" name="custom-source" value="lista-verifica"${customQuiz.source === "lista-verifica" ? " checked" : ""}><span>Lista della verifica</span></label>
          </div>
        </fieldset>
        <fieldset id="custom-continents"${customQuiz.source === "lista-verifica" ? " hidden" : ""}>
          <legend>Aree geografiche</legend>
          <div class="custom-checks">
            ${CONTINENTS.map((continent) => `<label><input type="checkbox" name="custom-continent" value="${escapeHtml(continent)}"${customQuiz.continents.includes(continent) ? " checked" : ""}><span>${escapeHtml(continent)}</span></label>`).join("")}
          </div>
        </fieldset>
        <fieldset>
          <legend>Cosa vuoi allenare?</legend>
          <div class="custom-options">
            <label><input type="radio" name="custom-kind" value="paesi"${customQuiz.kind === "paesi" ? " checked" : ""}><span>Paesi</span></label>
            <label><input type="radio" name="custom-kind" value="nazionalita"${customQuiz.kind === "nazionalita" ? " checked" : ""}><span>Nazionalità</span></label>
            <label><input type="radio" name="custom-kind" value="entrambi"${customQuiz.kind === "entrambi" ? " checked" : ""}><span>Entrambi</span></label>
          </div>
        </fieldset>
        <label class="custom-size-label" for="custom-size">Numero di domande</label>
        <input id="custom-size" name="custom-size" type="number" min="1" max="${customQuiz.source === "lista-verifica" ? STUDY_LIST_COUNTRIES.length : COUNTRIES.length}" value="${customQuiz.size}" inputmode="numeric">
        <p id="custom-size-help" class="custom-help">Da 1 a ${customQuiz.source === "lista-verifica" ? STUDY_LIST_COUNTRIES.length : COUNTRIES.length} domande.</p>
        <div class="custom-actions">
          <button class="btn btn-primary" type="submit" data-testid="custom-start">Inizia il quiz</button>
          <button class="btn btn-ghost" type="button" data-action="toggle-custom">Chiudi</button>
        </div>
      </form>
    </section>

    <details class="card panel word-list" data-testid="word-list">
      <summary>📋 Le ${SCHOOL_WORDS.length} parole della verifica</summary>
      <ul class="word-grid">
        ${SCHOOL_WORDS.map((word) => `<li>${escapeHtml(word.it)}</li>`).join("")}
      </ul>
    </details>

    <h2 class="section-title">I tuoi trofei <span style="font-size:13px;color:var(--muted);font-weight:800">${earned.length}/${ACHIEVEMENTS.length}</span></h2>
    <div class="badge-strip">
      ${ACHIEVEMENTS.map(
        (a) => `<span class="badge${state.achievements[a.id] ? " earned" : ""}" title="${escapeHtml(a.desc)}">
          <span class="emoji" aria-hidden="true">${a.icon}</span>${escapeHtml(a.title)}</span>`,
      ).join("")}
    </div>
  `;

  refreshTop();
  showScreen("home");
}

// -------------------------------------------------------------------- quiz
function startSession(mode = "misto", poolIds = null, size = LESSON_SIZE) {
  const state = store.getState();
  const level = store.getLevel().level;
  const pool = poolFor(mode, poolIds);
  const questions = buildSession({ mode, level, mastery: state.mastery, pool, size });
  if (!questions.length) {
    toast("Nessuna voce da allenare. Riprova più tardi!");
    return;
  }
  replaySession = { mode, poolIds: poolIds ? [...poolIds] : null, size };
  store.setLastChallenge(replaySession);
  session = {
    mode,
    poolIds: pool.map((country) => country.id),
    questions,
    index: 0,
    results: [],
    hearts: MAX_HEARTS,
    correctStreak: 0,
    levelBefore: level,
  };
  renderQuestion();
}

function updateCustomSizeLimit() {
  const source = screens.home.querySelector('[name="custom-source"]:checked')?.value;
  const selected = new Set([...screens.home.querySelectorAll('[name="custom-continent"]:checked')].map((input) => input.value));
  const continents = $("#custom-continents", screens.home);
  continents.hidden = source === "lista-verifica";
  const available = source === "lista-verifica"
    ? STUDY_LIST_COUNTRIES.length
    : COUNTRIES.filter((country) => selected.has(country.continent)).length;
  const maximum = available;
  const input = $("#custom-size");
  input.max = String(Math.max(1, maximum));
  input.disabled = maximum === 0;
  if (!maximum || Number(input.value) > maximum) input.value = String(maximum || 1);
  $("#custom-size-help").textContent = maximum
    ? source === "lista-verifica"
      ? `Da 1 a ${maximum} domande nella lista della verifica.`
      : `Da 1 a ${maximum} domande per le aree scelte.`
    : "Scegli almeno un'area geografica.";
}

function heartsMarkup(hearts) {
  return Array.from({ length: MAX_HEARTS }, (_, i) =>
    i < hearts ? "<span>❤️</span>" : '<span class="lost">❤️</span>',
  ).join("");
}

function renderQuestion() {
  const q = session.questions[session.index];
  const number = session.index + 1;
  const total = session.questions.length;
  const progress = Math.round(((session.index) / total) * 100);
  const isStudyList = session.poolIds.length === STUDY_LIST_COUNTRIES.length
    && STUDY_LIST_COUNTRIES.every((country) => session.poolIds.includes(country.id));
  const modeTitle = session.mode === "lista-verifica"
    ? MODES["lista-verifica"].title
    : `${MODES[session.mode]?.title ?? "Misto"}${isStudyList ? " · Lista della verifica" : ""}`;
  const modeIcon = MODES[session.mode]?.icon ?? MODES.misto.icon;
  const poolItems = session.poolIds.map((id) => ITEM_BY_ID[id]).filter(Boolean).sort((a, b) => a.it.localeCompare(b.it, "it"));

  screens.quiz.innerHTML = `
    <div class="quiz-wrap">
      <div class="quiz-top">
        <button class="icon-btn" type="button" data-action="quit" aria-label="Esci dalla lezione">✕</button>
        <div class="progress-track" role="progressbar" aria-label="Avanzamento" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${number}">
          <div class="progress-fill" style="width:${progress}%"></div>
        </div>
        <div class="hearts" id="hearts" data-testid="hearts" aria-label="${session.hearts} vite su ${MAX_HEARTS}">${heartsMarkup(session.hearts)}</div>
      </div>

      <section class="quiz-card card">
        <details class="quiz-mode-popover" data-testid="quiz-pool">
          <summary class="quiz-mode-badge" data-testid="quiz-mode"><span aria-hidden="true">${modeIcon}</span><span>Modalità: <strong>${escapeHtml(modeTitle)}</strong></span><span class="quiz-mode-chevron" aria-hidden="true"></span></summary>
          <div class="quiz-pool-panel" role="region" aria-label="Voci possibili in questa partita">
            <p>In questa partita possono uscire <b>${session.poolIds.length} voci</b>:</p>
            <ul data-testid="quiz-pool-list">${poolItems.map((item) => `<li data-pool-name="${escapeHtml(item.it)}">${escapeHtml(item.flag ?? "")} ${escapeHtml(item.it)}</li>`).join("")}</ul>
          </div>
        </details>
        <div class="question-instruction" data-testid="question-instruction">
          <div class="question-tags">
            <span class="question-kind" data-testid="question-kind">${escapeHtml(q.answerType)}</span>
            <span class="question-language" data-testid="question-language">Risposta in ${escapeHtml(q.answerLanguage)}</span>
          </div>
          <div class="question-heading">
            <h2 class="question">${escapeHtml(q.question)}</h2>
            <span class="question-step">${number}/${total}</span>
          </div>
        </div>
        <div class="prompt-card" data-testid="prompt-card" data-country="${escapeHtml(q.countryId)}" data-exercise="${escapeHtml(q.exerciseId)}" data-prompt-lang="${escapeHtml(q.promptLang)}">
          ${q.promptLang === "en" ? speakButton(q.prompt, "Ascolta la parola inglese") : ""}
          <span class="prompt-flag" aria-hidden="true">${q.flag}</span>
          <span class="prompt" data-testid="prompt">${escapeHtml(q.prompt)}</span>
          <span class="prompt-sub">${escapeHtml(q.sub)}</span>
        </div>

        <form id="answer-form" class="answer-form" autocomplete="off" novalidate>
          <label class="sr-only" for="answer-input">Scrivi la risposta in ${escapeHtml(q.answerLanguage)}</label>
          <input
            id="answer-input"
            data-testid="answer"
            class="answer-input"
            type="text"
            name="answer"
            placeholder="Scrivi qui…"
            autocomplete="off"
            autocapitalize="off"
            autocorrect="off"
            spellcheck="false"
            enterkeyhint="done"
            aria-describedby="hint-text"
          />
          <button class="btn btn-primary" type="submit" data-testid="check">Controlla</button>
        </form>

        <div class="hint-row">
          <button class="btn btn-ghost btn-sm" type="button" data-action="hint">💡 Suggerimento</button>
          <span id="hint-text" class="hint-text" data-testid="hint" hidden></span>
        </div>
      </section>

      <div id="feedback-slot"></div>
    </div>
  `;

  refreshTop();
  showScreen("quiz");
  requestAnimationFrame(() => $("#answer-input")?.focus({ preventScroll: true }));
}

function checkCurrentAnswer(rawValue) {
  const q = session.questions[session.index];
  const value = rawValue.trim();
  if (!value) {
    const input = $("#answer-input");
    input?.classList.add("is-wrong");
    input?.focus();
    toast("Scrivi una risposta per continuare 🙂");
    setTimeout(() => input?.classList.remove("is-wrong"), 400);
    return;
  }

  const outcome = checkQuestion(q, value);
  const streakBefore = session.correctStreak;
  const xp = outcome.ok ? xpForAnswer(streakBefore) : 0;

  store.recordAnswer({ countryId: q.countryId, exerciseId: q.exerciseId, ok: outcome.ok });
  session.results.push({
    ok: outcome.ok,
    countryId: q.countryId,
    exerciseId: q.exerciseId,
    prompt: q.prompt,
    expected: q.answers[0],
    given: value,
  });

  if (outcome.ok) {
    session.correctStreak += 1;
    playTone(true);
    confetti(10);
  } else {
    session.correctStreak = 0;
    session.hearts -= 1;
    playTone(false);
  }

  renderFeedback(q, outcome, xp);
}

function renderFeedback(q, outcome, xp) {
  const form = $("#answer-form");
  if (form) form.hidden = true;
  $(".hint-row")?.setAttribute("hidden", "");
  const country = COUNTRY_BY_ID[q.countryId];
  const isVocab = q.exerciseId === "oggetto_it_en";
  const isPeople = q.exerciseId === "abitanti_en";
  const explain = isVocab
    ? `<span><em>Italiano</em> <b>${escapeHtml(q.countryIt)}</b></span>
       <span><em>Inglese</em> <b>${escapeHtml(q.countryEn)}</b> ${speakButton(q.countryEn)}</span>`
    : isPeople
    ? `<span><em>Paese</em> <b>${escapeHtml(country.en)}</b> (${escapeHtml(country.it)}) ${speakButton(country.en)}</span>
       <span><em>Abitanti</em> <b>${escapeHtml(country.peopleEn)}</b> ${speakButton(country.peopleEn)}</span>`
    : `<span><em>Paese</em> <b>${escapeHtml(country.en)}</b> (${escapeHtml(country.it)}) ${speakButton(country.en)}</span>
       <span><em>Nazionalità</em> <b>${escapeHtml(country.natEn)}</b> (${escapeHtml(country.natIt)}) ${speakButton(country.natEn)}</span>`;
  $("#feedback-slot").innerHTML = `
    <div class="feedback ${outcome.ok ? "ok" : "ko"}" data-testid="feedback" role="status">
      <div class="feedback-head">
        <span class="feedback-icon" aria-hidden="true">${
          outcome.ok
            ? '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>'
            : '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18M6 6l12 12"/></svg>'
        }</span>
        <div>
          <strong>${outcome.ok ? PRAISE[Math.floor(Math.random() * PRAISE.length)] : "Quasi!"}</strong>
          <span>${outcome.ok ? `+${xp} XP` : "Nessun XP stavolta"}</span>
        </div>
      </div>
      <p class="feedback-answer" data-testid="feedback-answer">
        ${outcome.ok
          ? `Risposta giusta: <b>${escapeHtml(outcome.expected)}</b>`
          : `La risposta giusta era <b>${escapeHtml(outcome.expected)}</b>${outcome.given ? ` · tu hai scritto “${escapeHtml(outcome.given)}”` : ""}`}
      </p>
      ${outcome.capitalizationError
        ? `<p class="feedback-capitalization" data-testid="capitalization-tip">${isVocab
            ? "Attenzione alle maiuscole: in inglese la parola inizia con la maiuscola."
            : "Attenzione alle maiuscole: in inglese i nomi dei paesi e le nazionalità si scrivono con la maiuscola."}</p>`
        : ""}
      <div class="feedback-pair" data-testid="explain">${explain}</div>
      <p class="feedback-pair-note" data-testid="explain-note">${
        isVocab
          ? `«${escapeHtml(q.countryEn)}» è la parola inglese per «${escapeHtml(q.countryIt)}».`
          : isPeople
            ? `«${escapeHtml(country.peopleEn)}» sono gli abitanti: le persone che vivono nel paese.`
            : `«${escapeHtml(country.natEn)}» è la nazionalità: la parola per una persona che viene da lì.`
      }</p>
      ${q.tip ? `<p class="feedback-tip"><b>💡 Ricorda:</b> ${escapeHtml(q.tip)}</p>` : ""}
      <button class="btn ${outcome.ok ? "btn-primary" : "btn-blue"}" type="button" data-action="next" data-testid="next">
        ${session.hearts <= 0 || session.index + 1 >= session.questions.length ? "Vedi il risultato" : "Continua"}
      </button>
    </div>
  `;
  // Focus senza preventScroll: porta il pulsante (e il consiglio) in vista
  // anche con la tastiera del telefono aperta.
  $("#feedback-slot [data-action=next]")?.focus();
  $("#hearts")?.setAttribute("aria-label", `${Math.max(0, session.hearts)} vite su ${MAX_HEARTS}`);
  $(".hearts").innerHTML = heartsMarkup(Math.max(0, session.hearts));
}

function nextQuestion() {
  if (!session) return;
  if (session.hearts <= 0 || session.index + 1 >= session.questions.length) {
    finishSession();
    return;
  }
  session.index += 1;
  renderQuestion();
}

function finishSession() {
  const completedAll = session.results.length === session.questions.length;
  const perfect = completedAll && session.results.every((r) => r.ok);
  const before = store.getLevel().level;
  const summary = store.finishLesson(session.results, { perfect });
  const after = store.getLevel();
  const correct = session.results.filter((r) => r.ok).length;
  lastMistakes = session.results.filter((r) => !r.ok);

  const mistakes = [];
  const seen = new Set();
  for (const m of lastMistakes) {
    if (seen.has(m.countryId)) continue;
    seen.add(m.countryId);
    const country = ITEM_BY_ID[m.countryId];
    mistakes.push({ ...m, country });
  }

  renderResult({
    correct,
    answered: session.results.length,
    total: session.questions.length,
    gained: summary.gained,
    perfect,
    endedEarly: session.hearts <= 0 && !completedAll,
    levelBefore: before,
    levelAfter: after.level,
    newAchievements: summary.newAchievements,
    mistakes,
    mode: session.mode,
  });
  session = null;
}

function renderResult(data) {
  const accuracy = data.answered ? Math.round((data.correct / data.answered) * 100) : 0;
  const emoji = data.perfect ? "🏆" : accuracy >= 60 ? "🎉" : "💪";
  const title = data.perfect
    ? "Perfetto, dieci su dieci!"
    : data.endedEarly
      ? "Vite finite, ma hai imparato!"
      : accuracy >= 60
        ? "Missione compiuta!"
        : "Bel tentativo!";

  screens.result.innerHTML = `
    <div class="result card">
      <div class="result-emoji" aria-hidden="true">${emoji}</div>
      <h1>${title}</h1>
      <p class="score" data-testid="score">${data.correct} su ${data.answered} · ${accuracy}% di risposte giuste</p>
      <div class="xp-pill" data-testid="xp-gained">+${data.gained} XP</div>
      ${data.levelAfter > data.levelBefore ? `<p class="levelup">⬆️ Livello ${data.levelAfter}! ${escapeHtml(levelInfo(store.getState().xp).title)}</p>` : ""}

      ${
        data.mistakes.length
          ? `<h2 class="section-title" style="margin:20px 0 8px">Da ripassare</h2>
             <ul class="mistakes" data-testid="mistakes">
               ${data.mistakes
                 .map(
                   (m) => `<li>
                    ${m.country?.flag ?? ""} <b>${escapeHtml(m.prompt)}</b> → <span class="right">${escapeHtml(m.expected)}</span>
                    ${m.given ? ` <span class="was">(tu: ${escapeHtml(m.given)})</span>` : ""}
                  </li>`,
                 )
                 .join("")}
             </ul>`
          : `<p style="margin-top:16px;font-weight:800;color:var(--green-dark)">Nessun errore. Continua così! 🌟</p>`
      }

      <div class="btn-row two" style="margin-top:18px">
        ${
          data.mistakes.length
            ? `<button class="btn btn-primary" type="button" data-action="retry-mistakes">🔁 Riprova gli errori</button>
               <button class="btn btn-blue" type="button" data-action="replay-session">🎲 Nuova sfida</button>`
            : `<button class="btn btn-primary" type="button" data-action="replay-session">🎲 Nuova sfida</button>`
        }
      </div>
      <button class="btn btn-ghost" type="button" data-start="misto" style="margin-top:10px">🎲 Sfida classica</button>
      <button class="btn btn-ghost" type="button" data-nav="home" style="margin-top:10px">🏠 Torna alla home</button>

      ${
        data.newAchievements.length
          ? `<div class="badge-strip" style="justify-content:center;margin-top:18px">
               ${data.newAchievements
                 .map((a) => `<span class="badge earned"><span class="emoji">${a.icon}</span>${escapeHtml(a.title)}</span>`)
                 .join("")}
             </div>`
          : ""
      }
    </div>
  `;

  refreshTop();
  showScreen("result");
  if (data.perfect) confetti(30);
  for (const achievement of data.newAchievements) {
    toast(`Trofeo sbloccato: ${achievement.title} ${achievement.icon}`, true);
  }
}

// ------------------------------------------------------------------- stats
function renderStats() {
  const state = store.getState();
  const level = store.getLevel();
  const accuracy = state.totals.answered
    ? Math.round((state.totals.correct / state.totals.answered) * 100)
    : 0;
  const total = COUNTRIES.length;

  const continents = CONTINENTS.map((continent) => {
    const all = COUNTRIES.filter((c) => c.continent === continent);
    const done = all.filter((c) => (state.mastery[c.id]?.box ?? 0) >= 4).length;
    return { continent, done, all: all.length, pct: Math.round((done / all.length) * 100) };
  });

  screens.stats.innerHTML = `
    <div class="stats-wrap">
      <section class="card stats-head">
        <h1>I tuoi progressi</h1>
        <p>Livello ${level.level} · ${escapeHtml(level.title)}</p>
        <div class="level-row" style="margin-top:16px;text-align:left">
          <div class="level-ring" style="--value:${Math.round(level.progress * 100)}">
            <div><b>${level.level}</b><small>livello</small></div>
          </div>
          <div class="level-copy">
            <strong>${state.xp} XP</strong>
            <span>${level.next ? `${level.toNext} XP per il livello ${level.level + 1}` : "Hai raggiunto il livello massimo"}</span>
            <div class="bar"><i style="width:${Math.round(level.progress * 100)}%"></i></div>
          </div>
        </div>
        <div class="stat-grid">
          <div class="stat"><b>${state.streak.count}</b><span>giorni di fila</span></div>
          <div class="stat"><b>${accuracy}%</b><span>precisione</span></div>
          <div class="stat"><b>${masteredCount(state)}/${total}</b><span>padroneggiati</span></div>
        </div>
      </section>

      <section class="card panel">
        <div class="panel-head"><h2>Giro del mondo</h2><span>${masteredCount(state)} paesi padroneggiati</span></div>
        ${continents
          .map(
            (c) => `<div class="continent-row">
              <span>${c.continent}</span>
              <div class="mini-bar"><i style="width:${c.pct}%"></i></div>
              <span>${c.done}/${c.all}</span>
            </div>`,
          )
          .join("")}
      </section>

      <section class="card panel">
        <div class="panel-head"><h2>Trofei</h2><span>${Object.keys(state.achievements).length}/${ACHIEVEMENTS.length}</span></div>
        <div class="achievement-grid">
          ${ACHIEVEMENTS.map(
            (a) => `<div class="achievement${state.achievements[a.id] ? " earned" : ""}">
              <span class="emoji" aria-hidden="true">${a.icon}</span>
              <div><strong>${escapeHtml(a.title)}</strong><span>${escapeHtml(a.desc)}</span></div>
            </div>`,
          ).join("")}
        </div>
      </section>

      <section class="card panel">
        <div class="panel-head"><h2>Impostazioni</h2></div>
        <div class="setting-row">
          <div><strong>Effetti sonori</strong><p>Un bip quando rispondi</p></div>
          <button class="switch" type="button" role="switch" aria-checked="${soundOn}" aria-label="Effetti sonori" data-action="toggle-sound"></button>
        </div>
        <div class="setting-row">
          <div><strong>Ricomincia da zero</strong><p>Cancella XP, trofei e ripasso</p></div>
          <button class="btn btn-danger btn-sm" type="button" data-action="reset">Azzera</button>
        </div>
      </section>

      <button class="btn btn-ghost" type="button" data-nav="home">🏠 Torna alla home</button>
      <p style="text-align:center;font-size:12px;color:var(--muted);font-weight:700">I progressi sono salvati solo in questo browser (localStorage).</p>
    </div>
  `;

  refreshTop();
  showScreen("stats");
}

// ------------------------------------------------------------- interazioni
document.addEventListener("click", (event) => {
  const speakEl = event.target.closest("[data-speak]");
  if (speakEl) {
    event.preventDefault();
    speak(speakEl.dataset.speak);
    return;
  }

  const nav = event.target.closest("[data-nav]");
  if (nav) {
    if (session && !screens.quiz.hidden) session = null;
    if (nav.dataset.nav === "stats") renderStats();
    else renderHome();
    return;
  }

  const start = event.target.closest("[data-start]");
  if (start) {
    if (start.dataset.start === "lista-verifica") {
      startSession("lista-verifica", STUDY_LIST_COUNTRIES.map((country) => country.id));
    } else if (start.dataset.start === "misto-verifica") {
      startSession("misto-verifica", [...STUDY_LIST_COUNTRIES, ...SCHOOL_WORDS].map((item) => item.id));
    } else startSession(start.dataset.start);
    return;
  }

  const action = event.target.closest("[data-action]")?.dataset.action;
  if (!action) return;

  if (action === "toggle-custom") {
    const config = $("#custom-config");
    config.hidden = !config.hidden;
    $('[data-action="toggle-custom"][aria-controls="custom-config"]')?.setAttribute("aria-expanded", String(!config.hidden));
    if (config.hidden) $('[data-action="toggle-custom"][aria-controls="custom-config"]')?.focus();
    else {
      updateCustomSizeLimit();
      config.querySelector('[name="custom-continent"]')?.focus({ preventScroll: true });
      config.scrollIntoView({ block: "nearest" });
    }
    return;
  }

  if (action === "hint") {
    const q = session?.questions[session.index];
    if (!q) return;
    const node = $("#hint-text");
    node.textContent = q.hint;
    node.hidden = false;
    return;
  }

  if (action === "next") {
    nextQuestion();
    return;
  }

  if (action === "quit") {
    const answered = session?.results.length ?? 0;
    if (answered > 0 && !window.confirm("Vuoi uscire? I progressi di questa lezione non verranno salvati.")) return;
    session = null;
    renderHome();
    return;
  }

  if (action === "retry-mistakes") {
    const ids = [...new Set(lastMistakes.map((m) => m.countryId))];
    const vocabCount = ids.filter((id) => SCHOOL_BY_ID[id]).length;
    // Gli errori sulle parole si ripassano con gli esercizi delle parole; se sono
    // mescolati ai paesi serve la modalità che gestisce entrambi.
    const mode = vocabCount === 0 ? "ripasso" : vocabCount === ids.length ? "oggetti" : "misto-verifica";
    startSession(mode, ids);
    return;
  }

  if (action === "replay-session" && replaySession) {
    startSession(replaySession.mode, replaySession.poolIds, replaySession.size);
    return;
  }

  if (action === "toggle-sound") {
    soundOn = !soundOn;
    store.setSound(soundOn);
    event.target.closest(".switch")?.setAttribute("aria-checked", String(soundOn));
    if (soundOn) playTone(true);
    return;
  }

  if (action === "reset") {
    if (!window.confirm("Vuoi davvero azzerare tutti i progressi? Non si può annullare.")) return;
    store.reset();
    soundOn = store.getState().settings.sound;
    toast("Progressi azzerati. Si riparte!");
    renderHome();
  }
});

document.addEventListener("submit", (event) => {
  if (event.target.id === "custom-form") {
    event.preventDefault();
    const source = new FormData(event.target).get("custom-source");
    const selected = new Set([...event.target.querySelectorAll('[name="custom-continent"]:checked')].map((input) => input.value));
    const pool = source === "lista-verifica"
      ? STUDY_LIST_COUNTRIES
      : COUNTRIES.filter((country) => selected.has(country.continent));
    if (!pool.length) {
      toast("Scegli almeno un'area geografica per iniziare.");
      return;
    }
    const kind = new FormData(event.target).get("custom-kind");
    const mode = kind === "entrambi" ? "personalizzato" : kind;
    const size = Math.min(Number($("#custom-size").value) || 1, pool.length);
    store.setCustomQuiz({ continents: [...selected], source, size, kind });
    startSession(mode, pool.map((country) => country.id), size);
    return;
  }
  if (event.target.id !== "answer-form") return;
  event.preventDefault();
  const input = $("#answer-input");
  checkCurrentAnswer(input?.value ?? "");
});

document.addEventListener("change", (event) => {
  if (event.target.matches('[name="custom-continent"], [name="custom-source"]')) updateCustomSizeLimit();
});

// Numeri 1-5 per scegliere al volo il tipo di allenamento dalla home.
document.addEventListener("keydown", (event) => {
  if (!session && !screens.home.hidden && /^[1-5]$/.test(event.key)) {
    const mode = QUICK_MODES[Number(event.key) - 1];
    if (mode) startSession(mode);
  }
});

renderHome();
$("#app-version").textContent = `v${APP_VERSION}`;
