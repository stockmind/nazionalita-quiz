import { test, expect } from "@playwright/test";
import { COUNTRY_BY_ID } from "../../js/data.js";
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
  const country = COUNTRY_BY_ID[countryId];
  const exercise = EXERCISE_BY_ID[exerciseId];
  return {
    countryId,
    exerciseId,
    answers: exercise.answers(country),
    prompt: exercise.prompt(country),
  };
}

async function answerWith(page, value) {
  await page.getByTestId("answer").fill(value);
  await page.getByTestId("check").click();
  await expect(page.getByTestId("feedback")).toBeVisible();
}

test("home, suggerimento e risposta corretta", async ({ page }) => {
  await openApp(page);
  await expect(page.locator("h1")).toContainText("nazionalità");

  await page.getByRole("button", { name: /Inizia la missione/i }).click();
  await expect(page.getByTestId("prompt")).toBeVisible();

  await page.getByRole("button", { name: /Suggerimento/i }).click();
  await expect(page.getByTestId("hint")).toBeVisible();
  await expect(page.getByTestId("hint")).toContainText("Inizia con");

  const question = await readQuestion(page);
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
});

test("dieci risposte giuste, XP, trofeo e persistenza dopo il reload", async ({ page }) => {
  await openApp(page);
  await page.getByRole("button", { name: /Inizia la missione/i }).click();

  for (let i = 0; i < 10; i += 1) {
    const question = await readQuestion(page);
    await answerWith(page, question.answers[0]);
    await page.getByTestId("next").click();
  }

  await expect(page.getByTestId("score")).toBeVisible();
  await expect(page.getByTestId("score")).toContainText("10 su 10");
  await expect(page.getByTestId("xp-gained")).toContainText("165 XP");

  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("nazioni-quest:v1")));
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
    const question = await readQuestion(page);
    if (mode === "paesi") expect(question.exerciseId).toBe("paese_it_en");
    if (mode === "nazionalita") expect(["nazionalita_it_en", "paese_en_nazionalita", "nazionalita_en_it"]).toContain(question.exerciseId);

    await page.getByRole("button", { name: /Esci dalla lezione/i }).click();
    await expect(page.locator("#screen-home")).toBeVisible();
  }
});

test("la risposta vuota non fa perdere vite", async ({ page }) => {
  await openApp(page);
  await page.getByRole("button", { name: /Inizia la missione/i }).click();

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

  await page.getByRole("button", { name: /Inizia la missione/i }).click();
  await expect(page.getByTestId("prompt")).toBeVisible();
  expect(await overflow()).toBeLessThanOrEqual(1);

  const box = await page.getByTestId("answer").boundingBox();
  expect(box.width).toBeGreaterThan(180);
  expect(box.x).toBeGreaterThanOrEqual(0);
});
