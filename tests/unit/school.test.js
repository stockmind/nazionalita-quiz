import test from "node:test";
import assert from "node:assert/strict";
import { SCHOOL_WORDS, SCHOOL_BY_ID } from "../../js/school.js";
import { COUNTRIES } from "../../js/data.js";
import { normalizeAnswer } from "../../js/engine.js";

test("le parole di scuola sono numerose, uniche e complete", () => {
  assert.ok(SCHOOL_WORDS.length >= 70, `trovate ${SCHOOL_WORDS.length} parole`);
  for (const word of SCHOOL_WORDS) {
    assert.ok(word.id && word.it && word.en, `${word.id}: campi mancanti`);
    assert.match(word.id, /^[a-z0-9-]+$/, `${word.id}: id non valido`);
    assert.equal(word.it, word.it.trim(), `${word.id}: spazi in italiano`);
    assert.equal(word.en, word.en.trim(), `${word.id}: spazi in inglese`);
    assert.match(word.en, /^[A-Z]/, `${word.id}: inglese senza maiuscola`);
  }
  assert.equal(new Set(SCHOOL_WORDS.map((w) => w.id)).size, SCHOOL_WORDS.length);
  assert.equal(new Set(SCHOOL_WORDS.map((w) => w.it.toLowerCase())).size, SCHOOL_WORDS.length);
  assert.equal(new Set(SCHOOL_WORDS.map((w) => w.en.toLowerCase())).size, SCHOOL_WORDS.length);
  assert.equal(Object.keys(SCHOOL_BY_ID).length, SCHOOL_WORDS.length);
});

test("gli id delle parole non collidono con quelli dei paesi", () => {
  const countryIds = new Set(COUNTRIES.map((country) => country.id));
  for (const word of SCHOOL_WORDS) assert.ok(!countryIds.has(word.id), `${word.id} esiste già`);
});

test("le varianti inglesi non duplicano la risposta principale", () => {
  for (const word of SCHOOL_WORDS) {
    const variants = word.enAlt ?? [];
    const normalized = variants.map(normalizeAnswer);
    assert.equal(new Set(normalized).size, normalized.length, `${word.id}: varianti duplicate`);
    for (const alt of variants) {
      assert.notEqual(normalizeAnswer(alt), normalizeAnswer(word.en), `${word.id}: variante inutile «${alt}»`);
    }
  }
});

test("i casi insidiosi seguono la scheda della verifica", () => {
  const expected = {
    cartellone: "Poster",
    tenda: "Blind",
    cassa: "Speaker",
    presa: "Socket",
    gomma: "Rubber",
    elastico: "Rubber band",
    forbici: "Scissors",
    borraccia: "Flask",
    cestino: "Basket",
    armadio: "Locker",
    lavagna: "Blackboard",
    acquerelli: "Watercolor",
  };
  for (const [id, english] of Object.entries(expected)) {
    assert.equal(SCHOOL_BY_ID[id]?.en, english, `${id} → ${english}`);
  }
});
