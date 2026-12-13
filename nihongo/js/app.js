// Game flow and DOM for the Japanese trainer. Static, no build, no server.
import { HIRAGANA, KATAKANA } from "./kana.js";
import { VOCAB, DOMAINS } from "./vocab.js";
import { PHRASES } from "./phrases.js";
import { PASSAGES } from "./reader.js";
import { VERB_GROUP_RULE } from "./verbs.js";
import {
  buildSession,
  checkQuestion,
  convertLiveRomaji,
  deckItems,
  dueItems,
  lookupJapanese,
  passageWords,
  finalizeKana,
  levelInfo,
  LESSON_SIZE,
  MAX_HEARTS,
  XP_CORRECT,
} from "./engine.js";
import { createStore, ACHIEVEMENTS, masteredIds } from "./store.js";

const APP_VERSION = "0.8.0";
const store = createStore();
let soundOn = store.getState().settings.sound;
let session = null;
let lastMistakes = [];
let trace = { script: "hiragana", index: 0 };

const $ = (selector, root = document) => root.querySelector(selector);
const screens = {
  home: $("#screen-home"),
  quiz: $("#screen-quiz"),
  result: $("#screen-result"),
  writing: $("#screen-writing"),
  reader: $("#screen-reader"),
  glossary: $("#screen-glossary"),
  stats: $("#screen-stats"),
};

const DOMAIN_DESC = {
  greetings: "Meet and part politely",
  shopping: "Money, bags and the till",
  restaurant: "Order, eat, pay",
  directions: "Ask the way and follow it",
  travel: "Trains, airports, hotels",
  signs: "Read what the street says",
  emergency: "Ask for help fast",
  daily: "Time, verbs, everyday talk",
  numbers: "一 to 十, out loud",
};

const DECKS = [
  { id: "hiragana", icon: "あ", title: "Hiragana", desc: "All 104 shapes, base first" },
  { id: "katakana", icon: "ア", title: "Katakana", desc: "The same sounds, for loanwords" },
  { id: "kana", icon: "🈁", title: "Both scripts", desc: "Mixed hiragana and katakana" },
  ...DOMAINS.map((domain) => ({
    id: domain.id,
    icon: domain.icon,
    title: domain.label,
    desc: DOMAIN_DESC[domain.id],
  })),
  { id: "phrases", icon: "💬", title: "Sentences", desc: "Put the chunks in order" },
  { id: "verbs", icon: "🔧", title: "Verbs", desc: "ます, て, た, ません" },
  { id: "vocab", icon: "📚", title: "All words", desc: "Every word in the deck" },
];

const KANA_DECKS = DECKS.slice(0, 3);
const WORD_DECKS = DECKS.slice(3, 3 + DOMAINS.length);
const EXTRA_DECKS = DECKS.slice(3 + DOMAINS.length);


const PRAISE = ["Nice!", "Exactly!", "Sugoi!", "You got it!", "Well done!"];
const SPEAKER_SVG = `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>`;

const escapeHtml = (value) => String(value)
  .replace(/&/g, "&amp;")
  .replace(/</g, "&lt;")
  .replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;")
  .replace(/'/g, "&#39;");

// ------------------------------------------------------------------- speech
const speechOk = typeof window !== "undefined"
  && "speechSynthesis" in window
  && "SpeechSynthesisUtterance" in window;
let japaneseVoice = null;

function refreshVoices() {
  if (!speechOk) return;
  try {
    const voices = window.speechSynthesis.getVoices() ?? [];
    japaneseVoice = voices.find((v) => /Google 日本語/i.test(v.name))
      ?? voices.find((v) => /^ja[-_]JP/i.test(v.lang))
      ?? voices.find((v) => /^ja/i.test(v.lang))
      ?? null;
  } catch {
    japaneseVoice = null;
  }
}

if (speechOk) {
  refreshVoices();
  window.speechSynthesis.onvoiceschanged = refreshVoices;
}

function speak(text) {
  if (!speechOk) {
    toast("Speech is not available on this device.");
    return;
  }
  try {
    if (!japaneseVoice) refreshVoices();
    const utterance = new SpeechSynthesisUtterance(String(text));
    if (japaneseVoice) utterance.voice = japaneseVoice;
    utterance.lang = japaneseVoice?.lang || "ja-JP";
    utterance.rate = 0.85;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  } catch {
    toast("Speech is not available on this device.");
  }
}

const canSpeakJapanese = () => Boolean(japaneseVoice);

function speakButton(text, label = "Listen") {
  if (!speechOk) return "";
  return `<button class="speak-btn" type="button" data-speak="${escapeHtml(text)}" aria-label="${escapeHtml(label)}: ${escapeHtml(text)}" title="${escapeHtml(label)}">${SPEAKER_SVG}</button>`;
}

// ---------------------------------------------------------------- plumbing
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
  }, 2400);
}

function confetti(count = 12) {
  const layer = $("#confetti");
  const colors = ["#58cc02", "#1cb0f6", "#ffc800", "#ce82ff", "#ff4b4b", "#f06292"];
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
    osc.stop(now + 0.22);
  } catch { /* no audio, no problem */ }
}

function showScreen(name) {
  for (const [key, node] of Object.entries(screens)) node.hidden = key !== name;
  window.scrollTo({ top: 0, behavior: "instant" });
  $("#main").focus({ preventScroll: true });
}

function refreshTop() {
  const state = store.getState();
  const level = levelInfo(state.xp);
  $("#stat-streak").textContent = state.streak.count;
  $("#stat-xp").textContent = state.xp;
  $("#stat-level").textContent = level.level;
  $("#stat-level").parentElement.title = `Level ${level.level} · ${level.title}`;
}

// --------------------------------------------------------------- progress
function masteryOf(item) {
  return store.getState().mastery[item.id];
}

function deckProgress(items) {
  const mastered = items.filter((item) => (masteryOf(item)?.box ?? 0) >= 4).length;
  return { mastered, total: items.length, pct: Math.round((mastered / items.length) * 100) };
}

const TRIVIA = [
  "Hiragana grew out of cursive kanji; katakana was shorthand used by monks.",
  "を is only used as a particle today: it marks the object of a verb.",
  "Katakana is for loanwords, sound effects and emphasis, not just foreign names.",
  "Japanese is written without spaces: kana and kanji mark where words end.",
  "Most kanji have two readings: on'yomi from Chinese and kun'yomi from Japanese.",
  "ん is the only kana without a vowel sound.",
  "A small っ doubles the next consonant: がっこう is gakkou.",
  "The verb comes last in a Japanese sentence.",
  "は is read “wa” when it marks the topic of the sentence.",
  "Kanji are built from parts, and the left part often hints at the meaning.",
  "Learning words beats learning isolated kanji: a kanji in a word has one clear reading.",
  "The long vowel mark ー is only used with katakana.",
];

const randomTrivia = () => TRIVIA[Math.floor(Math.random() * TRIVIA.length)];

// ------------------------------------------------------------------- home
function renderHome() {
  const state = store.getState();
  const level = levelInfo(state.xp);
  const kanaItems = [...HIRAGANA, ...KATAKANA];
  const kana = deckProgress(kanaItems);
  const words = deckProgress(VOCAB);
  const lastDeck = DECKS.find((d) => d.id === state.settings.lastDeck) ?? DECKS[0];
  const due = dueItems(deckItems("all"), state.mastery, Date.now());
  const accuracy = state.totals.answered
    ? Math.round((state.totals.correct / state.totals.answered) * 100)
    : 0;

  screens.home.innerHTML = `
    <div class="home-grid">
      <section class="hero card">
        <p class="eyebrow">日本語 · Japanese from zero</p>
        <h1>Read kana. <em>Then read the street.</em></h1>
        <p class="lead">Kana first, then the words that show up in shops, stations and menus. Ten questions, three hearts, spaced repetition in the background.</p>
        <div class="hero-example" aria-label="Example">
          <span><b>か</b> = ka</span>
          <span><b>すし</b> = sushi</span>
          <span><b>出口</b> = exit</span>
        </div>
        <button class="btn btn-primary btn-xl" type="button" data-start="${lastDeck.id}">
          Continue · ${escapeHtml(lastDeck.title)} <span aria-hidden="true">→</span>
        </button>
        <p class="hero-replay-note">${LESSON_SIZE} questions · about 3 minutes</p>
        <div class="hero-meta">
          <span>⏱️ 3 minutes</span>
          <span>🎯 ${LESSON_SIZE} questions</span>
          <span>❤️ ${MAX_HEARTS} hearts</span>
        </div>
      </section>

      <aside class="home-side">
        <section class="card panel">
          <div class="panel-head">
            <h2>Your level</h2>
            <span>${escapeHtml(level.title)}</span>
          </div>
          <div class="level-row">
            <div class="level-ring" style="--value:${Math.round(level.progress * 100)}">
              <div><b>${level.level}</b><small>level</small></div>
            </div>
            <div class="level-copy">
              <strong>${kana.mastered + words.mastered} / ${kanaItems.length + VOCAB.length}</strong>
              <span>items mastered</span>
              <div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="${kanaItems.length + VOCAB.length}" aria-valuenow="${kana.mastered + words.mastered}">
                <i style="width:${Math.round(((kana.mastered + words.mastered) / (kanaItems.length + VOCAB.length)) * 100)}%"></i>
              </div>
            </div>
          </div>
          <div class="stat-grid">
            <div class="stat"><b>${kana.mastered}</b><span>kana known</span></div>
            <div class="stat"><b>${words.mastered}</b><span>words known</span></div>
            <div class="stat"><b>${state.streak.count}</b><span>day streak</span></div>
          </div>
          <p style="margin-top:10px;font-size:12px;color:var(--muted);font-weight:800">${level.next ? `${level.toNext} XP to level ${level.level + 1}` : "Top level reached"}</p>
          <button class="btn btn-ghost btn-sm" type="button" data-nav="stats" style="margin-top:10px">📊 Progress &amp; settings</button>
        </section>
      </aside>
    </div>

    ${due.length ? `<section class="card panel review-card">
      <div class="panel-head"><h2>Due for review</h2><span>${due.length} item${due.length === 1 ? "" : "s"}</span></div>
      <p class="lead">Spaced repetition says these are ready to come back: kana, words and sentences mixed.</p>
      <button class="btn btn-primary" type="button" data-start="review">🔁 Review ${Math.min(due.length, LESSON_SIZE)} now</button>
    </section>` : ""}

    <h2 class="section-title">Kana</h2>
    <div class="mode-grid">
      ${KANA_DECKS.map((deck) => deckCard(deck, deckProgress(deckItems(deck.id)))).join("")}
    </div>

    <h2 class="section-title">Everyday words</h2>
    <div class="mode-grid">
      ${WORD_DECKS.map((deck) => deckCard(deck, deckProgress(deckItems(deck.id)))).join("")}
    </div>

    <h2 class="section-title">Sentences &amp; forms</h2>
    <div class="mode-grid">
      ${EXTRA_DECKS.map((deck) => deckCard(deck, deckProgress(deckItems(deck.id)))).join("")}
    </div>

    <section class="card panel writing-cta">
      <div class="panel-head">
        <h2>Write them by hand</h2>
        <span>motor memory</span>
      </div>
      <p class="lead">Trace each kana on screen. Drawing the shape is what makes it stick when you read it later.</p>
      <div class="btn-row two">
        <button class="btn btn-blue" type="button" data-nav="writing">✍️ Writing pad</button>
        <button class="btn btn-ghost" type="button" data-nav="reader">📖 Read a passage</button>
      </div>
      <div class="btn-row two" style="margin-top:10px">
        <button class="btn btn-ghost" type="button" data-nav="glossary">📚 Word list</button>
      </div>
    </section>

    <section class="card panel trivia" aria-label="Did you know?">
      <div class="panel-head"><h2>Did you know?</h2><span>日本語</span></div>
      <p class="lead">${escapeHtml(randomTrivia())}</p>
    </section>

    <p class="footnote">Progress stays in this browser · ${accuracy}% correct so far</p>
  `;

  refreshTop();
  showScreen("home");
}

function deckCard(deck, progress) {
  return `<button class="mode" type="button" data-start="${deck.id}">
    <span class="mode-icon" aria-hidden="true">${deck.icon}</span>
    <span class="mode-copy">
      <strong>${escapeHtml(deck.title)}</strong>
      <span>${escapeHtml(deck.desc)}</span>
      <span class="mini-bar" aria-hidden="true"><i style="width:${progress.pct}%"></i></span>
      <span class="mode-progress">${progress.mastered}/${progress.total} mastered</span>
    </span>
  </button>`;
}

// ------------------------------------------------------------------- quiz
function startSession(deck) {
  const items = deck === "review"
    ? dueItems(deckItems("all"), store.getState().mastery, Date.now())
    : deckItems(deck);
  if (!items.length) {
    toast(deck === "review" ? "Nothing is due yet. Try a deck and come back tomorrow." : "Nothing to practise here yet.");
    return;
  }
  const questions = buildSession({
    items,
    mastery: store.getState().mastery,
    size: Math.min(LESSON_SIZE, items.length),
    withAudio: canSpeakJapanese(),
  });
  store.setLastDeck(deck);
  session = {
    deck,
    questions,
    index: 0,
    results: [],
    hearts: MAX_HEARTS,
    correctStreak: 0,
    levelBefore: levelInfo(store.getState().xp).level,
  };
  renderQuestion();
}

// Romaji auto-conversion plus an on-screen pad: no Japanese IME needed.
function kanaToolsMarkup() {
  const auto = store.getState().settings.kanaInput;
  return `<div class="input-tools">
    <button class="btn btn-ghost btn-sm" type="button" data-action="toggle-kana-pad" aria-expanded="false" aria-controls="kana-pad">⌨️ Kana pad</button>
    <button class="btn btn-ghost btn-sm kana-auto" type="button" data-action="toggle-kana-input" aria-pressed="${auto}">A→あ ${auto ? "on" : "off"}</button>
  </div>
  <div id="kana-pad" class="kana-pad" hidden>${kanaPadMarkup()}</div>`;
}

function kanaPadMarkup() {
  const row = (group) => HIRAGANA
    .filter((k) => k.group === group)
    .map((k) => `<button type="button" class="kana-key jp" data-insert="${k.glyph}">${k.glyph}</button>`)
    .join("");
  return `<div class="kana-pad-rows">${row("base")}</div>
    <div class="kana-pad-rows">${row("voiced")}</div>
    <div class="kana-pad-rows">
      ${["っ", "ゃ", "ゅ", "ょ", "ー"].map((g) => `<button type="button" class="kana-key jp" data-insert="${g}">${g}</button>`).join("")}
      <button type="button" class="kana-key" data-action="kana-backspace" aria-label="Delete last character">⌫</button>
    </div>`;
}

function insertAtCursor(input, text) {
  const start = input.selectionStart ?? input.value.length;
  const end = input.selectionEnd ?? start;
  input.value = input.value.slice(0, start) + text + input.value.slice(end);
  const caret = start + text.length;
  input.focus();
  input.setSelectionRange(caret, caret);
}

function heartsMarkup(hearts) {
  return Array.from({ length: MAX_HEARTS }, (_, i) =>
    i < hearts ? "<span>❤️</span>" : '<span class="lost">❤️</span>',
  ).join("");
}

function renderQuestion() {
  const q = session.questions[session.index];
  session.chosen = [];
  const number = session.index + 1;
  const total = session.questions.length;
  const progress = Math.round((session.index / total) * 100);
  const isKana = q.itemKind === "kana";
  const answerHint = q.answerKind === "order"
    ? "Tap the chunks"
    : q.answerType === "kana" ? "Type kana" : q.answerKind === "choice" ? "Pick one" : "Type romaji";

  screens.quiz.innerHTML = `
    <div class="quiz-wrap">
      <div class="quiz-top">
        <button class="icon-btn" type="button" data-action="quit" aria-label="Leave the session">✕</button>
        <div class="progress-track" role="progressbar" aria-label="Progress" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${number}">
          <div class="progress-fill" style="width:${progress}%"></div>
        </div>
        <div class="hearts" id="hearts" aria-label="${session.hearts} hearts left">${heartsMarkup(session.hearts)}</div>
      </div>

      <section class="quiz-card card">
        <div class="question-instruction">
          <div class="question-tags">
            <span class="question-kind">${escapeHtml(q.promptLabel ?? (isKana ? "Kana" : "Word"))}</span>
            <span class="question-language">${escapeHtml(answerHint)}</span>
          </div>
          <div class="question-heading">
            <h2 class="question">${escapeHtml(q.instruction)}</h2>
            <span class="question-step">${number}/${total}</span>
          </div>
        </div>

        <div class="prompt-card" data-testid="prompt-card" data-item="${escapeHtml(q.itemId)}" data-exercise="${escapeHtml(q.exerciseId)}">
          ${q.answerKind === "choice" && q.exerciseId === "kana_listen"
            ? `<button class="btn btn-blue listen-btn" type="button" data-action="listen">🔊 Play the sound</button>`
            : ""}
          ${q.exerciseId !== "kana_listen" && q.answerKind !== "order" ? speakButton(q.speak, "Listen") : ""}
          <span class="prompt jp ${q.itemKind === "kana" ? "big-glyph" : ""}" data-testid="prompt">${escapeHtml(q.prompt)}</span>
          <span class="prompt-sub">${escapeHtml(q.promptLabel ?? "")}${q.sub ? ` · ${escapeHtml(q.sub)}` : ""}</span>
        </div>

        ${q.answerKind === "order" ? orderMarkup(q) : q.answerKind === "choice" ? choicesMarkup(q) : `
        <form id="answer-form" class="answer-form" autocomplete="off" novalidate>
          <label class="sr-only" for="answer-input">Your answer</label>
          <input
            id="answer-input"
            data-testid="answer"
            class="answer-input"
            type="text"
            name="answer"
            lang="${q.answerType === "kana" ? "ja" : "en"}"
            placeholder="${q.answerType === "kana" ? "romaji → kana, or tap the pad" : "romaji…"}"
            autocomplete="off"
            autocapitalize="off"
            autocorrect="off"
            spellcheck="false"
            enterkeyhint="done"
          />
          <button class="btn btn-primary" type="submit" data-testid="check">Check</button>
        </form>
        ${q.answerType === "kana" ? kanaToolsMarkup() : ""}`}

        <div class="hint-row">
          <button class="btn btn-ghost btn-sm" type="button" data-action="hint">💡 Hint</button>
          <span id="hint-text" class="hint-text" data-testid="hint" hidden></span>
        </div>
      </section>

      <div id="feedback-slot"></div>
    </div>
  `;

  refreshTop();
  showScreen("quiz");
  if (q.answerKind !== "choice") requestAnimationFrame(() => $("#answer-input")?.focus({ preventScroll: true }));
}

function choicesMarkup(q) {
  return `<div class="choice-grid" role="group" aria-label="Answers">
    ${q.options.map((option) => `<button class="choice jp" type="button" data-choice="${escapeHtml(option)}">${escapeHtml(option)}</button>`).join("")}
  </div>`;
}

function orderMarkup(q) {
  return `<div class="build" id="phrase-build">
    <div class="slots" id="slots" aria-live="polite" aria-label="Your sentence"><span class="slots-empty">Tap the chunks below…</span></div>
    <div class="chunk-grid" id="chunks">
      ${q.options.map((token, index) => `<button class="chunk jp" type="button" data-chunk="${index}">${escapeHtml(token)}</button>`).join("")}
    </div>
      <div class="build-tools">
        <button class="btn btn-ghost btn-sm" type="button" data-action="order-romaji" aria-pressed="false">Show rōmaji</button>
      </div>
      <p class="build-romaji" data-testid="order-romaji" hidden>${escapeHtml(q.item.romaji)}</p>
      <button class="btn btn-primary" type="button" data-action="check-order" disabled>Check</button>
  </div>`;
}

function renderSlots() {
  const q = session.questions[session.index];
  const slots = $("#slots");
  if (!slots) return;
  slots.innerHTML = session.chosen.length
    ? session.chosen.map((index, position) => `<button class="chunk chunk-used jp" type="button" data-slot="${position}" aria-label="Remove ${escapeHtml(q.options[index])}">${escapeHtml(q.options[index])}</button>`).join("")
    : '<span class="slots-empty">Tap the chunks below…</span>';
  $("#chunks")?.querySelectorAll("[data-chunk]").forEach((button) => {
    const used = session.chosen.includes(Number(button.dataset.chunk));
    button.disabled = used;
    button.classList.toggle("is-used", used);
  });
  const check = $('[data-action="check-order"]');
  if (check) check.disabled = session.chosen.length !== q.options.length;
}

function checkCurrentAnswer(rawValue) {
  const q = session.questions[session.index];
  const raw = String(rawValue ?? "").trim();
  const value = q.answerType === "kana" ? finalizeKana(raw) : raw;
  if (!value) {
    toast("Write something first 🙂");
    return;
  }
  const outcome = checkQuestion(q, value);
  const xp = outcome.ok ? XP_CORRECT + Math.min(session.correctStreak, 5) : 0;

  store.recordAnswer({ itemId: q.itemId, ok: outcome.ok });
  session.results.push({
    ok: outcome.ok,
    itemId: q.itemId,
    itemKind: q.itemKind,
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
  $("#answer-form")?.setAttribute("hidden", "");
  $(".hint-row")?.setAttribute("hidden", "");
  $(".input-tools")?.setAttribute("hidden", "");
  $("#kana-pad")?.setAttribute("hidden", "");
  $(".choice-grid")?.setAttribute("hidden", "");
  $("#phrase-build")?.setAttribute("hidden", "");
  const item = q.item;
  const isKana = q.itemKind === "kana";
  const pair = isKana
    ? `<span><em>${escapeHtml(item.script)}</em> <b class="jp">${escapeHtml(item.glyph)}</b> ${speakButton(item.glyph)}</span>
       <span><em>Sound</em> <b>${escapeHtml(item.romaji)}</b></span>
       <span><em>Row</em> <b class="jp">${escapeHtml(item.row)}</b></span>`
    : q.itemKind === "verb"
      ? `<span><em>Dictionary</em> <b class="jp">${escapeHtml(item.dict)}</b> ${speakButton(item.dict)} <b>${escapeHtml(item.en)}</b></span>
         <span><em>Forms</em> <b class="jp">${escapeHtml(item.masu)}</b> / <b class="jp">${escapeHtml(item.te)}</b> / <b class="jp">${escapeHtml(item.ta)}</b> (ます / て / た)</span>
         <span><em>Negative</em> <b class="jp">${escapeHtml(item.neg)}</b></span>`
    : q.itemKind === "phrase"
      ? `<span><em>Sentence</em> <b class="jp">${escapeHtml(item.kana)}</b> ${speakButton(item.kana)}</span>
         <span><em>Romaji</em> <b>${escapeHtml(item.romaji)}</b></span>
         <span><em>Meaning</em> <b>${escapeHtml(item.en)}</b></span>`
      : `<span><em>Written</em> <b class="jp">${escapeHtml(item.written)}</b> ${speakButton(item.kana)}</span>
         <span><em>Reading</em> <b class="jp">${escapeHtml(item.kana)}</b> <b>${escapeHtml(item.romaji)}</b></span>
         <span><em>Meaning</em> <b>${escapeHtml(item.en)}</b></span>`;

  $("#feedback-slot").innerHTML = `
    <div class="feedback ${outcome.ok ? "ok" : "ko"}" data-testid="feedback" role="status">
      <div class="feedback-head">
        <span class="feedback-icon" aria-hidden="true">${outcome.ok
          ? '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>'
          : '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18M6 6l12 12"/></svg>'}</span>
        <div>
          <strong>${outcome.ok ? PRAISE[Math.floor(Math.random() * PRAISE.length)] : "Almost!"}</strong>
          <span>${outcome.ok ? `+${xp} XP` : "No XP this time"}</span>
        </div>
      </div>
      <p class="feedback-answer" data-testid="feedback-answer">
        ${outcome.ok
          ? `Right answer: <b class="jp">${escapeHtml(outcome.expected)}</b>`
          : `The answer was <b class="jp">${escapeHtml(outcome.expected)}</b> · you wrote “${escapeHtml(outcome.given)}”`}
      </p>
      <div class="feedback-pair" data-testid="explain">${pair}</div>
      <p class="feedback-pair-note">${isKana
        ? "Kana are sounds, not letters: read one cell at a time, left to right."
        : q.itemKind === "verb"
          ? VERB_GROUP_RULE[item.group]
          : "Read the kana first, then the meaning. The kanji is a picture of the word, not a separate quiz."}</p>
      ${item.tip ? `<p class="feedback-tip"><b>💡</b> ${escapeHtml(item.tip)}</p>` : ""}
      <button class="btn ${outcome.ok ? "btn-primary" : "btn-blue"}" type="button" data-action="next" data-testid="next">
        ${session.hearts <= 0 || session.index + 1 >= session.questions.length ? "See the result" : "Continue"}
      </button>
    </div>
  `;
  $("#feedback-slot [data-action=next]")?.focus();
  $("#hearts")?.setAttribute("aria-label", `${Math.max(0, session.hearts)} hearts left`);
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
  const before = session.levelBefore;
  const summary = store.finishLesson(session.results);
  const after = levelInfo(store.getState().xp);
  lastMistakes = session.results.filter((r) => !r.ok);

  renderResult({
    correct: session.results.filter((r) => r.ok).length,
    answered: session.results.length,
    total: session.questions.length,
    gained: summary.gained,
    perfect,
    endedEarly: session.hearts <= 0 && !completedAll,
    levelBefore: before,
    levelAfter: after.level,
    title: after.title,
    newAchievements: summary.newAchievements,
    mistakes: uniqueMistakes(lastMistakes),
    deck: session.deck,
  });
  session = null;
}

function uniqueMistakes(mistakes) {
  const seen = new Set();
  const out = [];
  for (const mistake of mistakes) {
    if (seen.has(mistake.itemId)) continue;
    seen.add(mistake.itemId);
    const item = deckItems("all").find((candidate) => candidate.id === mistake.itemId);
    if (item) out.push({ ...mistake, item });
  }
  return out;
}

function renderResult(data) {
  const accuracy = data.answered ? Math.round((data.correct / data.answered) * 100) : 0;
  const emoji = data.perfect ? "🏆" : accuracy >= 60 ? "🎉" : "💪";
  const title = data.perfect
    ? "Perfect set!"
    : data.endedEarly
      ? "Out of hearts, out of nothing else"
      : accuracy >= 60 ? "Session done!" : "Good try!";

  screens.result.innerHTML = `
    <div class="result card">
      <div class="result-emoji" aria-hidden="true">${emoji}</div>
      <h1>${title}</h1>
      <p class="score" data-testid="score">${data.correct} of ${data.answered} · ${accuracy}% correct</p>
      <div class="xp-pill" data-testid="xp-gained">+${data.gained} XP</div>
      ${data.levelAfter > data.levelBefore ? `<p class="levelup">⬆️ Level ${data.levelAfter}! ${escapeHtml(data.title)}</p>` : ""}

      ${data.mistakes.length ? `<h2 class="section-title" style="margin:20px 0 8px">Missed this time</h2>
        <ul class="mistakes" data-testid="mistakes">
          ${data.mistakes.map((m) => `<li>
            <b class="jp">${escapeHtml(m.item.glyph ?? m.item.written)}</b>
            → <span class="right jp">${escapeHtml(m.item.masu ?? m.item.romaji ?? m.item.kana)}</span>
            ${m.item.en ? ` <span class="was">${escapeHtml(m.item.en)}</span>` : ""}
          </li>`).join("")}
        </ul>` : `<p style="margin-top:16px;font-weight:800;color:var(--green-dark)">Nothing wrong. Lovely. 🌟</p>`}

      <div class="btn-row two" style="margin-top:18px">
        ${data.mistakes.length
          ? `<button class="btn btn-primary" type="button" data-action="retry-mistakes">🔁 Retry the misses</button>
             <button class="btn btn-blue" type="button" data-start="${data.deck}">Keep going</button>`
          : `<button class="btn btn-primary" type="button" data-start="${data.deck}">Keep going</button>`}
      </div>
      <button class="btn btn-ghost" type="button" data-nav="home" style="margin-top:10px">🏠 Home</button>

      ${data.newAchievements.length ? `<div class="badge-strip" style="justify-content:center;margin-top:18px">
        ${data.newAchievements.map((a) => `<span class="badge earned"><span class="emoji">${a.icon}</span>${escapeHtml(a.title)}</span>`).join("")}
      </div>` : ""}
    </div>
  `;

  refreshTop();
  showScreen("result");
  if (data.perfect) confetti(30);
  for (const achievement of data.newAchievements) toast(`Unlocked: ${achievement.title} ${achievement.icon}`, true);
}

// ---------------------------------------------------------------- writing
// Stroke paths come from KanjiVG (CC BY-SA 3.0, data/kanji-strokes.json), so
// order is real, not a guess. Font guide is only a fallback.
let strokeData = null;
const KANJI_CHARS = [...new Set(VOCAB.flatMap((item) => [...(item.kanji ?? "")]))]
  .filter((char) => /[\u4e00-\u9fff]/.test(char));

async function loadStrokeData() {
  if (strokeData) return strokeData;
  try {
    strokeData = await (await fetch("data/kanji-strokes.json")).json();
  } catch {
    strokeData = {};
  }
  return strokeData;
}

function traceList() {
  if (trace.script === "kanji") {
    return KANJI_CHARS.map((char) => {
      const word = VOCAB.find((item) => item.kanji?.includes(char));
      return {
        glyph: char,
        script: "kanji",
        romaji: word?.romaji ?? "",
        kana: word?.kana ?? "",
        en: word?.en ?? "",
      };
    });
  }
  const list = trace.script === "katakana" ? KATAKANA : HIRAGANA;
  return list;
}

function scaleStrokes(ctx, paths, size, color, lineWidth) {
  ctx.save();
  ctx.scale(size / 109, size / 109);
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  for (const d of paths) ctx.stroke(new Path2D(d));
  ctx.restore();
}

async function renderWriting() {
  const list = traceList();
  trace.index = Math.min(Math.max(0, trace.index), list.length - 1);
  const item = list[trace.index];
  const strokes = (await loadStrokeData())[item.glyph];
  const label = item.script === "kanji" ? "Kanji" : item.script === "katakana" ? "Katakana" : "Hiragana";

  screens.writing.innerHTML = `
    <div class="writing-wrap">
      <section class="card panel">
        <div class="panel-head">
          <h2>Writing pad</h2>
          <span>${label} · ${trace.index + 1}/${list.length}</span>
        </div>
        <div class="segmented" role="group" aria-label="Script">
          <button type="button" class="${trace.script === "hiragana" ? "is-on" : ""}" data-trace-script="hiragana">あ Hiragana</button>
          <button type="button" class="${trace.script === "katakana" ? "is-on" : ""}" data-trace-script="katakana">ア Katakana</button>
          <button type="button" class="${trace.script === "kanji" ? "is-on" : ""}" data-trace-script="kanji">漢 Kanji</button>
        </div>

        <div class="trace-main">
          <div class="trace-stage">
            <canvas id="trace-canvas" width="320" height="320" aria-label="Draw ${escapeHtml(item.glyph)}"></canvas>
          </div>
          <div class="trace-side">
            <button class="trace-target jp" type="button" data-testid="trace-glyph" data-lookup="${item.script === "kanji" ? `c:${escapeHtml(item.glyph)}` : `k:${escapeHtml(item.id)}`}" title="Tap for details">${escapeHtml(item.glyph)}</button>
            <p class="trace-romaji">${item.script === "kanji"
              ? `${escapeHtml(item.kana)} · ${escapeHtml(item.romaji)} · ${escapeHtml(item.en)}`
              : `${escapeHtml(item.romaji)} · row ${escapeHtml(item.row)}`}</p>
            <p class="trace-hint">${strokes
              ? `${strokes.paths.length} stroke${strokes.paths.length === 1 ? "" : "s"}. Trace the shape, then check; “Show order” replays it one stroke at a time.`
              : "Draw it with one finger, then check. Big strokes, don't trace inside the outline."}</p>
            <div class="trace-actions">
              <button class="btn btn-ghost btn-sm" type="button" data-action="trace-clear">Clear</button>
              <button class="btn btn-primary btn-sm" type="button" data-action="trace-check">Check</button>
              ${strokes ? '<button class="btn btn-blue btn-sm" type="button" data-action="trace-animate">✍️ Show order</button>' : ""}
            </div>
            <p id="trace-result" class="trace-result" role="status"></p>
            <div class="trace-nav">
              <button class="btn btn-ghost btn-sm" type="button" data-action="trace-prev">← Prev</button>
              <button class="btn btn-blue btn-sm" type="button" data-action="trace-next">Next →</button>
            </div>
          </div>
        </div>
      </section>
      <button class="btn btn-ghost" type="button" data-nav="home">🏠 Home</button>
    </div>
  `;
  showScreen("writing");
  setupTraceCanvas(item, strokes);
}

// ponytail: coverage scoring, not stroke-by-stroke grading. Shape and position
// are checked; order is shown, not enforced. Strict per-stroke grading needs
// per-stroke matching (and would punish a normal handwriting tremor).
function setupTraceCanvas(item, strokes) {
  const canvas = $("#trace-canvas");
  const ctx = canvas.getContext("2d");
  let drawing = false;

  const paintGuide = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (strokes) {
      scaleStrokes(ctx, strokes.paths, canvas.width, "rgba(44, 44, 60, 0.14)", 3.4);
    } else {
      ctx.save();
      ctx.fillStyle = "rgba(44, 44, 60, 0.13)";
      ctx.font = '230px "Noto Sans JP", "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(item.glyph, canvas.width / 2, canvas.height / 2 + 6);
      ctx.restore();
    }
    ctx.lineWidth = 16;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#2c2c3c";
  };
  paintGuide();

  const point = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  canvas.onpointerdown = (event) => {
    event.preventDefault();
    canvas.setPointerCapture(event.pointerId);
    drawing = true;
    const p = point(event);
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
  };
  canvas.onpointermove = (event) => {
    if (!drawing) return;
    event.preventDefault();
    const p = point(event);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
  };
  canvas.onpointerup = () => { drawing = false; };
  canvas.onpointercancel = () => { drawing = false; };

  canvas.dataset.glyph = item.glyph;
  canvas.dataset.itemId = item.id ?? "";
  canvas.checkInk = () => scoreTrace(canvas, item.glyph, strokes);
  canvas.clearInk = paintGuide;
  canvas.animateOrder = async () => {
    if (!strokes) return false;
    drawing = false;
    paintGuide();
    for (const d of strokes.paths) {
      scaleStrokes(ctx, [d], canvas.width, "#1cb0f6", 3.8);
      await new Promise((resolve) => setTimeout(resolve, 260));
    }
    ctx.strokeStyle = "#2c2c3c";
    return true;
  };
}

function glyphMask(glyph, width, height, alphaThreshold) {
  const off = document.createElement("canvas");
  off.width = width;
  off.height = height;
  const ctx = off.getContext("2d");
  ctx.font = '230px "Noto Sans JP", "Hiragino Kaku Gothic ProN", "Yu Gothic", sans-serif';
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#000";
  ctx.fillText(glyph, width / 2, height / 2 + 6);
  const data = ctx.getImageData(0, 0, width, height).data;
  const grid = new Uint8Array(width * height);
  for (let i = 0; i < grid.length; i += 1) grid[i] = data[i * 4 + 3] > alphaThreshold ? 1 : 0;
  return grid;
}

function strokeMask(paths, width, height) {
  const off = document.createElement("canvas");
  off.width = width;
  off.height = height;
  const ctx = off.getContext("2d");
  scaleStrokes(ctx, paths, width, "#000", 9);
  const data = ctx.getImageData(0, 0, width, height).data;
  const grid = new Uint8Array(width * height);
  for (let i = 0; i < grid.length; i += 1) grid[i] = data[i * 4 + 3] > 40 ? 1 : 0;
  return grid;
}

function cellGrid(mask, width, height, cells) {
  const size = width / cells;
  const out = new Set();
  for (let cy = 0; cy < cells; cy += 1) {
    for (let cx = 0; cx < cells; cx += 1) {
      const startX = Math.floor(cx * size);
      const startY = Math.floor(cy * size);
      let ink = 0;
      for (let y = startY; y < startY + size && y < height; y += 2) {
        for (let x = startX; x < startX + size && x < width; x += 2) {
          ink += mask[y * width + x];
        }
      }
      if (ink >= 3) out.add(cy * cells + cx);
    }
  }
  return out;
}

function scoreTrace(canvas, glyph, strokes) {
  const { width, height } = canvas;
  const cells = 32;
  const guideMask = strokes ? strokeMask(strokes.paths, width, height) : glyphMask(glyph, width, height, 40);
  const glyphGrid = cellGrid(guideMask, width, height, cells);
  const inkData = canvas.getContext("2d").getImageData(0, 0, width, height).data;
  const inkMask = new Uint8Array(width * height);
  for (let i = 0; i < inkMask.length; i += 1) inkMask[i] = inkData[i * 4 + 3] > 128 ? 1 : 0;
  const inkGrid = cellGrid(inkMask, width, height, cells);

  if (!inkGrid.size) return { ok: false, recall: 0, precision: 0, message: "Draw the shape first." };
  let covered = 0;
  for (const cell of inkGrid) if (glyphGrid.has(cell)) covered += 1;
  const recall = covered / Math.max(1, glyphGrid.size);
  const precision = covered / inkGrid.size;
  const ok = recall >= 0.45 && precision >= 0.45;
  return {
    ok,
    recall,
    precision,
    message: ok
      ? `Good shape — ${Math.round(recall * 100)}% of the strokes covered.`
      : recall < 0.45
        ? "You are missing part of the shape. Try again, a bit bigger."
        : "Some strokes land outside the shape. Follow the guide more closely.",
  };
}

// --------------------------------------------------------------- popovers
function popoverMarkup(info) {
  if (info.type === "kana") {
    const kana = info.item;
    return `<div class="jp-pop-head">
      <span class="jp jp-pop-glyph">${escapeHtml(kana.glyph)}</span>
      <div class="jp-pop-copy"><b>${escapeHtml(kana.romaji)}</b><span>${escapeHtml(kana.script)} · row ${escapeHtml(kana.row)}</span></div>
      ${speakButton(kana.glyph)}
    </div>`;
  }
  if (info.type === "word") {
    const word = info.item;
    return `<div class="jp-pop-head">
      <span class="jp jp-pop-glyph">${escapeHtml(word.written)}</span>
      <div class="jp-pop-copy"><b>${escapeHtml(word.en)}</b><span class="jp">${escapeHtml(word.kana)}</span> · ${escapeHtml(word.romaji)}</div>
      ${speakButton(word.kana)}
    </div>
    ${word.tip ? `<p class="jp-pop-tip">💡 ${escapeHtml(word.tip)}</p>` : ""}`;
  }
  return `<div class="jp-pop-head">
      <span class="jp jp-pop-glyph">${escapeHtml(info.char)}</span>
      <div class="jp-pop-copy"><b>kanji</b><span>words in your deck that use it</span></div>
    </div>
    <ul class="jp-pop-words">
      ${info.words.map((word) => `<li><span class="jp">${escapeHtml(word.written)}</span> <span class="jp">${escapeHtml(word.kana)}</span> · ${escapeHtml(word.romaji)} — ${escapeHtml(word.en)} ${speakButton(word.kana)}</li>`).join("")}
    </ul>`;
}

function showJpPopover(anchor, key) {
  const pop = $("#jp-pop");
  const info = lookupJapanese(key);
  if (!pop || !info) return;
  pop.innerHTML = `${popoverMarkup(info)}<button class="jp-pop-close" type="button" data-action="close-pop" aria-label="Close">✕</button>`;
  pop.hidden = false;
  const rect = anchor.getBoundingClientRect();
  const width = Math.min(320, window.innerWidth - 16);
  const left = Math.min(Math.max(8, rect.left), window.innerWidth - width - 8);
  pop.style.width = `${width}px`;
  pop.style.left = `${left}px`;
  pop.style.top = `${Math.min(window.innerHeight - 120, rect.bottom + 8)}px`;
}

function hideJpPopover() {
  const pop = $("#jp-pop");
  if (pop) pop.hidden = true;
}

// ------------------------------------------------------------------ reader
let readerIndex = 0;

function renderReader(index = readerIndex) {
  const state = store.getState();
  const knownOnly = state.settings.readerKnownOnly;
  const stats = PASSAGES.map((p) => {
    const words = passageWords(p);
    const known = words.filter((word) => (state.mastery[word.id]?.box ?? 0) >= 4).length;
    return { passage: p, words, known, ratio: words.length ? known / words.length : 0 };
  });
  const visible = knownOnly ? stats.filter((entry) => entry.ratio >= 0.6) : stats;
  if (!visible.length) {
    screens.reader.innerHTML = `
      <div class="reader-wrap">
        <section class="card panel">
          <div class="panel-head"><h2>Reading</h2><span>${PASSAGES.length} passages</span></div>
          <p class="lead">No passage is readable yet: you need about 60% of its words in box 4 or higher. Keep going with kana and the word decks.</p>
          <button class="btn btn-primary" type="button" data-action="reader-show-all">Show all passages</button>
        </section>
        <button class="btn btn-ghost" type="button" data-nav="home">🏠 Home</button>
      </div>`;
    showScreen("reader");
    return;
  }
  const entry = visible.find((candidate) => candidate.passage.id === PASSAGES[index]?.id) ?? visible[0];
  readerIndex = PASSAGES.indexOf(entry.passage);
  const passage = entry.passage;
  const words = entry.words;
  const known = entry.known;
  screens.reader.innerHTML = `
    <div class="reader-wrap">
      <div class="reader-tools">
        <button class="btn btn-ghost btn-sm reader-filter" type="button" data-action="toggle-reader-known" aria-pressed="${knownOnly}">
          ${knownOnly ? "✓ " : ""}Only passages I can mostly read (60%+)
        </button>
        <button class="btn btn-ghost btn-sm" type="button" data-action="toggle-romaji" aria-pressed="false">Show rōmaji</button>
      </div>
      <div class="segmented reader-tabs" role="group" aria-label="Passages">
        ${visible.map(({ passage: p }) => `<button type="button" class="${PASSAGES.indexOf(p) === readerIndex ? "is-on" : ""}" data-passage="${PASSAGES.indexOf(p)}">${escapeHtml(p.title)}${state.reader[p.id] ? " ✓" : ""}</button>`).join("")}
      </div>
      <section class="card panel">
        <div class="panel-head">
          <h2>${escapeHtml(passage.title)}</h2>
          <span>${escapeHtml(passage.level)}</span>
        </div>
        <p class="reader-meter" data-testid="reader-meter">
          You know <b>${known}</b> of <b>${words.length}</b> words here.
          ${known === words.length && words.length ? "This passage is fully within your deck." : "Tap a line for the meaning of the rest."}
        </p>
        <ul class="reader-lines">
          ${passage.sentences.map((sentence, i) => {
            const sentenceWords = passageWords({ sentences: [sentence] }).slice(0, 6);
            return `
            <li>
              <button class="reader-line" type="button" data-line="${i}" aria-expanded="false">
                <span class="reader-jp jp" data-testid="reader-jp">${escapeHtml(sentence.jp)}</span>
                <span class="reader-kana jp">${escapeHtml(sentence.kana)}</span>
                <span class="reader-romaji">${escapeHtml(sentence.romaji ?? "")}</span>
              </button>
              ${sentenceWords.length ? `<div class="word-chips">
                ${sentenceWords.map((word) => `<button class="word-chip jp" type="button" data-lookup="v:${escapeHtml(word.id)}" title="Tap for the meaning">${escapeHtml(word.written)}</button>`).join("")}
              </div>` : ""}
              <p class="reader-en" hidden>${escapeHtml(sentence.en)}</p>
              ${speakButton(sentence.kana, "Listen to the sentence")}
            </li>`;
          }).join("")}
        </ul>
        <p class="lead">Tap a line for the meaning. Read it aloud with the speaker, then move on.</p>
        <button class="btn btn-primary" type="button" data-action="reader-done">
          ${state.reader[passage.id] ? "Read again" : "I read this passage"}
        </button>
      </section>
      <button class="btn btn-ghost" type="button" data-nav="home">🏠 Home</button>
    </div>
  `;
  showScreen("reader");
}

// ---------------------------------------------------------------- glossary
let glossaryDomain = "all";

function renderGlossary(query = "") {
  const state = store.getState();
  const rows = VOCAB.filter((item) => glossaryDomain === "all" || item.domain === glossaryDomain);
  screens.glossary.innerHTML = `
    <div class="glossary-wrap">
      <section class="card panel">
        <div class="panel-head"><h2>Word list</h2><span>${VOCAB.length} words</span></div>
        <input id="glossary-search" class="answer-input" type="search" placeholder="Search in English, romaji or kana…" value="${escapeHtml(query)}" autocomplete="off" aria-label="Search words" />
        <div class="segmented glossary-domains" role="group" aria-label="Filter by topic">
          <button type="button" class="${glossaryDomain === "all" ? "is-on" : ""}" data-domain="all">All</button>
          ${DOMAINS.map((d) => `<button type="button" class="${glossaryDomain === d.id ? "is-on" : ""}" data-domain="${d.id}">${d.icon} ${escapeHtml(d.label)}</button>`).join("")}
        </div>
        <ul class="glossary-list">
          ${rows.map((item) => {
            const box = state.mastery[item.id]?.box ?? 0;
            return `<li class="glossary-row" data-search="${escapeHtml([item.written, item.kana, item.romaji, item.en].join(" ").toLowerCase())}">
              <button class="glossary-jp jp" type="button" data-lookup="v:${escapeHtml(item.id)}" title="Tap for details">${escapeHtml(item.written)}</button>
              <span class="glossary-copy">
                <b>${escapeHtml(item.en)}</b>
                <span class="jp">${escapeHtml(item.kana)}</span> · ${escapeHtml(item.romaji)}
              </span>
              <span class="glossary-box${box >= 4 ? " is-known" : ""}" title="${box >= 4 ? "Mastered" : `Box ${box} of 5`}">${box >= 4 ? "✓" : box}</span>
              ${speakButton(item.kana)}
            </li>`;
          }).join("")}
        </ul>
        <p id="glossary-empty" class="lead" hidden>Nothing matches that search.</p>
      </section>
      <button class="btn btn-ghost" type="button" data-nav="home">🏠 Home</button>
    </div>
  `;
  showScreen("glossary");
  filterGlossary(query);
}

function filterGlossary(query) {
  const needle = String(query ?? "").trim().toLowerCase();
  let visible = 0;
  screens.glossary.querySelectorAll(".glossary-row").forEach((row) => {
    const match = !needle || (row.dataset.search ?? "").includes(needle);
    row.hidden = !match;
    if (match) visible += 1;
  });
  const empty = $("#glossary-empty");
  if (empty) empty.hidden = visible > 0;
}

// ------------------------------------------------------------------- stats
function renderStats() {
  const state = store.getState();
  const level = levelInfo(state.xp);
  const accuracy = state.totals.answered
    ? Math.round((state.totals.correct / state.totals.answered) * 100)
    : 0;
  const rows = [
    { label: "Hiragana", items: HIRAGANA },
    { label: "Katakana", items: KATAKANA },
    ...DOMAINS.map((d) => ({ label: d.label, items: VOCAB.filter((v) => v.domain === d.id) })),
  ];

  screens.stats.innerHTML = `
    <div class="stats-wrap">
      <section class="card stats-head">
        <h1>Progress</h1>
        <p>Level ${level.level} · ${escapeHtml(level.title)}</p>
        <div class="level-row" style="margin-top:16px;text-align:left">
          <div class="level-ring" style="--value:${Math.round(level.progress * 100)}">
            <div><b>${level.level}</b><small>level</small></div>
          </div>
          <div class="level-copy">
            <strong>${state.xp} XP</strong>
            <span>${level.next ? `${level.toNext} XP to level ${level.level + 1}` : "Top level reached"}</span>
            <div class="bar"><i style="width:${Math.round(level.progress * 100)}%"></i></div>
          </div>
        </div>
        <div class="stat-grid">
          <div class="stat"><b>${state.streak.count}</b><span>day streak</span></div>
          <div class="stat"><b>${accuracy}%</b><span>accuracy</span></div>
          <div class="stat"><b>${masteredIds(state).length}</b><span>mastered</span></div>
          <div class="stat"><b>${Object.keys(state.reader).length}/${PASSAGES.length}</b><span>passages read</span></div>
        </div>
      </section>

      <section class="card panel">
        <div class="panel-head"><h2>What you know</h2><span>box 4 or higher</span></div>
        ${rows.map((row) => {
          const progress = deckProgress(row.items);
          return `<div class="continent-row">
            <span>${escapeHtml(row.label)}</span>
            <div class="mini-bar"><i style="width:${progress.pct}%"></i></div>
            <span>${progress.mastered}/${progress.total}</span>
          </div>`;
        }).join("")}
      </section>

      <section class="card panel">
        <div class="panel-head"><h2>Badges</h2><span>${Object.keys(state.achievements).length}/${ACHIEVEMENTS.length}</span></div>
        <div class="achievement-grid">
          ${ACHIEVEMENTS.map((a) => `<div class="achievement${state.achievements[a.id] ? " earned" : ""}">
            <span class="emoji" aria-hidden="true">${a.icon}</span>
            <div><strong>${escapeHtml(a.title)}</strong><span>${escapeHtml(a.desc)}</span></div>
          </div>`).join("")}
        </div>
      </section>

      <section class="card panel">
        <div class="panel-head"><h2>Settings</h2></div>
        <div class="setting-row">
          <div><strong>Sound effects</strong><p>A tiny beep on each answer</p></div>
          <button class="switch" type="button" role="switch" aria-checked="${soundOn}" aria-label="Sound effects" data-action="toggle-sound"></button>
        </div>
        <div class="setting-row">
          <div><strong>Start over</strong><p>Erases XP, badges and repetitions</p></div>
          <button class="btn btn-danger btn-sm" type="button" data-action="reset">Reset</button>
        </div>
      </section>

      <button class="btn btn-ghost" type="button" data-nav="home">🏠 Home</button>
      <p style="text-align:center;font-size:12px;color:var(--muted);font-weight:700">Everything is stored in this browser only.</p>
    </div>
  `;
  refreshTop();
  showScreen("stats");
}

// ------------------------------------------------------------ interactions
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
    else if (nav.dataset.nav === "writing") renderWriting();
    else if (nav.dataset.nav === "reader") renderReader();
    else if (nav.dataset.nav === "glossary") renderGlossary();
    else renderHome();
    return;
  }

  const start = event.target.closest("[data-start]");
  if (start) {
    startSession(start.dataset.start);
    return;
  }

  const script = event.target.closest("[data-trace-script]")?.dataset.traceScript;
  if (script) {
    trace = { script, index: 0 };
    renderWriting();
    return;
  }

  const choice = event.target.closest("[data-choice]");
  if (choice) {
    checkCurrentAnswer(choice.dataset.choice);
    return;
  }

  const lookup = event.target.closest("[data-lookup]");
  if (lookup) {
    event.preventDefault();
    showJpPopover(lookup, lookup.dataset.lookup);
    return;
  }

  if (event.target.closest("#jp-pop")) return;
  hideJpPopover();

  const chunk = event.target.closest("[data-chunk]");
  if (chunk && session) {
    session.chosen.push(Number(chunk.dataset.chunk));
    renderSlots();
    return;
  }

  const slot = event.target.closest("[data-slot]");
  if (slot && session) {
    session.chosen.splice(Number(slot.dataset.slot), 1);
    renderSlots();
    return;
  }

  const passage = event.target.closest("[data-passage]");
  if (passage) {
    renderReader(Number(passage.dataset.passage));
    return;
  }

  const line = event.target.closest("[data-line]");
  if (line) {
    const meaning = line.parentElement.querySelector(".reader-en");
    if (meaning) {
      meaning.hidden = !meaning.hidden;
      line.setAttribute("aria-expanded", String(!meaning.hidden));
    }
    return;
  }

  const domain = event.target.closest("[data-domain]");
  if (domain) {
    glossaryDomain = domain.dataset.domain;
    renderGlossary($("#glossary-search")?.value ?? "");
    return;
  }

  const insert = event.target.closest("[data-insert]");
  if (insert) {
    const input = $("#answer-input");
    if (input) insertAtCursor(input, insert.dataset.insert);
    return;
  }

  const action = event.target.closest("[data-action]")?.dataset.action;
  if (!action) return;

  if (action === "toggle-kana-pad") {
    const pad = $("#kana-pad");
    if (!pad) return;
    pad.hidden = !pad.hidden;
    event.target.closest("[data-action]").setAttribute("aria-expanded", String(!pad.hidden));
    return;
  }

  if (action === "kana-backspace") {
    const input = $("#answer-input");
    if (!input) return;
    const caret = input.selectionStart ?? input.value.length;
    if (caret === 0) return;
    input.value = input.value.slice(0, caret - 1) + input.value.slice(input.selectionEnd ?? caret);
    input.focus();
    input.setSelectionRange(caret - 1, caret - 1);
    return;
  }

  if (action === "toggle-kana-input") {
    const on = !store.getState().settings.kanaInput;
    store.setKanaInput(on);
    const button = event.target.closest("[data-action]");
    button.setAttribute("aria-pressed", String(on));
    button.textContent = `A→あ ${on ? "on" : "off"}`;
    return;
  }

  if (action === "check-order") {
    if (!session?.chosen?.length) return;
    checkCurrentAnswer(session.chosen.map((index) => session.questions[session.index].options[index]).join(""));
    return;
  }

  if (action === "hint") {
    const q = session?.questions[session.index];
    if (!q) return;
    const node = $("#hint-text");
    node.textContent = q.hint || "Try the first sound, then the rest.";
    node.hidden = false;
    return;
  }

  if (action === "listen") {
    const q = session?.questions[session.index];
    if (q) speak(q.speak);
    return;
  }

  if (action === "next") {
    nextQuestion();
    return;
  }

  if (action === "quit") {
    if (session?.results.length && !window.confirm("Leave? This session will not be saved.")) return;
    session = null;
    renderHome();
    return;
  }

  if (action === "retry-mistakes") {
    const ids = [...new Set(lastMistakes.map((m) => m.itemId))];
    const items = deckItems("all").filter((item) => ids.includes(item.id));
    session = {
      deck: "mistakes",
      questions: buildSession({ items, size: items.length, mastery: store.getState().mastery, withAudio: canSpeakJapanese() }),
      index: 0,
      results: [],
      hearts: MAX_HEARTS,
      correctStreak: 0,
      levelBefore: levelInfo(store.getState().xp).level,
    };
    renderQuestion();
    return;
  }

  if (action === "trace-clear") {
    $("#trace-canvas")?.clearInk();
    $("#trace-result").textContent = "";
    return;
  }

  if (action === "trace-check") {
    const canvas = $("#trace-canvas");
    const result = canvas?.checkInk?.();
    const node = $("#trace-result");
    if (!result || !node) return;
    node.textContent = result.message;
    node.className = `trace-result ${result.ok ? "is-ok" : "is-ko"}`;
    if (result.ok) {
      playTone(true);
      confetti(6);
      const itemId = canvas.dataset.itemId;
      if (itemId) store.recordAnswer({ itemId, ok: true });
    }
    return;
  }

  if (action === "close-pop") {
    hideJpPopover();
    return;
  }

  if (action === "toggle-romaji") {
    const wrap = screens.reader.querySelector(".reader-wrap");
    const on = !wrap.classList.contains("show-romaji");
    wrap.classList.toggle("show-romaji", on);
    event.target.closest("[data-action]").setAttribute("aria-pressed", String(on));
    return;
  }

  if (action === "order-romaji") {
    const node = $("#phrase-build [data-testid=order-romaji]");
    if (!node) return;
    node.hidden = !node.hidden;
    event.target.closest("[data-action]").setAttribute("aria-pressed", String(!node.hidden));
    return;
  }

  if (action === "toggle-reader-known") {
    store.setReaderKnownOnly(!store.getState().settings.readerKnownOnly);
    renderReader(0);
    return;
  }

  if (action === "reader-show-all") {
    store.setReaderKnownOnly(false);
    renderReader(0);
    return;
  }

  if (action === "reader-done") {
    store.markPassageRead(PASSAGES[readerIndex].id);
    toast("Passage marked as read ✓", true);
    renderReader(readerIndex);
    return;
  }

  if (action === "trace-animate") {
    const canvas = $("#trace-canvas");
    canvas?.animateOrder?.();
    $("#trace-result").textContent = "Stroke order: one stroke at a time.";
    return;
  }

  if (action === "trace-next" || action === "trace-prev") {
    const list = traceList();
    const step = action === "trace-next" ? 1 : -1;
    trace.index = (trace.index + step + list.length) % list.length;
    renderWriting();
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
    if (!window.confirm("Erase all progress? This cannot be undone.")) return;
    store.reset();
    soundOn = store.getState().settings.sound;
    toast("Progress erased. Fresh start!");
    renderHome();
  }
});

document.addEventListener("input", (event) => {
  if (event.target.id === "glossary-search") {
    filterGlossary(event.target.value);
    return;
  }
  if (event.target.id !== "answer-input") return;
  const question = session?.questions[session.index];
  if (!question || question.answerType !== "kana" || !store.getState().settings.kanaInput) return;
  const input = event.target;
  const before = input.value;
  const after = convertLiveRomaji(before);
  if (after === before) return;
  const caret = input.selectionStart ?? before.length;
  input.value = after;
  const position = Math.max(0, caret + after.length - before.length);
  input.setSelectionRange(position, position);
});

// Leaving the field commits a pending "n" so the learner sees ん, not n.
document.addEventListener("focusout", (event) => {
  if (event.target.id !== "answer-input") return;
  const question = session?.questions[session.index];
  if (!question || question.answerType !== "kana") return;
  const input = event.target;
  input.value = finalizeKana(input.value);
});

document.addEventListener("submit", (event) => {
  if (event.target.id !== "answer-form") return;
  event.preventDefault();
  checkCurrentAnswer($("#answer-input")?.value ?? "");
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") hideJpPopover();
});

// Installable + offline: the service worker precaches the app and its data.
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js", { scope: "./" }).catch(() => {
      // Offline support is a bonus; the app still runs online without it.
    });
  });
}

renderHome();
$("#app-version").textContent = `v${APP_VERSION}`;
