import { test, expect } from "@playwright/test";
import { COUNTRIES, COUNTRY_BY_ID, STUDY_LIST_COUNTRIES } from "../../js/data.js";
import { SCHOOL_WORDS, SCHOOL_BY_ID } from "../../js/school.js";
import { EXERCISE_BY_ID } from "../../js/engine.js";

async function openApp(page) {
  await page.goto("/index.html");
  await expect(page.locator("#screen-home")).toBeVisible();
}

async function readQuestion(page) {
  const card = page.getByTestId("prompt-card");
  await expect(card).toBeVisible();
  const countryId = await card.getAttribute("data-country");
  const exerciseId = await card.getAttribute("data-exercise");
  const country = COUNTRY_BY_ID[countryId] ?? SCHOOL_BY_ID[countryId];
  const exercise = EXERCISE_BY_ID[exerciseId];
  return {
    countryId,
    exerciseId,
    answerType: exercise.answerType,
    answerLanguage: exercise.answerLanguage,
    question: exercise.question,
    answers: exercise.answers(country),
    prompt: exercise.prompt(country),
  };
}

async function expectInstruction(page, question) {
  await expect(page.getByTestId("question-kind")).toHaveText(question.answerType);
  await expect(page.getByTestId("question-language")).toHaveText(`Risposta in ${question.answerLanguage}`);
  await expect(page.locator(".question")).toContainText(question.question);
}

async function answerWith(page, value) {
  await page.getByTestId("answer").fill(value);
  await page.getByTestId("check").click();
  await expect(page.getByTestId("feedback")).toBeVisible();
}

test("home, suggerimento e risposta corretta", async ({ page }) => {
  await openApp(page);
  await expect(page.locator("h1")).toContainText("nazionalità");
  await expect(page.locator("#app-version")).toHaveText("v1.2.0");
  await expect(page.locator('link[href^="css/styles.css"]')).toHaveAttribute("href", /\?v=1\.2\.0$/);
  await expect(page.locator('script[type="module"]')).toHaveAttribute("src", /\?v=1\.2\.0$/);

  await page.getByRole("button", { name: /Nuova sfida/i }).click();
  await expect(page.getByTestId("quiz-mode")).toContainText("Misto");
  await expect(page.getByTestId("prompt")).toBeVisible();
  const question = await readQuestion(page);
  await expectInstruction(page, question);

  await page.getByRole("button", { name: /Suggerimento/i }).click();
  await expect(page.getByTestId("hint")).toBeVisible();
  await expect(page.getByTestId("hint")).toContainText("Inizia con");

  await page.getByTestId("answer").fill(question.answers[0]);
  await page.getByTestId("answer").press("Enter");

  const feedback = page.getByTestId("feedback");
  await expect(feedback).toContainText("Risposta giusta");
  await expect(feedback).toContainText("XP");
  await expect(feedback).toContainText("Ricorda");
  // Dopo il controllo il form sparisce: niente doppio invio.
  await expect(page.getByTestId("answer")).toBeHidden();
  await expect(page.getByTestId("check")).toBeHidden();

  // Invio sulla risposta giusta porta alla domanda successiva.
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("prompt")).toBeVisible();
});

test("una risposta sbagliata mostra la correzione, il consiglio e toglie una vita", async ({ page }) => {
  await openApp(page);
  await page.locator('[data-start="paesi"]').click();

  const question = await readQuestion(page);
  expect(question.exerciseId).toBe("paese_it_en");
  await answerWith(page, "risposta-sbagliata");

  const feedback = page.getByTestId("feedback");
  await expect(feedback).toContainText("La risposta giusta era");
  await expect(feedback).toContainText(question.answers[0]);
  await expect(feedback).toContainText("Ricorda");
  await expect(page.locator(".hearts .lost")).toHaveCount(1);
  await expect(page.getByTestId("hearts")).toHaveAttribute("aria-label", "2 vite su 3");

  // La spiegazione distingue sempre il paese dalla nazionalità.
  const country = COUNTRY_BY_ID[question.countryId];
  const explain = page.getByTestId("explain");
  await expect(explain).toContainText("Paese");
  await expect(explain).toContainText("Nazionalità");
  await expect(explain).toContainText(country.en);
  await expect(explain).toContainText(country.natEn);
  await expect(page.getByTestId("explain-note")).toContainText(`${country.natEn}» è la nazionalità: la parola per una persona che viene da lì.`);
});

test("una risposta inglese minuscola è errata e spiega la regola delle maiuscole", async ({ page }) => {
  await openApp(page);
  await page.locator('[data-start="paesi"]').click();
  const question = await readQuestion(page);

  await answerWith(page, question.answers[0].toLowerCase());

  await expect(page.getByTestId("feedback")).toContainText("La risposta giusta era");
  await expect(page.getByTestId("capitalization-tip")).toContainText("in inglese i nomi dei paesi e le nazionalità si scrivono con la maiuscola");
  await expect(page.getByTestId("hearts")).toHaveAttribute("aria-label", "2 vite su 3");
});

test("dieci risposte giuste, XP, trofeo e persistenza dopo il reload", async ({ page }) => {
  await openApp(page);
  await page.getByRole("button", { name: /Nuova sfida/i }).click();

  for (let i = 0; i < 10; i += 1) {
    const question = await readQuestion(page);
    await answerWith(page, question.answers[0]);
    await page.getByTestId("next").click();
  }

  await expect(page.getByTestId("score")).toBeVisible();
  await expect(page.getByTestId("score")).toContainText("10 su 10");
  await expect(page.getByTestId("xp-gained")).toContainText("165 XP");

  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("nazioni-quest:v4")));
  expect(saved.xp).toBe(165);
  expect(saved.totals.lessons).toBe(1);
  expect(saved.totals.perfectLessons).toBe(1);
  expect(saved.achievements.perfetto).toBeTruthy();
  expect(saved.streak.count).toBe(1);

  await page.reload();
  await expect(page.locator("#stat-xp")).toHaveText("165");
  await expect(page.locator("#stat-streak")).toHaveText("1");
  await expect(page.locator("#screen-home")).toBeVisible();
});

test("le tre modalità partono con la domanda giusta", async ({ page }) => {
  await openApp(page);

  for (const mode of ["paesi", "nazionalita", "ripasso"]) {
    await page.locator(`[data-start="${mode}"]`).click();
    await expect(page.getByTestId("prompt")).toBeVisible();
    await expect(page.getByTestId("quiz-mode")).toContainText({ paesi: "Paesi", nazionalita: "Nazionalità", ripasso: "Ripasso" }[mode]);
    await expect(page.locator(".question")).toHaveCSS("text-align", "center");
    const question = await readQuestion(page);
    await expectInstruction(page, question);
    if (mode === "paesi") expect(question.exerciseId).toBe("paese_it_en");
    if (mode === "nazionalita") expect(["nazionalita_it_en", "paese_en_nazionalita", "nazionalita_en_it"]).toContain(question.exerciseId);

    // Il pulsante di pronuncia compare solo se il prompt è già in inglese.
    const lang = await page.getByTestId("prompt-card").getAttribute("data-prompt-lang");
    await expect(page.getByTestId("prompt-card").locator(".speak-btn")).toHaveCount(lang === "en" ? 1 : 0);

    await page.getByRole("button", { name: /Esci dalla lezione/i }).click();
    await expect(page.locator("#screen-home")).toBeVisible();
  }
});

test("il quiz su misura rispetta aree, quantità e argomento scelti", async ({ page }) => {
  await openApp(page);
  await page.getByRole("button", { name: /Su misura/i }).click();
  await expect(page.locator("#custom-size")).toHaveValue("10");
  await expect(page.locator("#custom-size")).toHaveAttribute("max", String(COUNTRIES.length));
  for (const continent of ["Europa", "America", "Asia", "Africa"]) {
    await page.getByLabel(continent).uncheck();
  }
  await expect(page.locator("#custom-size")).toHaveAttribute("max", "6");
  await page.locator('[name="custom-kind"][value="paesi"]').check();
  await page.locator("#custom-size").fill("3");
  await page.getByTestId("custom-start").click();
  await page.getByTestId("quiz-mode").click();
  await expect(page.getByTestId("quiz-pool-list").locator("li")).toHaveCount(6);
  await expect(page.getByTestId("quiz-pool-list")).toContainText("Nuova Zelanda");
  await page.getByTestId("quiz-mode").click();

  const countryIds = [];
  for (let i = 0; i < 3; i += 1) {
    const question = await readQuestion(page);
    countryIds.push(question.countryId);
    expect(question.exerciseId).toBe("paese_it_en");
    expect(COUNTRY_BY_ID[question.countryId].continent).toBe("Oceania");
    await answerWith(page, question.answers[0]);
    await page.getByTestId("next").click();
  }

  expect(new Set(countryIds).size).toBe(3);
  await expect(page.getByTestId("score")).toContainText("3 su 3");

  await page.getByRole("button", { name: "🏠 Torna alla home", exact: true }).click();
  await page.reload();
  await openApp(page);
  await page.getByRole("button", { name: /Su misura/i }).click();
  await expect(page.getByLabel("Oceania")).toBeChecked();
  await expect(page.getByLabel("Europa")).not.toBeChecked();
  await expect(page.locator('[name="custom-kind"][value="paesi"]')).toBeChecked();
  await expect(page.locator("#custom-size")).toHaveValue("3");
});

test("il quiz su misura può usare solo la lista della verifica", async ({ page }) => {
  await openApp(page);
  await page.getByRole("button", { name: /Su misura/i }).click();
  await page.getByLabel("Lista della verifica").check();
  await expect(page.locator("#custom-size")).toHaveAttribute("max", "51");
  await expect(page.locator("#custom-continents")).toBeHidden();
  await page.locator('[name="custom-kind"][value="paesi"]').check();
  await page.locator("#custom-size").fill("2");
  await page.getByTestId("custom-start").click();
  await expect(page.getByTestId("quiz-mode")).toContainText("Paesi · Lista della verifica");
  await page.getByTestId("quiz-mode").click();
  await expect(page.getByTestId("quiz-pool-list").locator("li")).toHaveCount(51);
  await expect(page.getByTestId("quiz-pool-list")).toContainText("Gran Bretagna");
  await expect(page.getByTestId("quiz-pool-list")).toContainText("Nuova Zelanda");
  await page.getByTestId("quiz-mode").click();

  for (let i = 0; i < 2; i += 1) {
    const question = await readQuestion(page);
    expect(STUDY_LIST_COUNTRIES.some((country) => country.id === question.countryId)).toBe(true);
    expect(question.exerciseId).toBe("paese_it_en");
    await answerWith(page, question.answers[0]);
    await page.getByTestId("next").click();
  }

  await page.getByRole("button", { name: "🏠 Torna alla home", exact: true }).click();
  await page.reload();
  await page.getByRole("button", { name: /Su misura/i }).click();
  await expect(page.getByLabel("Lista della verifica")).toBeChecked();
  await expect(page.locator("#custom-size")).toHaveValue("2");
});

test("il quiz su misura permette più di dieci domande", async ({ page }) => {
  await openApp(page);
  await page.getByRole("button", { name: /Su misura/i }).click();
  for (const continent of ["Europa", "America", "Africa", "Oceania"]) {
    await page.getByLabel(continent).uncheck();
  }
  const asiaCountries = COUNTRIES.filter((country) => country.continent === "Asia").length;
  expect(asiaCountries).toBeGreaterThan(11);
  await page.locator("#custom-size").fill("11");
  await page.getByTestId("custom-start").click();

  await expect(page.locator(".question-step")).toHaveText("1/11");
  await page.getByRole("button", { name: "Esci dalla lezione" }).click();
  await expect(page.locator("#screen-home")).toBeVisible();
});

test("la partita semplice usa solo la lista della verifica", async ({ page }) => {
  await openApp(page);
  await page.locator('[data-start="lista-verifica"]').click();
  await expect(page.getByTestId("quiz-mode")).toContainText("Lista della verifica");
  await page.getByTestId("quiz-mode").click();
  await expect(page.getByTestId("quiz-pool-list").locator("li")).toHaveCount(51);
  await expect(page.getByTestId("quiz-pool-list")).toContainText("Inghilterra");
  const italianNames = await page.getByTestId("quiz-pool-list").locator("li").evaluateAll((items) => items.map((item) => item.dataset.poolName));
  expect(italianNames).toEqual([...italianNames].sort((a, b) => a.localeCompare(b, "it")));
  await page.getByTestId("quiz-mode").click();

  for (let i = 0; i < 10; i += 1) {
    const question = await readQuestion(page);
    expect(STUDY_LIST_COUNTRIES.some((country) => country.id === question.countryId)).toBe(true);
    expect(["paese_it_en", "nazionalita_it_en", "paese_en_nazionalita", "nazionalita_en_it"]).toContain(question.exerciseId);
    await answerWith(page, question.answers[0]);
    await page.getByTestId("next").click();
  }

  await expect(page.getByTestId("score")).toContainText("10 su 10");
});

test("Nuova sfida ripete la modalità Lista della verifica dopo una sconfitta", async ({ page }) => {
  await openApp(page);
  await page.locator('[data-start="lista-verifica"]').click();

  for (let i = 0; i < 3; i += 1) {
    await answerWith(page, "risposta sbagliata");
    await page.getByTestId("next").click();
  }

  await expect(page.getByTestId("score")).toBeVisible();
  await page.getByRole("button", { name: "🎲 Nuova sfida" }).click();
  const question = await readQuestion(page);
  expect(STUDY_LIST_COUNTRIES.some((country) => country.id === question.countryId)).toBe(true);
  expect(["paese_it_en", "nazionalita_it_en", "paese_en_nazionalita", "nazionalita_en_it"]).toContain(question.exerciseId);
  await expect(page.locator(".question-step")).toHaveText("1/10");
});

test("la modalità oggetti chiede in inglese le parole della scheda", async ({ page }) => {
  await openApp(page);
  const list = page.getByTestId("word-list");
  await expect(list).toContainText(`${SCHOOL_WORDS.length} parole della verifica`);
  await expect(list.locator("li")).toHaveCount(SCHOOL_WORDS.length);
  await expect(list.locator("li").first()).toHaveText("Cartellone");
  await expect(list).not.toContainText("Poster");

  await page.locator('[data-start="oggetti"]').click();
  await expect(page.getByTestId("quiz-mode")).toContainText("Oggetti di scuola");
  await page.getByTestId("quiz-mode").click();
  await expect(page.getByTestId("quiz-pool-list").locator("li")).toHaveCount(SCHOOL_WORDS.length);
  await expect(page.getByTestId("quiz-pool-list")).toContainText("Cartellone");
  await page.getByTestId("quiz-mode").click();

  const question = await readQuestion(page);
  expect(question.exerciseId).toBe("oggetto_it_en");
  const word = SCHOOL_BY_ID[question.countryId];
  expect(word).toBeTruthy();
  expect(question.prompt).toBe(word.it);
  await expect(page.getByTestId("question-language")).toHaveText("Risposta in inglese");
  await expect(page.getByTestId("prompt-card")).toHaveAttribute("data-prompt-lang", "it");
  await expect(page.getByTestId("prompt-card").locator(".speak-btn")).toHaveCount(0);

  await answerWith(page, word.en);
  await expect(page.getByTestId("feedback")).toContainText("Risposta giusta");
  await expect(page.getByTestId("explain")).toContainText(word.en);
  await expect(page.getByTestId("explain-note")).toContainText(`«${word.en}» è la parola inglese per «${word.it}».`);

  await page.getByTestId("next").click();
  const answer = await readQuestion(page);
  await answerWith(page, SCHOOL_BY_ID[answer.countryId].en.toLowerCase());
  await expect(page.getByTestId("capitalization-tip")).toContainText("la parola inizia con la maiuscola");
  await expect(page.getByTestId("hearts")).toHaveAttribute("aria-label", "2 vite su 3");
});

test("la modalità misto verifica unisce paesi della scheda e oggetti", async ({ page }) => {
  await openApp(page);
  await page.locator('[data-start="misto-verifica"]').click();
  await expect(page.getByTestId("quiz-mode")).toContainText("Misto verifica");
  await page.getByTestId("quiz-mode").click();
  await expect(page.getByTestId("quiz-pool-list").locator("li")).toHaveCount(STUDY_LIST_COUNTRIES.length + SCHOOL_WORDS.length);
  await expect(page.getByTestId("quiz-pool-list")).toContainText("Cartellone");
  await expect(page.getByTestId("quiz-pool-list")).toContainText("Gran Bretagna");
  await page.getByTestId("quiz-mode").click();

  for (let i = 0; i < 10; i += 1) {
    const question = await readQuestion(page);
    const isWord = Boolean(SCHOOL_BY_ID[question.countryId]);
    if (isWord) {
      expect(SCHOOL_WORDS.some((word) => word.id === question.countryId)).toBe(true);
      expect(question.exerciseId).toBe("oggetto_it_en");
    } else {
      expect(STUDY_LIST_COUNTRIES.some((country) => country.id === question.countryId)).toBe(true);
      expect(["paese_it_en", "nazionalita_it_en", "paese_en_nazionalita", "nazionalita_en_it"]).toContain(question.exerciseId);
    }
    await answerWith(page, question.answers[0]);
    await page.getByTestId("next").click();
  }

  await expect(page.getByTestId("score")).toContainText("10 su 10");
  await page.getByRole("button", { name: "🏠 Torna alla home", exact: true }).click();
  await expect(page.locator(".hero-replay-note")).toContainText("Misto verifica · 131 voci · 10 domande");
});

test("la home ripropone dopo il reload l'ultima modalità usata", async ({ page }) => {
  await openApp(page);
  await page.locator('[data-start="lista-verifica"]').click();
  await page.getByRole("button", { name: "Esci dalla lezione" }).click();
  await page.reload();
  await expect(page.locator(".hero-replay-note")).toContainText("Lista della verifica · 51 paesi · 10 domande");
  await page.getByRole("button", { name: /Nuova sfida/i }).click();

  const question = await readQuestion(page);
  expect(STUDY_LIST_COUNTRIES.some((country) => country.id === question.countryId)).toBe(true);
});

test("il pulsante di pronuncia legge la parola inglese", async ({ page }) => {
  await page.addInitScript(() => {
    window.__spoken = [];
    const fake = {
      getVoices: () => [{ name: "Test English", lang: "en-GB" }],
      speak: (utterance) => window.__spoken.push({ text: utterance.text, lang: utterance.lang }),
      cancel: () => {},
    };
    Object.defineProperty(window, "speechSynthesis", { value: fake, configurable: true });
    Object.defineProperty(window, "SpeechSynthesisUtterance", {
      value: class {
        constructor(text) {
          this.text = text;
        }
      },
      configurable: true,
    });
  });

  await openApp(page);
  await page.locator('[data-start="paesi"]').click();
  const question = await readQuestion(page);
  await answerWith(page, "x");

  const speak = page.getByTestId("explain").getByRole("button", { name: /Ascolta/ }).first();
  await speak.click();
  await expect(page.getByTestId("feedback")).toBeVisible();

  const spoken = await page.evaluate(() => window.__spoken);
  const country = COUNTRY_BY_ID[question.countryId];
  expect(spoken).toHaveLength(1);
  expect(spoken[0].text).toBe(country.en);
  expect(spoken[0].lang).toMatch(/^en/);
});

test("la risposta vuota non fa perdere vite", async ({ page }) => {
  await openApp(page);
  await page.getByRole("button", { name: /Nuova sfida/i }).click();

  await page.getByTestId("check").click();
  await expect(page.getByTestId("prompt")).toBeVisible();
  await expect(page.getByTestId("feedback")).toHaveCount(0);
  await expect(page.locator(".hearts .lost")).toHaveCount(0);
  await expect(page.locator(".toast")).toContainText("Scrivi una risposta");
});

test("progressi, impostazioni audio e azzeramento", async ({ page }) => {
  await openApp(page);
  await page.locator('[data-nav="stats"]').click();
  await expect(page.getByRole("heading", { name: "I tuoi progressi" })).toBeVisible();

  const sound = page.getByRole("switch", { name: "Effetti sonori" });
  await expect(sound).toHaveAttribute("aria-checked", "true");
  await sound.click();
  await expect(sound).toHaveAttribute("aria-checked", "false");

  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Azzera" }).click();
  await expect(page.locator("#stat-xp")).toHaveText("0");
  await expect(page.getByText("Progressi azzerati")).toBeVisible();
});

test("si possono riprovare solo gli errori della lezione", async ({ page }) => {
  await openApp(page);
  await page.locator('[data-start="paesi"]').click();

  const first = await readQuestion(page);
  await answerWith(page, "sbagliato");
  await page.getByTestId("next").click();

  for (let i = 0; i < 9; i += 1) {
    const question = await readQuestion(page);
    await answerWith(page, question.answers[0]);
    await page.getByTestId("next").click();
  }

  await expect(page.getByTestId("mistakes")).toBeVisible();
  await page.getByRole("button", { name: /Riprova gli errori/i }).click();

  const retry = await readQuestion(page);
  expect(retry.countryId).toBe(first.countryId);
});

test("layout mobile senza scroll orizzontale", async ({ page }) => {
  await openApp(page);
  const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(await overflow()).toBeLessThanOrEqual(1);

  await page.getByRole("button", { name: /Nuova sfida/i }).click();
  await expect(page.getByTestId("prompt")).toBeVisible();
  expect(await overflow()).toBeLessThanOrEqual(1);

  const box = await page.getByTestId("answer").boundingBox();
  expect(box.width).toBeGreaterThan(180);
  expect(box.x).toBeGreaterThanOrEqual(0);
});
