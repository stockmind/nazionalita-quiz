// Browser contract for the Japanese trainer: a full session, the writing pad
// and the home screen. Runs on desktop and Pixel 5.
import { test, expect } from "@playwright/test";
import { KANA } from "../../nihongo/js/kana.js";
import { VOCAB } from "../../nihongo/js/vocab.js";
import { PHRASES } from "../../nihongo/js/phrases.js";
import { VERBS } from "../../nihongo/js/verbs.js";

const ITEMS = new Map([...KANA, ...VOCAB].map((item) => [item.id, item]));

function expectedAnswer(exerciseId, item) {
  if (exerciseId === "kana_romaji") return item.romaji;
  if (exerciseId === "kana_listen") return item.glyph;
  if (exerciseId === "romaji_kana") return item.glyph;
  if (exerciseId === "vocab_meaning") return item.en;
  if (exerciseId === "vocab_reading" || exerciseId === "vocab_recall") return item.kana;
  throw new Error(`unknown exercise ${exerciseId}`);
}

test("home lists kana and everyday decks", async ({ page }) => {
  await page.goto("/nihongo/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Read kana");
  await expect(page.locator('.mode[data-start="hiragana"]')).toBeVisible();
  await expect(page.locator('.mode[data-start="katakana"]')).toBeVisible();
  await expect(page.locator('.mode[data-start="shopping"]')).toBeVisible();
  await expect(page.locator('.mode[data-start="numbers"]')).toBeVisible();
  await expect(page.locator('.mode[data-start="phrases"]')).toBeVisible();
  await expect(page.locator('.mode[data-start="verbs"]')).toBeVisible();
});

test("a full numbers session ends with a result and saved progress", async ({ page }) => {
  await page.goto("/nihongo/");
  await page.locator('[data-start="numbers"]').click();

  for (let i = 0; i < 10; i += 1) {
    const card = page.getByTestId("prompt-card");
    await expect(card).toBeVisible();
    const item = ITEMS.get(await card.getAttribute("data-item"));
    const exercise = await card.getAttribute("data-exercise");
    const answer = expectedAnswer(exercise, item);

    if (exercise === "vocab_meaning" || exercise === "kana_listen") {
      await page.locator(`[data-choice="${answer}"]`).click();
    } else {
      await page.getByTestId("answer").fill(answer);
      await page.getByTestId("check").click();
    }

    await expect(page.getByTestId("feedback")).toBeVisible();
    await expect(page.getByTestId("feedback")).toContainText("Right answer");
    await page.getByTestId("next").click();
  }

  await expect(page.getByTestId("score")).toContainText("10 of 10");
  await expect(page.getByTestId("xp-gained")).toContainText("XP");

  await page.reload();
  await expect(page.locator("#stat-xp")).not.toHaveText("0");
});

test("writing pad accepts a traced glyph", async ({ page }) => {
  await page.goto("/nihongo/");
  await page.getByRole("button", { name: /Writing pad/ }).click();
  await expect(page.getByTestId("trace-glyph")).toBeVisible();

  const canvas = page.locator("#trace-canvas");
  const box = await canvas.boundingBox();
  // Vertical + horizontal sweep: enough ink to score, not a real glyph.
  for (const [x1, y1, x2, y2] of [
    [0.3, 0.2, 0.7, 0.8],
    [0.3, 0.5, 0.7, 0.5],
  ]) {
    await page.mouse.move(box.x + box.width * x1, box.y + box.height * y1);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * x2, box.y + box.height * y2, { steps: 8 });
    await page.mouse.up();
  }

  await page.getByRole("button", { name: "Check" }).click();
  await expect(page.locator("#trace-result")).not.toBeEmpty();

  await page.getByRole("button", { name: "Next →" }).click();
  await expect(page.getByTestId("trace-glyph")).not.toHaveText("あ");

  // Kanji tab uses real KanjiVG stroke paths, not the font outline.
  await page.getByRole("button", { name: /Kanji/ }).click();
  await expect(page.getByTestId("trace-glyph")).toHaveText(/[\u4e00-\u9fff]/);
  await expect(page.getByRole("button", { name: /Show order/ })).toBeVisible();
  await page.getByRole("button", { name: /Show order/ }).click();
  await expect(page.locator("#trace-result")).toContainText("Stroke order");
});

test("typing romaji turns into kana, and the kana pad can insert", async ({ page }) => {
  await page.goto("/nihongo/");
  await page.locator('.mode[data-start="numbers"]').click();

  let converted = false;
  for (let i = 0; i < 10 && !converted; i += 1) {
    const card = page.getByTestId("prompt-card");
    const item = ITEMS.get(await card.getAttribute("data-item"));
    const exercise = await card.getAttribute("data-exercise");

    if (exercise === "vocab_meaning" || exercise === "kana_listen") {
      await page.locator(`[data-choice="${exercise === "vocab_meaning" ? item.en : item.glyph}"]`).click();
    } else {
      // On-screen pad first: it types kana for phones without a Japanese IME.
      await page.getByRole("button", { name: /Kana pad/ }).click();
      await page.locator('.kana-key[data-insert="か"]').click();
      await expect(page.getByTestId("answer")).toHaveValue("か");

      // Then romaji auto-conversion.
      const input = page.getByTestId("answer");
      await input.fill(item.romaji);
      // A trailing romaji n is still pending until the field is left or checked.
      await expect(input).toHaveValue(/^[\u3041-\u30fa\u30fc]+n?$/);
      converted = true;
      await page.getByTestId("check").click();
      await expect(page.getByTestId("feedback")).toContainText("Right answer");
    }
    await page.getByTestId("next").click();
  }
  expect(converted).toBe(true);
});

test("verb drill asks for the right form and shows the whole table", async ({ page }) => {
  await page.goto("/nihongo/");
  await page.locator('.mode[data-start="verbs"]').click();

  const forms = { verb_masu: "masu", verb_neg: "neg", verb_te: "te", verb_ta: "ta" };
  const prompt = (await page.getByTestId("prompt").textContent()).trim();
  const verb = VERBS.find((v) => v.dict === prompt);
  expect(verb, `prompt is a dictionary form: ${prompt}`).toBeTruthy();

  const exercise = await page.getByTestId("prompt-card").getAttribute("data-exercise");
  expect(forms[exercise]).toBeTruthy();

  await page.getByTestId("answer").fill(verb[forms[exercise]]);
  await page.getByTestId("check").click();
  await expect(page.getByTestId("feedback")).toContainText("Right answer");
  await expect(page.getByTestId("explain")).toContainText(verb.masu);
  await expect(page.getByTestId("explain")).toContainText(verb.neg);
  await expect(page.getByTestId("explain")).toContainText(verb.te);
});

test("reader: a passage opens, meaning toggles and progress is saved", async ({ page }) => {
  await page.goto("/nihongo/");
  await page.getByRole("button", { name: /Read a passage/ }).click();
  await expect(page.getByTestId("reader-jp").first()).toBeVisible();
  await expect(page.getByTestId("reader-meter")).toContainText("You know");
  await expect(page.locator(".word-chip").first()).toBeVisible();

  await page.locator('[data-line="0"]').click();
  await expect(page.locator(".reader-en").first()).toBeVisible();
  await expect(page.locator(".reader-en").first()).toContainText(/[a-z]/);

  await page.getByRole("button", { name: /I read this passage/ }).click();
  await expect(page.locator('[data-passage="0"]')).toContainText("✓");

  await page.reload();
  await page.getByRole("button", { name: /Read a passage/ }).click();
  await expect(page.locator('[data-passage="0"]')).toContainText("✓");
});

test("glossary: search and topic filter narrow the word list", async ({ page }) => {
  await page.goto("/nihongo/");
  await page.getByRole("button", { name: /Word list/ }).click();

  const rows = page.locator(".glossary-row");
  const total = await rows.count();
  expect(total).toBeGreaterThan(200);

  await page.locator("#glossary-search").fill("sushi");
  await expect(page.locator(".glossary-row:visible")).toHaveCount(1);
  await expect(page.locator(".glossary-row:visible")).toContainText("寿司");

  await page.locator("#glossary-search").fill("");
  await page.locator('[data-domain="shopping"]').click();
  const shopping = await page.locator(".glossary-row:visible").count();
  expect(shopping).toBeGreaterThan(10);
  expect(shopping).toBeLessThan(total);
});

test("reader can hide passages that are still out of reach", async ({ page }) => {
  await page.goto("/nihongo/");
  await page.getByRole("button", { name: /Read a passage/ }).click();
  await page.getByRole("button", { name: /Only passages I can mostly read/ }).click();

  await expect(page.getByText("No passage is readable yet")).toBeVisible();
  await page.getByRole("button", { name: /Show all passages/ }).click();
  await expect(page.getByTestId("reader-jp").first()).toBeVisible();
  await expect(page.getByRole("button", { name: /Only passages I can mostly read/ })).toHaveAttribute("aria-pressed", "false");
});

test("word chips open a lookup popover and rōmaji is on demand", async ({ page }) => {
  await page.goto("/nihongo/");
  await page.getByRole("button", { name: /Read a passage/ }).click();

  await page.locator(".word-chip").first().click();
  const pop = page.locator("#jp-pop");
  await expect(pop).toBeVisible();
  await expect(pop).toContainText(/[ぁ-ゖァ-ヺ]/);
  await page.keyboard.press("Escape");
  await expect(pop).toBeHidden();

  await page.getByRole("button", { name: "Show rōmaji" }).click();
  await expect(page.locator(".reader-romaji").first()).toBeVisible();
  await expect(page.locator(".reader-romaji").first()).toHaveText(/[a-z]/);
});

test("sentence builder can reveal the rōmaji", async ({ page }) => {
  await page.goto("/nihongo/");
  await page.locator('.mode[data-start="phrases"]').click();

  const romaji = page.getByTestId("order-romaji");
  await expect(romaji).toBeHidden();
  await page.getByRole("button", { name: "Show rōmaji" }).click();
  await expect(romaji).toBeVisible();
  await expect(romaji).toHaveText(/[a-z]/);
});

test("is installable and keeps working offline", async ({ page, context }) => {
  await page.goto("/nihongo/");
  await expect(page.locator('link[rel="manifest"]')).toHaveAttribute("href", /manifest\.webmanifest/);
  await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveCount(1);

  const active = await page.evaluate(() => navigator.serviceWorker.ready.then((registration) => Boolean(registration.active)));
  expect(active).toBe(true);

  await page.reload();
  await context.setOffline(true);
  await page.reload();

  await expect(page.getByRole("heading", { level: 1 })).toContainText("Read kana");
  await expect(page.locator('.mode[data-start="hiragana"]')).toBeVisible();
  await context.setOffline(false);
});
